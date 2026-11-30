import { RolUsuario } from '../../comun/tipos.js';

/** Contenido del token JWT, disponible en `request.user`. */
export interface UsuarioAutenticado {
  id: number;
  email: string;
  nombres: string;
  rol: RolUsuario;
  /** Solo para el rol Arrendatario: ficha asociada, para filtrar sus propios datos. */
  arrendatarioId: number | null;
}

export interface CargaUtilJwt {
  sub: number;
  email: string;
  nombres: string;
  rol: RolUsuario;
  arrendatarioId: number | null;
}
