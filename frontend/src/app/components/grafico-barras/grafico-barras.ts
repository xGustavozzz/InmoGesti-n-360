import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-grafico-barras',
  standalone: true,
  imports: [],
  templateUrl: './grafico-barras.html',
  styleUrl: './grafico-barras.css'
})
export class GraficoBarras {
  @Input() titulo = '';
  @Input() datos: { etiqueta: string; total: number }[] = [];
  @Input() color = 'var(--lima)';

  get maximo(): number {
    return Math.max(1, ...this.datos.map((d) => d.total));
  }
}
