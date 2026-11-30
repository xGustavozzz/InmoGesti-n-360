import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UsuariosService } from './usuarios.service.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { CambiarPasswordDto } from './dto/cambiar-password.dto.js';
import { Roles } from '../comun/decoradores/roles.decorator.js';
import { UsuarioActual } from '../comun/decoradores/usuario-actual.decorator.js';
import { RolUsuario } from '../comun/tipos.js';

@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly servicio: UsuariosService) {}

  @ApiOperation({ summary: 'Cambiar la propia contraseña' })
  @Patch('mi-password')
  cambiarMiPassword(@UsuarioActual('id') id: number, @Body() dto: CambiarPasswordDto) {
    return this.servicio.cambiarPassword(id, dto);
  }

  @ApiOperation({ summary: 'Listar usuarios del sistema' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Get()
  listar() {
    return this.servicio.listar();
  }

  @ApiOperation({ summary: 'Obtener un usuario' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id);
  }

  @ApiOperation({ summary: 'Crear un usuario con su rol' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Post()
  crear(@Body() dto: CrearUsuarioDto) {
    return this.servicio.crear(dto);
  }

  @ApiOperation({ summary: 'Actualizar un usuario' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarUsuarioDto) {
    return this.servicio.actualizar(id, dto);
  }

  @ApiOperation({ summary: 'Desactivar un usuario (no se elimina físicamente)' })
  @Roles(RolUsuario.ADMINISTRADOR)
  @Delete(':id')
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.desactivar(id);
  }
}
