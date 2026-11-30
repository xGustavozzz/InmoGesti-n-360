import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { Publico } from '../comun/decoradores/publico.decorator.js';
import { UsuarioActual } from '../comun/decoradores/usuario-actual.decorator.js';
import type { UsuarioAutenticado } from './interfaces/usuario-autenticado.js';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly servicio: AuthService) {}

  @ApiOperation({ summary: 'Iniciar sesión y obtener el token JWT' })
  @Publico()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.servicio.login(dto);
  }

  @ApiOperation({ summary: 'Datos del usuario autenticado' })
  @ApiBearerAuth()
  @Get('perfil')
  perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
    return this.servicio.perfil(usuario);
  }
}
