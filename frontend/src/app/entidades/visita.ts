import { EstadoVisita } from './tipos';

export class Visita {
  constructor(
    public id: string,
    public idInmueble: string,
    public idCliente: string,
    public fecha: string,
    public hora: string,
    public estado: EstadoVisita,
    public comentario: string
  ) {}
}
