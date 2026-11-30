import { TestBed } from '@angular/core/testing';
import { VisitaService } from './visita.service';

describe('VisitaService', () => {
  let servicio: VisitaService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(VisitaService);
  });

  it('se siembra con 12 visitas iniciales', () => {
    expect(servicio.getVisitas().length).toBe(12);
  });

  it('rechaza una visita para un inmueble inexistente', () => {
    expect(() => servicio.addVisita({
      idInmueble: 'INM-999', idCliente: 'CL-01', fecha: '2026-03-01', hora: '10:00', estado: 'Programada', comentario: ''
    })).toThrowError(/inmueble seleccionado no existe/);
  });

  it('rechaza una visita para un cliente inexistente', () => {
    expect(() => servicio.addVisita({
      idInmueble: 'INM-001', idCliente: 'CL-999', fecha: '2026-03-01', hora: '10:00', estado: 'Programada', comentario: ''
    })).toThrowError(/cliente seleccionado no existe/);
  });

  it('rechaza dos visitas para el mismo inmueble en la misma fecha y hora', () => {
    servicio.addVisita({ idInmueble: 'INM-002', idCliente: 'CL-01', fecha: '2026-03-05', hora: '10:00', estado: 'Programada', comentario: '' });
    expect(() => servicio.addVisita({
      idInmueble: 'INM-002', idCliente: 'CL-02', fecha: '2026-03-05', hora: '10:00', estado: 'Programada', comentario: ''
    })).toThrowError(/misma fecha y hora/);
  });

  it('permite la misma fecha/hora si la visita anterior fue cancelada', () => {
    servicio.addVisita({ idInmueble: 'INM-003', idCliente: 'CL-01', fecha: '2026-03-06', hora: '09:00', estado: 'Cancelada', comentario: '' });
    expect(() => servicio.addVisita({
      idInmueble: 'INM-003', idCliente: 'CL-02', fecha: '2026-03-06', hora: '09:00', estado: 'Programada', comentario: ''
    })).not.toThrow();
  });

  it('porInmueble devuelve solo las visitas de ese inmueble', () => {
    const resultado = servicio.porInmueble('INM-001');
    expect(resultado.every((v) => v.idInmueble === 'INM-001')).toBeTruthy();
    expect(resultado.length).toBe(2);
  });
});
