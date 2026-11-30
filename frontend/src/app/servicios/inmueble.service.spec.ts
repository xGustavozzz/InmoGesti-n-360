import { TestBed } from '@angular/core/testing';
import { Inmueble } from '../entidades/inmueble';
import { InmuebleService } from './inmueble.service';

function crear(id: string, overrides: Partial<Inmueble> = {}): Inmueble {
  const base = new Inmueble(
    id, 'Casa', 90, 'Calle X', 'Loja', 'Loja', 'Centro', 'Descripción',
    'Disponible', 'Venta', 'PR-01', 'OF-01', null, '', [],
    { categoria: 'residencial', habitaciones: 2, banos: 1 },
    60000, null
  );
  return Object.assign(base, overrides);
}

describe('InmuebleService', () => {
  let servicio: InmuebleService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(InmuebleService);
  });

  it('se siembra con 15 inmuebles iniciales', () => {
    expect(servicio.getInmuebles().length).toBe(15);
  });

  it('rechaza una referencia duplicada', () => {
    expect(() => servicio.addInmueble(crear('INM-001'))).toThrowError(/Ya existe/);
  });

  it('rechaza precio de venta si la modalidad es solo alquiler', () => {
    const datos = crear('INM-900', { modalidad: 'Alquiler', precioVenta: 50000, precioAlquiler: 300 });
    expect(() => servicio.addInmueble(datos)).toThrowError(/precio de venta/);
  });

  it('rechaza precio de alquiler si la modalidad es solo venta', () => {
    const datos = crear('INM-901', { modalidad: 'Venta', precioVenta: 50000, precioAlquiler: 300 });
    expect(() => servicio.addInmueble(datos)).toThrowError(/precio de alquiler/);
  });

  it('rechaza superficie cero o negativa', () => {
    expect(() => servicio.addInmueble(crear('INM-902', { superficieM2: 0 }))).toThrowError(/superficie/i);
  });

  it('agrega un inmueble válido correctamente', () => {
    servicio.addInmueble(crear('INM-903'));
    expect(servicio.getInmueble('INM-903')).toBeTruthy();
    expect(servicio.getInmuebles().length).toBe(16);
  });

  it('calcula correctamente los indicadores del dashboard', () => {
    const ind = servicio.indicadores();
    expect(ind.total).toBe(15);
    expect(ind.disponibles).toBeGreaterThan(0);
  });

  it('filtra por ciudad sin alterar la colección original', () => {
    const original = servicio.getInmuebles().length;
    servicio.filtrar({ ciudad: 'Machala' });
    expect(servicio.getInmuebles().length).toBe(original);
  });
});
