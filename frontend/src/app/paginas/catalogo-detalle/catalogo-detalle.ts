import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Inmueble } from '../../entidades/inmueble';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerPropietario } from '../../controlador/controllerPropietario';
import { ControllerOficina } from '../../controlador/controllerOficina';
import { ControllerVisita } from '../../controlador/controllerVisita';
import { ControllerCliente } from '../../controlador/controllerCliente';

const IMAGEN_ALTERNATIVA = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="%23e3ddcf"/><text x="50%" y="50%" font-family="sans-serif" font-size="22" text-anchor="middle" fill="%238a8578">Sin imagen</text></svg>'
);

@Component({
  selector: 'app-catalogo-detalle',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './catalogo-detalle.html',
  styleUrl: './catalogo-detalle.css'
})
export class CatalogoDetalle {
  readonly inmueble: Inmueble | undefined;
  imagenActiva = '';

  constructor(
    ruta: ActivatedRoute,
    private readonly inmuebles: ControllerInmueble,
    private readonly propietarios: ControllerPropietario,
    private readonly oficinas: ControllerOficina,
    private readonly visitasCtrl: ControllerVisita,
    private readonly clientes: ControllerCliente
  ) {
    const id = ruta.snapshot.paramMap.get('id') ?? '';
    this.inmueble = this.inmuebles.getInmueble(id);
    this.imagenActiva = this.inmueble?.imagenPrincipal ?? '';
  }

  propietario() {
    return this.inmueble ? this.propietarios.getPropietario(this.inmueble.idPropietario) : undefined;
  }

  oficinaResponsable() {
    return this.inmueble ? this.oficinas.getOficina(this.inmueble.idOficinaResponsable) : undefined;
  }

  oficinaLlaves() {
    return this.inmueble?.idOficinaLlaves ? this.oficinas.getOficina(this.inmueble.idOficinaLlaves) : undefined;
  }

  visitas() {
    return this.inmueble ? this.visitasCtrl.porInmueble(this.inmueble.id) : [];
  }

  nombreCliente(idCliente: string): string {
    const c = this.clientes.getCliente(idCliente);
    return c ? `${c.nombres} ${c.apellidos}` : idCliente;
  }

  seleccionarImagen(url: string): void {
    this.imagenActiva = url;
  }

  onImagenError(evento: Event): void {
    (evento.target as HTMLImageElement).src = IMAGEN_ALTERNATIVA;
  }
}
