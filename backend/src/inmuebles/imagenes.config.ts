import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';

/** Carpeta física donde se guardan las fotografías; queda fuera del repositorio. */
export const DIRECTORIO_SUBIDAS = join(process.cwd(), 'uploads', 'inmuebles');

/** Prefijo con el que se sirven estáticamente. */
export const RUTA_PUBLICA = '/uploads/inmuebles';

export const FORMATOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
export const TAMANO_MAXIMO_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAXIMO_POR_INMUEBLE = 8;

function asegurarDirectorio(): void {
  if (!existsSync(DIRECTORIO_SUBIDAS)) mkdirSync(DIRECTORIO_SUBIDAS, { recursive: true });
}

/**
 * Opciones de multer para la carga de imágenes (RF-24). El nombre del archivo
 * se genera en el servidor: así un nombre malicioso del cliente nunca llega al
 * sistema de archivos.
 */
export const opcionesSubidaImagen = {
  storage: diskStorage({
    destination: (_peticion, _archivo, cb) => {
      asegurarDirectorio();
      cb(null, DIRECTORIO_SUBIDAS);
    },
    filename: (_peticion, archivo, cb) => {
      const extension = extname(archivo.originalname).toLowerCase() || '.jpg';
      cb(null, `${Date.now()}-${randomBytes(6).toString('hex')}${extension}`);
    },
  }),
  limits: { fileSize: TAMANO_MAXIMO_BYTES, files: 1 },
  fileFilter: (
    _peticion: unknown,
    archivo: { mimetype: string },
    cb: (error: Error | null, aceptar: boolean) => void,
  ) => {
    if (!FORMATOS_PERMITIDOS.includes(archivo.mimetype)) {
      cb(new BadRequestException(`Formato no admitido (${archivo.mimetype}). Use JPEG, PNG o WebP.`), false);
      return;
    }
    cb(null, true);
  },
};
