import { describe, expect, it } from 'vitest';

import { dinero, periodosEntre, sumarDias, vencimientoDelPeriodo } from './fechas.js';

/**
 * De estas funciones depende el plan de pagos de cada contrato, así que se
 * prueban los casos de borde: cambio de año, meses cortos y redondeo de dinero.
 */
describe('periodosEntre', () => {
  it('devuelve un período por mes, ambos extremos incluidos', () => {
    expect(periodosEntre('2026-01-15', '2026-04-14')).toEqual(['2026-01', '2026-02', '2026-03', '2026-04']);
  });

  it('cruza el cambio de año', () => {
    expect(periodosEntre('2026-11-01', '2027-02-28')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
  });

  it('un contrato dentro del mismo mes genera una sola cuota', () => {
    expect(periodosEntre('2026-05-02', '2026-05-30')).toEqual(['2026-05']);
  });
});

describe('vencimientoDelPeriodo', () => {
  it('usa el día pactado cuando el mes lo admite', () => {
    expect(vencimientoDelPeriodo('2026-03', 5)).toBe('2026-03-05');
  });

  it('recorta al último día en febrero', () => {
    expect(vencimientoDelPeriodo('2026-02', 31)).toBe('2026-02-28');
  });

  it('reconoce el año bisiesto', () => {
    expect(vencimientoDelPeriodo('2028-02', 30)).toBe('2028-02-29');
  });

  it('recorta a 30 en los meses de 30 días', () => {
    expect(vencimientoDelPeriodo('2026-04', 31)).toBe('2026-04-30');
  });
});

describe('sumarDias', () => {
  it('avanza dentro del mismo mes', () => {
    expect(sumarDias('2026-11-01', 10)).toBe('2026-11-11');
  });

  it('cruza el fin de año', () => {
    expect(sumarDias('2026-12-28', 5)).toBe('2027-01-02');
  });
});

describe('dinero', () => {
  it('redondea a dos decimales', () => {
    expect(dinero(320.456)).toBe(320.46);
  });

  it('corrige el arrastre de la coma flotante', () => {
    expect(dinero(0.1 + 0.2)).toBe(0.3);
  });

  it('deja intactos los valores exactos', () => {
    expect(dinero(650)).toBe(650);
  });
});
