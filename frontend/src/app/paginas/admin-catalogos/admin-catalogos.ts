import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { MATERIAL_TABLA } from '../../nucleo/material';
import { CatalogosController } from '../../controlador/catalogos.controller';
import { SesionService } from '../../nucleo/sesion.service';
import { Arrendatario, Cliente, Oficina, Propietario, Usuario } from '../../modelos/modelos';
import { claseSello } from '../../modelos/tipos';
import { OficinaDialogo } from '../../components/oficina-dialogo/oficina-dialogo';
import { PersonaDialogo, TipoPersona } from '../../components/persona-dialogo/persona-dialogo';
import { UsuarioDialogo } from '../../components/usuario-dialogo/usuario-dialogo';
import { pedirConfirmacion } from '../../components/confirmar/confirmar';

@Component({
  selector: 'app-admin-catalogos',
  standalone: true,
  imports: [ReactiveFormsModule, MatTabsModule, MatSlideToggleModule, ...MATERIAL_TABLA],
  templateUrl: './admin-catalogos.html',
  styleUrl: './admin-catalogos.css',
})
export class AdminCatalogos implements OnInit {
  private readonly controlador = inject(CatalogosController);
  private readonly formularios = inject(FormBuilder);
  private readonly dialogo = inject(MatDialog);
  private readonly sesion = inject(SesionService);

  readonly oficinas = this.controlador.oficinas;
  readonly propietarios = this.controlador.propietarios;
  readonly clientes = this.controlador.clientes;
  readonly arrendatarios = this.controlador.arrendatarios;
  readonly usuarios = this.controlador.usuarios;
  readonly cargandoUsuarios = this.controlador.cargandoUsuarios;
  readonly historial = this.controlador.historial;

  readonly esAdministrador = this.sesion.esAdministrador;

  readonly columnasOficinas = ['nombre', 'ubicacion', 'telefono', 'estado', 'acciones'];
  readonly columnasPropietarios = ['identificacion', 'nombre', 'contacto', 'inmuebles', 'acciones'];
  readonly columnasClientes = ['identificacion', 'nombre', 'contacto', 'visitas', 'acciones'];
  readonly columnasArrendatarios = ['identificacion', 'nombre', 'contacto', 'ocupacion', 'estado', 'contratos', 'acciones'];
  readonly columnasUsuarios = ['nombres', 'email', 'rol', 'vinculo', 'estado', 'acciones'];

  readonly busquedaOficinas = this.formularios.nonNullable.control('');
  readonly busquedaPropietarios = this.formularios.nonNullable.control('');
  readonly busquedaClientes = this.formularios.nonNullable.control('');
  readonly busquedaArrendatarios = this.formularios.nonNullable.control('');

  ngOnInit(): void {
    this.oficinas.cargar();
    this.propietarios.cargar();
    this.clientes.cargar();
    this.arrendatarios.cargar();
    if (this.esAdministrador()) this.controlador.cargarUsuarios();
  }

  sello(valor: string): string {
    return claseSello(valor);
  }

  // ---------------------------------------------------------- Oficinas

  buscarOficinas(): void {
    this.oficinas.aplicarFiltros({ buscar: this.busquedaOficinas.value || undefined });
  }

  nuevaOficina(): void {
    this.dialogo.open(OficinaDialogo, { data: { oficina: null }, width: '620px', maxWidth: '95vw', disableClose: true });
  }

  editarOficina(oficina: Oficina): void {
    this.dialogo.open(OficinaDialogo, { data: { oficina }, width: '620px', maxWidth: '95vw', disableClose: true });
  }

  eliminarOficina(oficina: Oficina): void {
    pedirConfirmacion(this.dialogo, {
      titulo: `Eliminar ${oficina.canton}`,
      mensaje:
        'Si la oficina tiene inmuebles o contratos asociados no se elimina: se desactiva, para no perder ' +
        'la trazabilidad del historial.',
      detalles: [oficina.nombre, oficina.direccion],
      confirmar: 'Eliminar o desactivar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminarOficina(oficina.id);
    });
  }

  // ------------------------------------------------------ Propietarios

  buscarPropietarios(): void {
    this.propietarios.aplicarFiltros({ buscar: this.busquedaPropietarios.value || undefined });
  }

  nuevaPersona(tipo: TipoPersona): void {
    this.dialogo.open(PersonaDialogo, {
      data: { tipo, persona: null },
      width: '700px',
      maxWidth: '95vw',
      disableClose: true,
    });
  }

  editarPersona(tipo: TipoPersona, persona: Propietario | Cliente | Arrendatario): void {
    this.dialogo.open(PersonaDialogo, {
      data: { tipo, persona },
      width: '700px',
      maxWidth: '95vw',
      disableClose: true,
    });
  }

  eliminarPropietario(propietario: Propietario): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Eliminar propietario',
      mensaje:
        'Solo se puede eliminar un propietario que no tenga inmuebles ni contratos registrados. ' +
        'En caso contrario el servidor rechazará la operación.',
      detalles: [`${propietario.nombres} ${propietario.apellidos} — ${propietario.identificacion}`],
      confirmar: 'Eliminar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminarPropietario(propietario.id);
    });
  }

  // ---------------------------------------------------------- Clientes

  buscarClientes(): void {
    this.clientes.aplicarFiltros({ buscar: this.busquedaClientes.value || undefined });
  }

  eliminarCliente(cliente: Cliente): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Eliminar cliente',
      mensaje: 'Un cliente con visitas registradas no se elimina, para conservar el historial comercial.',
      detalles: [`${cliente.nombres} ${cliente.apellidos} — ${cliente.identificacion}`],
      confirmar: 'Eliminar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminarCliente(cliente.id);
    });
  }

  // ----------------------------------------------------- Arrendatarios

  buscarArrendatarios(): void {
    this.arrendatarios.aplicarFiltros({ buscar: this.busquedaArrendatarios.value || undefined });
  }

  verHistorial(arrendatario: Arrendatario): void {
    this.controlador.cargarHistorial(arrendatario.id);
  }

  darDeBaja(arrendatario: Arrendatario): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Dar de baja al arrendatario',
      mensaje:
        'Con contratos en su historial la ficha pasa a Inactivo en lugar de eliminarse, porque sus pagos y ' +
        'garantías deben seguir siendo consultables. Con contratos activos la operación se rechaza.',
      detalles: [`${arrendatario.nombres} ${arrendatario.apellidos} — ${arrendatario.identificacion}`],
      confirmar: 'Dar de baja',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.eliminarArrendatario(arrendatario.id);
    });
  }

  // --------------------------------------------------------- Usuarios

  nuevoUsuario(): void {
    this.dialogo.open(UsuarioDialogo, { data: { usuario: null }, width: '700px', maxWidth: '95vw', disableClose: true });
  }

  editarUsuario(usuario: Usuario): void {
    this.dialogo.open(UsuarioDialogo, { data: { usuario }, width: '700px', maxWidth: '95vw', disableClose: true });
  }

  desactivarUsuario(usuario: Usuario): void {
    pedirConfirmacion(this.dialogo, {
      titulo: 'Desactivar cuenta',
      mensaje:
        'La cuenta no podrá iniciar sesión y sus tokens vigentes dejarán de ser válidos. ' +
        'No se elimina: el historial de operaciones se conserva.',
      detalles: [`${usuario.nombres} — ${usuario.email} (${usuario.rol})`],
      confirmar: 'Desactivar',
      peligrosa: true,
    }).subscribe((confirmado) => {
      if (confirmado) this.controlador.desactivarUsuario(usuario.id);
    });
  }

  paginar(lista: { cambiarPagina(pagina: number, limite: number): void }, evento: PageEvent): void {
    lista.cambiarPagina(evento.pageIndex + 1, evento.pageSize);
  }
}
