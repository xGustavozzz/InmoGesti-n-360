import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Inmueble } from '../../entidades/inmueble';
import { Oficina } from '../../entidades/oficina';
import { Propietario } from '../../entidades/propietario';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerOficina } from '../../controlador/controllerOficina';
import { ControllerPropietario } from '../../controlador/controllerPropietario';
import { InmuebleForm } from '../../components/inmueble-form/inmueble-form';
import { OficinaForm } from '../../components/oficina-form/oficina-form';
import { PropietarioForm } from '../../components/propietario-form/propietario-form';

type Pestana = 'inmuebles' | 'propietarios' | 'oficinas';

@Component({
  selector: 'app-mantenimiento',
  standalone: true,
  imports: [AsyncPipe, InmuebleForm, PropietarioForm, OficinaForm],
  templateUrl: './mantenimiento.html',
  styleUrl: './mantenimiento.css'
})
export class Mantenimiento {
  pestana: Pestana = 'inmuebles';

  readonly inmuebles$;
  readonly propietarios$;
  readonly oficinas$;

  inmuebleSeleccionado: Inmueble | null = null;
  isOpenInmueble = false;
  propietarioSeleccionado: Propietario | null = null;
  isOpenPropietario = false;
  oficinaSeleccionada: Oficina | null = null;
  isOpenOficina = false;

  constructor(
    private readonly inmueblesCtrl: ControllerInmueble,
    private readonly propietariosCtrl: ControllerPropietario,
    private readonly oficinasCtrl: ControllerOficina
  ) {
    this.inmuebles$ = this.inmueblesCtrl.inmuebles$;
    this.propietarios$ = this.propietariosCtrl.propietarios$;
    this.oficinas$ = this.oficinasCtrl.oficinas$;
  }

  nombrePropietario(id: string): string {
    const p = this.propietariosCtrl.getPropietario(id);
    return p ? `${p.nombres} ${p.apellidos}` : id;
  }

  nombreOficina(id: string | null): string {
    if (!id) return '—';
    const nombre = this.oficinasCtrl.getOficina(id)?.nombre ?? id;
    return nombre.replace('InmoGestión 360 · ', '');
  }

  agregarInmueble(): void { this.inmuebleSeleccionado = null; this.isOpenInmueble = true; }
  editarInmueble(i: Inmueble): void { this.inmuebleSeleccionado = i; this.isOpenInmueble = true; }
  eliminarInmueble(i: Inmueble): void {
    if (!confirm(`¿Eliminar el inmueble ${i.id}? Esta acción no se puede deshacer.`)) return;
    try { this.inmueblesCtrl.deleteInmueble(i.id); } catch (e) { alert(e instanceof Error ? e.message : 'No se pudo eliminar.'); }
  }
  cerrarInmueble(): void { this.isOpenInmueble = false; this.inmuebleSeleccionado = null; }

  agregarPropietario(): void { this.propietarioSeleccionado = null; this.isOpenPropietario = true; }
  editarPropietario(p: Propietario): void { this.propietarioSeleccionado = p; this.isOpenPropietario = true; }
  eliminarPropietario(p: Propietario): void {
    if (!confirm(`¿Eliminar al propietario ${p.nombres} ${p.apellidos}?`)) return;
    try { this.propietariosCtrl.deletePropietario(p.id); } catch (e) { alert(e instanceof Error ? e.message : 'No se pudo eliminar.'); }
  }
  cerrarPropietario(): void { this.isOpenPropietario = false; this.propietarioSeleccionado = null; }

  agregarOficina(): void { this.oficinaSeleccionada = null; this.isOpenOficina = true; }
  editarOficina(o: Oficina): void { this.oficinaSeleccionada = o; this.isOpenOficina = true; }
  eliminarOficina(o: Oficina): void {
    if (!confirm(`¿Eliminar la oficina ${o.nombre}?`)) return;
    try { this.oficinasCtrl.deleteOficina(o.id); } catch (e) { alert(e instanceof Error ? e.message : 'No se pudo eliminar.'); }
  }
  cerrarOficina(): void { this.isOpenOficina = false; this.oficinaSeleccionada = null; }
}
