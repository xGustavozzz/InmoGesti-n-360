import { Caracteristicas } from './caracteristicas';
import { Disponibilidad, Modalidad, TipoInmueble } from './tipos';

export class Inmueble {
  constructor(
    public id: string,
    public tipo: TipoInmueble,
    public superficieM2: number,
    public direccion: string,
    public ciudad: string,
    public canton: string,
    public zona: string,
    public descripcion: string,
    public disponibilidad: Disponibilidad,
    public modalidad: Modalidad,
    public idPropietario: string,
    public idOficinaResponsable: string,
    public idOficinaLlaves: string | null,
    public imagenPrincipal: string,
    public galeria: string[],
    public caracteristicas: Caracteristicas,
    public precioVenta: number | null = null,
    public precioAlquiler: number | null = null
  ) {}

  ofreceVenta(): boolean {
    return this.modalidad === 'Venta' || this.modalidad === 'Ambas';
  }

  ofreceAlquiler(): boolean {
    return this.modalidad === 'Alquiler' || this.modalidad === 'Ambas';
  }

  /** Precio relevante para ordenar/mostrar en catálogo: prioriza venta si existen ambas. */
  precioReferencia(): number {
    if (this.ofreceVenta() && this.precioVenta != null) return this.precioVenta;
    if (this.ofreceAlquiler() && this.precioAlquiler != null) return this.precioAlquiler;
    return 0;
  }
}
