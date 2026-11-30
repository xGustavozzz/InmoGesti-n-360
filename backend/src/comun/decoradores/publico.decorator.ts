import { SetMetadata } from '@nestjs/common';

export const CLAVE_PUBLICO = 'esPublico';

/** Marca un endpoint como accesible sin token (p. ej. el login). */
export const Publico = () => SetMetadata(CLAVE_PUBLICO, true);
