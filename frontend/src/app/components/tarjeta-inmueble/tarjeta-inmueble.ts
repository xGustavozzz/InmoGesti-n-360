import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Inmueble } from '../../entidades/inmueble';

@Component({
  selector: 'app-tarjeta-inmueble',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tarjeta-inmueble.html',
  styleUrl: './tarjeta-inmueble.css'
})
export class TarjetaInmueble {
  @Input({ required: true }) inmueble!: Inmueble;

  onImagenError(evento: Event): void {
    (evento.target as HTMLImageElement).src =
      'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="%23e3ddcf"/><text x="50%" y="50%" font-family="sans-serif" font-size="22" text-anchor="middle" fill="%238a8578">Sin imagen</text></svg>'
      );
  }

  precioTexto(): string {
    const i = this.inmueble;
    if (i.ofreceVenta() && i.ofreceAlquiler()) {
      return `$ ${i.precioVenta?.toLocaleString()} · $ ${i.precioAlquiler?.toLocaleString()}/mes`;
    }
    if (i.ofreceVenta()) return `$ ${i.precioVenta?.toLocaleString()}`;
    return `$ ${i.precioAlquiler?.toLocaleString()}/mes`;
  }
}
