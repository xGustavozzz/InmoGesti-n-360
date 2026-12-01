import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';

/**
 * Agrupaciones de módulos de Angular Material, para no repetir listas largas
 * de imports en cada componente.
 */
export const MATERIAL_FORMULARIO = [
  MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
  MatIconModule, MatCheckboxModule, MatSlideToggleModule, MatDialogModule,
  MatDividerModule, MatTooltipModule, MatProgressBarModule,
] as const;

export const MATERIAL_TABLA = [
  MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule,
  MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
  MatTooltipModule, MatMenuModule, MatChipsModule, MatProgressBarModule,
  MatProgressSpinnerModule, MatDialogModule,
] as const;

export const MATERIAL_PAGINA = [
  MatCardModule, MatButtonModule, MatIconModule, MatTabsModule,
  MatDividerModule, MatTooltipModule, MatProgressBarModule,
  MatProgressSpinnerModule, MatExpansionModule, MatChipsModule,
] as const;
