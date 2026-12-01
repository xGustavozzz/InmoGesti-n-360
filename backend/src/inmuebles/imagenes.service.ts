import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { unlink } from 'node:fs/promises';
import { basename, join } from 'node:path';

import { ImagenInmueble } from './entities/imagen-inmueble.entity.js';
import { Inmueble } from './entities/inmueble.entity.js';
import { ActualizarImagenDto } from './dto/actualizar-imagen.dto.js';
import { DIRECTORIO_SUBIDAS, MAXIMO_POR_INMUEBLE, RUTA_PUBLICA } from './imagenes.config.js';

/** Archivo tal como lo entrega multer. */
interface ArchivoSubido {
  filename: string;
  originalname: string;
  size: number;
  mimetype: string;
}

@Injectable()
export class ImagenesService {
  private readonly log = new Logger('Imagenes');

  constructor(
    @InjectRepository(ImagenInmueble) private readonly repo: Repository<ImagenInmueble>,
    @InjectRepository(Inmueble) private readonly inmuebles: Repository<Inmueble>,
    private readonly dataSource: DataSource,
  ) {}

  listar(inmuebleId: number): Promise<ImagenInmueble[]> {
    return this.repo.find({
      where: { inmueble: { id: inmuebleId } },
      order: { esPrincipal: 'DESC', orden: 'ASC', id: 'ASC' },
    });
  }

  /**
   * Registra la imagen ya guardada en disco por multer. Si el inmueble aún no
   * tiene fotografía principal, la primera que se suba lo será.
   */
  async subir(inmuebleId: number, archivo: ArchivoSubido): Promise<ImagenInmueble> {
    const inmueble = await this.inmuebles.findOne({ where: { id: inmuebleId } });
    if (!inmueble) {
      // El archivo ya está en disco: hay que borrarlo para no dejar basura.
      await this.borrarArchivo(archivo.filename);
      throw new NotFoundException(`No existe el inmueble ${inmuebleId}`);
    }

    const existentes = await this.repo.count({ where: { inmueble: { id: inmuebleId } } });
    if (existentes >= MAXIMO_POR_INMUEBLE) {
      await this.borrarArchivo(archivo.filename);
      throw new BadRequestException(`El inmueble ya tiene el máximo de ${MAXIMO_POR_INMUEBLE} imágenes`);
    }

    const hayPrincipal = await this.repo.findOne({
      where: { inmueble: { id: inmuebleId }, esPrincipal: true },
    });

    return this.repo.save(
      this.repo.create({
        inmueble,
        url: `${RUTA_PUBLICA}/${archivo.filename}`,
        nombreArchivo: archivo.filename,
        esPrincipal: !hayPrincipal,
        orden: existentes,
      }),
    );
  }

  /** Cambiar la principal es excluyente: se desmarca la anterior en la misma transacción. */
  async actualizar(id: number, dto: ActualizarImagenDto): Promise<ImagenInmueble> {
    const imagen = await this.obtener(id);

    await this.dataSource.transaction(async (manager) => {
      if (dto.esPrincipal === true) {
        await manager.update(
          ImagenInmueble,
          { inmueble: { id: imagen.inmueble.id } },
          { esPrincipal: false },
        );
        await manager.update(ImagenInmueble, id, { esPrincipal: true });
      } else if (dto.esPrincipal === false) {
        await manager.update(ImagenInmueble, id, { esPrincipal: false });
      }
      if (dto.orden !== undefined) {
        await manager.update(ImagenInmueble, id, { orden: dto.orden });
      }
    });

    return this.obtener(id);
  }

  /** Borra el registro y su archivo; si era la principal, promueve la siguiente. */
  async eliminar(id: number): Promise<{ mensaje: string }> {
    const imagen = await this.obtener(id);
    const inmuebleId = imagen.inmueble.id;
    const eraPrincipal = imagen.esPrincipal;

    await this.repo.delete(id);
    if (imagen.nombreArchivo) await this.borrarArchivo(imagen.nombreArchivo);

    if (eraPrincipal) {
      const siguiente = await this.repo.findOne({
        where: { inmueble: { id: inmuebleId } },
        order: { orden: 'ASC', id: 'ASC' },
      });
      if (siguiente) await this.repo.update(siguiente.id, { esPrincipal: true });
    }

    return { mensaje: 'Imagen eliminada' };
  }

  private async obtener(id: number): Promise<ImagenInmueble> {
    const imagen = await this.repo.findOne({ where: { id }, relations: { inmueble: true } });
    if (!imagen) throw new NotFoundException(`No existe la imagen ${id}`);
    return imagen;
  }

  /**
   * Solo se borra dentro del directorio de subidas y usando el nombre base del
   * archivo, de modo que un valor manipulado no pueda salir de esa carpeta.
   */
  private async borrarArchivo(nombreArchivo: string): Promise<void> {
    try {
      await unlink(join(DIRECTORIO_SUBIDAS, basename(nombreArchivo)));
    } catch (error) {
      // Las imágenes del seed no existen en disco: no es un fallo que deba cortar la operación.
      this.log.warn(`No se pudo borrar el archivo ${nombreArchivo}: ${(error as Error).message}`);
    }
  }
}
