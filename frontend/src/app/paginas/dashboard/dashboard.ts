import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ControllerInmueble } from '../../controlador/controllerInmueble';
import { ControllerVisita } from '../../controlador/controllerVisita';
import { GraficoBarras } from '../../components/grafico-barras/grafico-barras';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, GraficoBarras],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  readonly inmuebles$;
  readonly visitas$;

  constructor(
    private readonly inmuebles: ControllerInmueble,
    private readonly visitasCtrl: ControllerVisita
  ) {
    this.inmuebles$ = this.inmuebles.inmuebles$;
    this.visitas$ = this.visitasCtrl.visitas$;
  }

  indicadores() { return this.inmuebles.indicadores(); }
  totalVisitas(): number { return this.visitasCtrl.getVisitas().length; }
  porCiudad() { return this.inmuebles.porCiudad(); }
  porTipo() { return this.inmuebles.porTipo(); }
  porEstadoVisita() { return this.visitasCtrl.porEstado(); }
}
