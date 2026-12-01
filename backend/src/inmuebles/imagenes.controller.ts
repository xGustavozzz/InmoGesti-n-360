import {
  BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe,
  Patch, Post, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ImagenesService } from './imagenes.service.js';
import { ActualizarImagenDto } from './dto/actualizar-imagen.dto.js';
import { FORMATOS_PERMITIDOS, opcionesSubidaImagen, TAMANO_MAXIMO_BYTES } from './imagenes.config.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Imágenes de inmuebles')
@ApiBearerAuth()
@Controller()
export class ImagenesController {
  constructor(private readonly servicio: ImagenesService) {}

  @ApiOperation({ summary: 'Galería de un inmueble, con la principal primero' })
  @Get('inmuebles/:inmuebleId/imagenes')
  listar(@Param('inmuebleId', ParseIntPipe) inmuebleId: number) {
    return this.servicio.listar(inmuebleId);
  }

  @ApiOperation({
    summary: 'Subir una fotografía',
    description: `Formatos admitidos: ${FORMATOS_PERMITIDOS.join(', ')}. Tamaño máximo: ${TAMANO_MAXIMO_BYTES / 1024 / 1024} MB.`,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { archivo: { type: 'string', format: 'binary' } }, required: ['archivo'] },
  })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Post('inmuebles/:inmuebleId/imagenes')
  @UseInterceptors(FileInterceptor('archivo', opcionesSubidaImagen))
  subir(
    @Param('inmuebleId', ParseIntPipe) inmuebleId: number,
    @UploadedFile() archivo?: Express.Multer.File,
  ) {
    if (!archivo) throw new BadRequestException('Envíe la imagen en el campo "archivo"');
    return this.servicio.subir(inmuebleId, archivo);
  }

  @ApiOperation({ summary: 'Marcar como principal o reordenar una imagen' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Patch('imagenes/:id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarImagenDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar una imagen y su archivo' })
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.AGENTE)
  @Delete('imagenes/:id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.eliminar(id);
  }
}
