import { Cliente } from '../entidades/cliente';
import { Inmueble } from '../entidades/inmueble';
import { Oficina } from '../entidades/oficina';
import { Propietario } from '../entidades/propietario';
import { Visita } from '../entidades/visita';

function foto(semilla: string): string {
  return `https://picsum.photos/seed/${semilla}/640/420`;
}

export const OFICINAS_SEMILLA: Oficina[] = [
  new Oficina('OF-01', 'InmoGestión 360 · Machala Centro', 'Machala', 'El Oro', 'Av. 25 de Junio y Bolívar', '07-293-1000'),
  new Oficina('OF-02', 'InmoGestión 360 · Pasaje', 'Pasaje', 'El Oro', 'Av. 24 de Mayo y Sucre', '07-293-2000'),
  new Oficina('OF-03', 'InmoGestión 360 · Guayaquil Norte', 'Guayaquil', 'Guayas', 'Av. Francisco de Orellana y Miguel H. Alcívar', '04-293-3000'),
];

export const PROPIETARIOS_SEMILLA: Propietario[] = [
  new Propietario('PR-01', 'María Fernanda', 'Suárez Jiménez', '0701234567', '099-111-2233', 'mf.suarez@correo.com'),
  new Propietario('PR-02', 'Jorge Luis', 'Cedeño Macías', '0912345678', '098-222-3344', 'jl.cedeno@correo.com'),
  new Propietario('PR-03', 'Patricia Elizabeth', 'Vera Ochoa', '0723456789', '097-333-4455', 'pe.vera@correo.com'),
  new Propietario('PR-04', 'Carlos Andrés', 'Rivadeneira Luna', '0934567890', '096-444-5566', 'ca.rivadeneira@correo.com'),
  new Propietario('PR-05', 'Lucía Montserrat', 'Jaramillo Toro', '0945678901', '095-555-6677', 'lm.jaramillo@correo.com'),
];

export const CLIENTES_SEMILLA: Cliente[] = [
  new Cliente('CL-01', 'Felipe', 'Ulloa Barzola', '0756781234', '099-700-0001', 'felipe.ulloa@correo.com'),
  new Cliente('CL-02', 'Carmen', 'Fez Rodríguez', '0967812345', '098-700-0002', 'carmen.fez@correo.com'),
  new Cliente('CL-03', 'Marcela', 'Torres Gaona', '0778912345', '097-700-0003', 'marcela.torres@correo.com'),
  new Cliente('CL-04', 'Carlos', 'Jara Peña', '0989123456', '096-700-0004', 'carlos.jara@correo.com'),
  new Cliente('CL-05', 'Antonio', 'Ruiz Camacho', '0791234567', '095-700-0005', 'antonio.ruiz@correo.com'),
  new Cliente('CL-06', 'Diana', 'Salazar Nuñez', '0912349876', '094-700-0006', 'diana.salazar@correo.com'),
  new Cliente('CL-07', 'Esteban', 'Paredes Vélez', '0723459876', '093-700-0007', 'esteban.paredes@correo.com'),
  new Cliente('CL-08', 'Mónica', 'Reyes Andrade', '0934569876', '092-700-0008', 'monica.reyes@correo.com'),
];

export const INMUEBLES_SEMILLA: Inmueble[] = [
  new Inmueble('INM-001', 'Casa', 120, 'Cdla. Unioro, calle 2da', 'Machala', 'Machala', 'Unioro', 'Casa de un piso con jardín frontal y garaje cubierto, cerca de la universidad.', 'Disponible', 'Venta', 'PR-01', 'OF-01', 'OF-01', foto('inm-001-a'), [foto('inm-001-a'), foto('inm-001-b'), foto('inm-001-c')], { categoria: 'residencial', habitaciones: 3, banos: 2 }, 85000, null),
  new Inmueble('INM-002', 'Departamento', 75, 'Av. Bolívar y 9 de Mayo', 'Machala', 'Machala', 'Bellavista', 'Departamento luminoso en segundo piso, balcón y parqueo asignado.', 'Disponible', 'Alquiler', 'PR-02', 'OF-01', null, foto('inm-002-a'), [foto('inm-002-a'), foto('inm-002-b')], { categoria: 'residencial', habitaciones: 2, banos: 1 }, null, 320),
  new Inmueble('INM-003', 'Villa', 180, 'Urb. Los Almendros, mz. 4', 'Pasaje', 'Pasaje', 'La Peaña', 'Villa de dos plantas con piscina y amplio jardín, acabados de lujo.', 'Disponible', 'Venta', 'PR-03', 'OF-02', 'OF-02', foto('inm-003-a'), [foto('inm-003-a'), foto('inm-003-b'), foto('inm-003-c')], { categoria: 'villa', habitaciones: 4, banos: 3, cocinas: 1, parcelaM2: 400, urbanizacion: 'Los Almendros', equipamiento: ['Piscina', 'Garaje doble', 'Jardín'] }, 135000, null),
  new Inmueble('INM-004', 'Local', 60, 'Av. 24 de Mayo y Sucre', 'Machala', 'Machala', 'Centro', 'Local comercial de dos accesos, ideal para negocio de atención al público.', 'Disponible', 'Alquiler', 'PR-01', 'OF-01', null, foto('inm-004-a'), [foto('inm-004-a'), foto('inm-004-b')], { categoria: 'local', numeroAccesos: 2, acondicionamiento: 'Acondicionado' }, null, 450),
  new Inmueble('INM-005', 'Oficina', 90, 'Av. Francisco de Orellana, Edif. Kennedy Plaza', 'Guayaquil', 'Guayaquil', 'Kennedy', 'Oficina corporativa con sala de reuniones y recepción.', 'Disponible', 'Ambas', 'PR-04', 'OF-03', 'OF-03', foto('inm-005-a'), [foto('inm-005-a'), foto('inm-005-b')], { categoria: 'residencial', habitaciones: 4, banos: 1 }, 98000, 600),
  new Inmueble('INM-006', 'Casa', 140, 'Cdla. El Paraíso, calle principal', 'Pasaje', 'Pasaje', 'El Paraíso', 'Casa familiar de dos plantas con amplio patio posterior.', 'Reservado', 'Venta', 'PR-02', 'OF-02', 'OF-02', foto('inm-006-a'), [foto('inm-006-a'), foto('inm-006-b')], { categoria: 'residencial', habitaciones: 3, banos: 2 }, 95000, null),
  new Inmueble('INM-007', 'Departamento', 65, 'Circunvalación Norte y Costanera', 'Guayaquil', 'Guayaquil', 'Urdesa', 'Departamento moderno a pasos del malecón, un dormitorio con estudio.', 'Disponible', 'Alquiler', 'PR-05', 'OF-03', null, foto('inm-007-a'), [foto('inm-007-a'), foto('inm-007-b')], { categoria: 'residencial', habitaciones: 2, banos: 2 }, null, 480),
  new Inmueble('INM-008', 'Villa', 220, 'Urb. Entrerríos, etapa 2', 'Guayaquil', 'Samborondón', 'Samborondón', 'Villa exclusiva con piscina, cancha múltiple y gimnasio privado.', 'Disponible', 'Venta', 'PR-05', 'OF-03', 'OF-03', foto('inm-008-a'), [foto('inm-008-a'), foto('inm-008-b'), foto('inm-008-c')], { categoria: 'villa', habitaciones: 5, banos: 4, cocinas: 1, parcelaM2: 600, urbanizacion: 'Entrerríos', equipamiento: ['Piscina', 'Cancha múltiple', 'Gimnasio'] }, 210000, null),
  new Inmueble('INM-009', 'Local', 45, 'Av. 24 de Mayo, frente al parque', 'Pasaje', 'Pasaje', 'Centro', 'Local diáfano en planta baja, listo para adecuar según el giro de negocio.', 'Disponible', 'Venta', 'PR-03', 'OF-02', null, foto('inm-009-a'), [foto('inm-009-a'), foto('inm-009-b')], { categoria: 'local', numeroAccesos: 1, acondicionamiento: 'Diáfano' }, 42000, null),
  new Inmueble('INM-010', 'Casa', 110, 'Cdla. Unioro, calle 5ta', 'Machala', 'Machala', 'Unioro', 'Casa de un piso, ideal para familia pequeña, cerca de colegios.', 'Alquilado', 'Alquiler', 'PR-01', 'OF-01', 'OF-01', foto('inm-010-a'), [foto('inm-010-a'), foto('inm-010-b')], { categoria: 'residencial', habitaciones: 3, banos: 1 }, null, 350),
  new Inmueble('INM-011', 'Oficina', 55, 'Av. Las Palmeras y 9 de Octubre', 'Machala', 'Machala', 'Centro', 'Oficina pequeña en edificio con seguridad y ascensor.', 'Disponible', 'Alquiler', 'PR-04', 'OF-01', null, foto('inm-011-a'), [foto('inm-011-a'), foto('inm-011-b')], { categoria: 'residencial', habitaciones: 2, banos: 1 }, null, 280),
  new Inmueble('INM-012', 'Departamento', 70, 'Av. Che Guevara y Sucre', 'Pasaje', 'Pasaje', 'Centro', 'Departamento remodelado, acceso directo a vía principal.', 'Vendido', 'Venta', 'PR-02', 'OF-02', null, foto('inm-012-a'), [foto('inm-012-a'), foto('inm-012-b')], { categoria: 'residencial', habitaciones: 3, banos: 2 }, 58000, null),
  new Inmueble('INM-013', 'Casa', 130, 'Cdla. La Alborada, etapa 7', 'Guayaquil', 'Guayaquil', 'Alborada', 'Casa de dos plantas en urbanización cerrada, cuenta con áreas comunales.', 'Disponible', 'Ambas', 'PR-05', 'OF-03', 'OF-03', foto('inm-013-a'), [foto('inm-013-a'), foto('inm-013-b')], { categoria: 'residencial', habitaciones: 4, banos: 3 }, 112000, 550),
  new Inmueble('INM-014', 'Villa', 200, 'Urb. Jardines del Valle', 'Machala', 'Machala', 'Unioro', 'Villa amplia con jardín y garaje para dos vehículos.', 'Disponible', 'Venta', 'PR-03', 'OF-01', 'OF-01', foto('inm-014-a'), [foto('inm-014-a'), foto('inm-014-b')], { categoria: 'villa', habitaciones: 4, banos: 3, cocinas: 1, parcelaM2: 500, urbanizacion: 'Jardines del Valle', equipamiento: ['Jardín', 'Garaje doble'] }, 175000, null),
  new Inmueble('INM-015', 'Local', 80, 'Av. Agustín Freire, sector Mapasingue', 'Guayaquil', 'Guayaquil', 'Mapasingue', 'Local amplio a reformar, buena afluencia peatonal y vehicular.', 'Disponible', 'Alquiler', 'PR-04', 'OF-03', null, foto('inm-015-a'), [foto('inm-015-a'), foto('inm-015-b')], { categoria: 'local', numeroAccesos: 3, acondicionamiento: 'A reformar' }, null, 700),
];

export const VISITAS_SEMILLA: Visita[] = [
  new Visita('VIS-001', 'INM-001', 'CL-01', '2026-01-10', '10:00', 'Realizada', 'No convence la distribución de los cuartos.'),
  new Visita('VIS-002', 'INM-001', 'CL-02', '2026-01-15', '11:00', 'Realizada', 'Le gustó, evaluará financiamiento.'),
  new Visita('VIS-003', 'INM-002', 'CL-03', '2026-01-12', '16:00', 'Realizada', 'Interesada, pide una rebaja en el canon.'),
  new Visita('VIS-004', 'INM-003', 'CL-04', '2026-01-20', '09:30', 'Programada', ''),
  new Visita('VIS-005', 'INM-004', 'CL-05', '2026-01-18', '15:00', 'Cancelada', 'Canceló por cruce de horario.'),
  new Visita('VIS-006', 'INM-005', 'CL-06', '2026-01-22', '10:00', 'Programada', ''),
  new Visita('VIS-007', 'INM-006', 'CL-07', '2026-01-14', '17:00', 'Realizada', 'No es lo que busca.'),
  new Visita('VIS-008', 'INM-008', 'CL-08', '2026-02-02', '11:30', 'Programada', ''),
  new Visita('VIS-009', 'INM-008', 'CL-01', '2026-02-05', '09:00', 'Reprogramada', 'Se movió por pronóstico de lluvia.'),
  new Visita('VIS-010', 'INM-013', 'CL-02', '2026-02-01', '18:00', 'Programada', ''),
  new Visita('VIS-011', 'INM-014', 'CL-03', '2026-02-08', '10:30', 'Programada', ''),
  new Visita('VIS-012', 'INM-009', 'CL-06', '2026-01-25', '12:00', 'Realizada', 'Buscará financiación.'),
];
