import { Acondicionamiento, Disponibilidad, Modalidad, TipoInmueble } from '../comun/tipos.js';

export const OFICINAS = [
  { nombre: 'InmoGestión 360 · Machala Centro', canton: 'Machala', ciudad: 'El Oro', direccion: 'Av. 25 de Junio y Bolívar', telefono: '07-293-1000' },
  { nombre: 'InmoGestión 360 · Pasaje', canton: 'Pasaje', ciudad: 'El Oro', direccion: 'Av. 24 de Mayo y Sucre', telefono: '07-293-2000' },
  { nombre: 'InmoGestión 360 · Santa Rosa', canton: 'Santa Rosa', ciudad: 'El Oro', direccion: 'Av. José María Ollague y Colón', telefono: '07-293-4000' },
  { nombre: 'InmoGestión 360 · Guayaquil Norte', canton: 'Guayaquil', ciudad: 'Guayas', direccion: 'Av. Francisco de Orellana y M. H. Alcívar', telefono: '04-293-3000' },
  { nombre: 'InmoGestión 360 · Cuenca', canton: 'Cuenca', ciudad: 'Azuay', direccion: 'Av. Ordóñez Lasso y Los Cerezos', telefono: '07-288-5000' },
];

export const PROPIETARIOS = [
  { identificacion: '0701234567', nombres: 'María Fernanda', apellidos: 'Suárez Jiménez', telefono: '099-111-2233', email: 'mf.suarez@correo.com', direccion: 'Cdla. Las Brisas, calle 3ra' },
  { identificacion: '0912345678', nombres: 'Jorge Luis', apellidos: 'Cedeño Macías', telefono: '098-222-3344', email: 'jl.cedeno@correo.com', direccion: 'Urdesa Central, calle Primera' },
  { identificacion: '0723456789', nombres: 'Patricia Elizabeth', apellidos: 'Vera Ochoa', telefono: '097-333-4455', email: 'pe.vera@correo.com', direccion: 'La Peaña, mz. 12' },
  { identificacion: '0934567890', nombres: 'Carlos Andrés', apellidos: 'Rivadeneira Luna', telefono: '096-444-5566', email: 'ca.rivadeneira@correo.com', direccion: 'Kennedy Norte, Edif. Torres del Sol' },
  { identificacion: '0945678901', nombres: 'Lucía Montserrat', apellidos: 'Jaramillo Toro', telefono: '095-555-6677', email: 'lm.jaramillo@correo.com', direccion: 'Samborondón, Urb. Entrerríos' },
  { identificacion: '0101234567', nombres: 'Esteban Mauricio', apellidos: 'Crespo Idrovo', telefono: '099-666-7788', email: 'em.crespo@correo.com', direccion: 'Cuenca, El Vergel' },
  { identificacion: '0756789012', nombres: 'Rosa Amelia', apellidos: 'Quinde Loayza', telefono: '098-777-8899', email: 'ra.quinde@correo.com', direccion: 'Santa Rosa, Cdla. Jambelí' },
  { identificacion: '0767890123', nombres: 'Víctor Hugo', apellidos: 'Espinoza Mora', telefono: '097-888-9900', email: 'vh.espinoza@correo.com', direccion: 'Machala, Cdla. Unioro' },
  { identificacion: '0978901234', nombres: 'Gabriela Soledad', apellidos: 'Peñafiel Arias', telefono: '096-999-0011', email: 'gs.penafiel@correo.com', direccion: 'Guayaquil, La Alborada etapa 9' },
  { identificacion: '0109012345', nombres: 'Fernando Javier', apellidos: 'Ortega Bermeo', telefono: '095-000-1122', email: 'fj.ortega@correo.com', direccion: 'Cuenca, Challuabamba' },
];

export const ARRENDATARIOS = [
  { identificacion: '0705554433', nombres: 'Andrea Carolina', apellidos: 'Mendoza Castro', telefono: '099-800-1122', email: 'andrea.mendoza@correo.com', direccion: 'Machala, Cdla. Las Crucitas', ocupacion: 'Docente', referencias: 'Ing. Pedro Loayza — 099-123-4567 (jefe inmediato)' },
  { identificacion: '0916665544', nombres: 'Bryan Alexander', apellidos: 'Zambrano Pico', telefono: '098-801-2233', email: 'bryan.zambrano@correo.com', direccion: 'Guayaquil, Sauces 6', ocupacion: 'Analista de sistemas', referencias: 'Lcda. Sofía Mora — 098-765-4321' },
  { identificacion: '0727776655', nombres: 'Karla Michelle', apellidos: 'Aguilar Romero', telefono: '097-802-3344', email: 'karla.aguilar@correo.com', direccion: 'Pasaje, Centro', ocupacion: 'Contadora', referencias: 'CPA Luis Benítez — 097-111-2222' },
  { identificacion: '0938887766', nombres: 'Diego Armando', apellidos: 'Villacís Freire', telefono: '096-803-4455', email: 'diego.villacis@correo.com', direccion: 'Guayaquil, Urdesa', ocupacion: 'Comerciante', referencias: 'Sra. Elena Vaca — 096-333-4444' },
  { identificacion: '0109998877', nombres: 'Paola Estefanía', apellidos: 'Sigüenza Brito', telefono: '095-804-5566', email: 'paola.siguenza@correo.com', direccion: 'Cuenca, Totoracocha', ocupacion: 'Enfermera', referencias: 'Dr. Iván Palacios — 095-555-6666' },
  { identificacion: '0750001122', nombres: 'Marco Antonio', apellidos: 'Chamba Reyes', telefono: '099-805-6677', email: 'marco.chamba@correo.com', direccion: 'Santa Rosa, Centro', ocupacion: 'Mecánico', referencias: 'Sr. Julio Pardo — 099-777-8888' },
  { identificacion: '0761112233', nombres: 'Verónica Isabel', apellidos: 'Granda Celi', telefono: '098-806-7788', email: 'veronica.granda@correo.com', direccion: 'Machala, Bellavista', ocupacion: 'Abogada', referencias: 'Ab. Mónica Ríos — 098-999-0000' },
  { identificacion: '0972223344', nombres: 'Luis Alberto', apellidos: 'Yagual Tomalá', telefono: '097-807-8899', email: 'luis.yagual@correo.com', direccion: 'Guayaquil, Mapasingue', ocupacion: 'Chofer profesional', referencias: 'Coop. Trans Ruta 5 — 097-222-3333' },
  { identificacion: '0103334455', nombres: 'Daniela Alejandra', apellidos: 'Cabrera Pesántez', telefono: '096-808-9900', email: 'daniela.cabrera@correo.com', direccion: 'Cuenca, El Batán', ocupacion: 'Diseñadora gráfica', referencias: 'Sr. Hugo Delgado — 096-444-5555' },
  { identificacion: '0714445566', nombres: 'Christian Paúl', apellidos: 'Montalván Ruiz', telefono: '095-809-0011', email: 'christian.montalvan@correo.com', direccion: 'Pasaje, La Peaña', ocupacion: 'Agricultor', referencias: 'Sra. Rocío Vega — 095-666-7777' },
  { identificacion: '0925556677', nombres: 'Jessica Mariuxi', apellidos: 'Baque Lindao', telefono: '099-810-1122', email: 'jessica.baque@correo.com', direccion: 'Guayaquil, Alborada', ocupacion: 'Vendedora', referencias: 'Sr. Ángel Suárez — 099-888-9999' },
  { identificacion: '0736667788', nombres: 'Ricardo Emilio', apellidos: 'Serrano Vivanco', telefono: '098-811-2233', email: 'ricardo.serrano@correo.com', direccion: 'Machala, Unioro', ocupacion: 'Ingeniero civil', referencias: 'Ing. Tania Ruiz — 098-000-1111' },
  { identificacion: '0107778899', nombres: 'Mayra Alexandra', apellidos: 'Guamán Lojano', telefono: '097-812-3344', email: 'mayra.guaman@correo.com', direccion: 'Cuenca, Ricaurte', ocupacion: 'Estilista', referencias: 'Sra. Nube Tenesaca — 097-333-4444' },
  { identificacion: '0748889900', nombres: 'Henry Fabián', apellidos: 'Córdova Maza', telefono: '096-813-4455', email: 'henry.cordova@correo.com', direccion: 'Santa Rosa, Nuevo Santa Rosa', ocupacion: 'Técnico electricista', referencias: 'Sr. Pablo Jumbo — 096-555-6666' },
  { identificacion: '0959990011', nombres: 'Tatiana Lissette', apellidos: 'Figueroa Plaza', telefono: '095-814-5566', email: 'tatiana.figueroa@correo.com', direccion: 'Guayaquil, Kennedy', ocupacion: 'Administradora', referencias: 'Lcdo. Raúl Vera — 095-777-8888' },
];

export const CLIENTES = [
  { identificacion: '0756781234', nombres: 'Felipe', apellidos: 'Ulloa Barzola', telefono: '099-700-0001', email: 'felipe.ulloa@correo.com' },
  { identificacion: '0967812345', nombres: 'Carmen', apellidos: 'Fez Rodríguez', telefono: '098-700-0002', email: 'carmen.fez@correo.com' },
  { identificacion: '0778912345', nombres: 'Marcela', apellidos: 'Torres Gaona', telefono: '097-700-0003', email: 'marcela.torres@correo.com' },
  { identificacion: '0989123456', nombres: 'Carlos', apellidos: 'Jara Peña', telefono: '096-700-0004', email: 'carlos.jara@correo.com' },
  { identificacion: '0791234567', nombres: 'Antonio', apellidos: 'Ruiz Camacho', telefono: '095-700-0005', email: 'antonio.ruiz@correo.com' },
  { identificacion: '0912349876', nombres: 'Diana', apellidos: 'Salazar Nuñez', telefono: '094-700-0006', email: 'diana.salazar@correo.com' },
  { identificacion: '0723459876', nombres: 'Esteban', apellidos: 'Paredes Vélez', telefono: '093-700-0007', email: 'esteban.paredes@correo.com' },
  { identificacion: '0934569876', nombres: 'Mónica', apellidos: 'Reyes Andrade', telefono: '092-700-0008', email: 'monica.reyes@correo.com' },
  { identificacion: '0105678901', nombres: 'Alex', apellidos: 'Carrión Ávila', telefono: '099-700-0009', email: 'alex.carrion@correo.com' },
  { identificacion: '0746789012', nombres: 'Silvia', apellidos: 'Moncayo León', telefono: '098-700-0010', email: 'silvia.moncayo@correo.com' },
  { identificacion: '0957890123', nombres: 'Byron', apellidos: 'Tinoco Salas', telefono: '097-700-0011', email: 'byron.tinoco@correo.com' },
  { identificacion: '0108901234', nombres: 'Nadia', apellidos: 'Ochoa Zúñiga', telefono: '096-700-0012', email: 'nadia.ochoa@correo.com' },
];

/** idxPropietario / idxOficina son índices sobre los arreglos anteriores. */
export interface InmuebleSemilla {
  referencia: string;
  tipo: TipoInmueble;
  superficieM2: number;
  direccion: string;
  ciudad: string;
  canton: string;
  zona: string;
  descripcion: string;
  disponibilidad: Disponibilidad;
  modalidad: Modalidad;
  precioVenta: number | null;
  precioAlquiler: number | null;
  idxPropietario: number;
  idxOficina: number;
  idxOficinaLlaves: number | null;
  habitaciones?: number;
  banos?: number;
  cocinas?: number;
  parcelaM2?: number;
  urbanizacion?: string;
  equipamiento?: string[];
  numeroAccesos?: number;
  acondicionamiento?: Acondicionamiento;
}

export const INMUEBLES: InmuebleSemilla[] = [
  { referencia: 'INM-001', tipo: TipoInmueble.CASA, superficieM2: 120, direccion: 'Cdla. Unioro, calle 2da', ciudad: 'Machala', canton: 'Machala', zona: 'Unioro', descripcion: 'Casa de un piso con jardín frontal y garaje cubierto.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.VENTA, precioVenta: 85000, precioAlquiler: null, idxPropietario: 0, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 3, banos: 2 },
  { referencia: 'INM-002', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 75, direccion: 'Av. Bolívar y 9 de Mayo', ciudad: 'Machala', canton: 'Machala', zona: 'Bellavista', descripcion: 'Departamento luminoso en segundo piso con balcón.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 320, idxPropietario: 1, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 2, banos: 1 },
  { referencia: 'INM-003', tipo: TipoInmueble.VILLA, superficieM2: 180, direccion: 'Urb. Los Almendros, mz. 4', ciudad: 'Pasaje', canton: 'Pasaje', zona: 'La Peaña', descripcion: 'Villa de dos plantas con piscina y amplio jardín.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.VENTA, precioVenta: 135000, precioAlquiler: null, idxPropietario: 2, idxOficina: 1, idxOficinaLlaves: 1, habitaciones: 4, banos: 3, cocinas: 1, parcelaM2: 400, urbanizacion: 'Los Almendros', equipamiento: ['Piscina', 'Garaje doble', 'Jardín'] },
  { referencia: 'INM-004', tipo: TipoInmueble.LOCAL, superficieM2: 60, direccion: 'Av. 24 de Mayo y Sucre', ciudad: 'Machala', canton: 'Machala', zona: 'Centro', descripcion: 'Local comercial de dos accesos en zona de alto tránsito.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 450, idxPropietario: 0, idxOficina: 0, idxOficinaLlaves: null, numeroAccesos: 2, acondicionamiento: Acondicionamiento.ACONDICIONADO },
  { referencia: 'INM-005', tipo: TipoInmueble.OFICINA, superficieM2: 90, direccion: 'Edif. Kennedy Plaza, piso 4', ciudad: 'Guayaquil', canton: 'Guayaquil', zona: 'Kennedy', descripcion: 'Oficina corporativa con sala de reuniones y recepción.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.AMBAS, precioVenta: 98000, precioAlquiler: 600, idxPropietario: 3, idxOficina: 3, idxOficinaLlaves: 3, habitaciones: 4, banos: 1 },
  { referencia: 'INM-006', tipo: TipoInmueble.CASA, superficieM2: 140, direccion: 'Cdla. El Paraíso, calle principal', ciudad: 'Pasaje', canton: 'Pasaje', zona: 'El Paraíso', descripcion: 'Casa familiar de dos plantas con amplio patio posterior.', disponibilidad: Disponibilidad.RESERVADO, modalidad: Modalidad.VENTA, precioVenta: 95000, precioAlquiler: null, idxPropietario: 1, idxOficina: 1, idxOficinaLlaves: 1, habitaciones: 3, banos: 2 },
  { referencia: 'INM-007', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 65, direccion: 'Circunvalación Norte y Costanera', ciudad: 'Guayaquil', canton: 'Guayaquil', zona: 'Urdesa', descripcion: 'Departamento moderno a pasos del malecón.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 480, idxPropietario: 4, idxOficina: 3, idxOficinaLlaves: null, habitaciones: 2, banos: 2 },
  { referencia: 'INM-008', tipo: TipoInmueble.VILLA, superficieM2: 220, direccion: 'Urb. Entrerríos, etapa 2', ciudad: 'Guayaquil', canton: 'Samborondón', zona: 'Samborondón', descripcion: 'Villa exclusiva con piscina, cancha múltiple y gimnasio.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.VENTA, precioVenta: 210000, precioAlquiler: null, idxPropietario: 4, idxOficina: 3, idxOficinaLlaves: 3, habitaciones: 5, banos: 4, cocinas: 1, parcelaM2: 600, urbanizacion: 'Entrerríos', equipamiento: ['Piscina', 'Cancha múltiple', 'Gimnasio'] },
  { referencia: 'INM-009', tipo: TipoInmueble.LOCAL, superficieM2: 45, direccion: 'Av. 24 de Mayo, frente al parque', ciudad: 'Pasaje', canton: 'Pasaje', zona: 'Centro', descripcion: 'Local diáfano en planta baja, listo para adecuar.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.VENTA, precioVenta: 42000, precioAlquiler: null, idxPropietario: 2, idxOficina: 1, idxOficinaLlaves: null, numeroAccesos: 1, acondicionamiento: Acondicionamiento.DIAFANO },
  { referencia: 'INM-010', tipo: TipoInmueble.CASA, superficieM2: 110, direccion: 'Cdla. Unioro, calle 5ta', ciudad: 'Machala', canton: 'Machala', zona: 'Unioro', descripcion: 'Casa de un piso ideal para familia pequeña.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 350, idxPropietario: 0, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 3, banos: 1 },
  { referencia: 'INM-011', tipo: TipoInmueble.OFICINA, superficieM2: 55, direccion: 'Av. Las Palmeras y 9 de Octubre', ciudad: 'Machala', canton: 'Machala', zona: 'Centro', descripcion: 'Oficina pequeña en edificio con seguridad y ascensor.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 280, idxPropietario: 3, idxOficina: 0, idxOficinaLlaves: null, habitaciones: 2, banos: 1 },
  { referencia: 'INM-012', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 70, direccion: 'Av. Che Guevara y Sucre', ciudad: 'Pasaje', canton: 'Pasaje', zona: 'Centro', descripcion: 'Departamento remodelado con acceso a vía principal.', disponibilidad: Disponibilidad.VENDIDO, modalidad: Modalidad.VENTA, precioVenta: 58000, precioAlquiler: null, idxPropietario: 1, idxOficina: 1, idxOficinaLlaves: null, habitaciones: 3, banos: 2 },
  { referencia: 'INM-013', tipo: TipoInmueble.CASA, superficieM2: 130, direccion: 'Cdla. La Alborada, etapa 7', ciudad: 'Guayaquil', canton: 'Guayaquil', zona: 'Alborada', descripcion: 'Casa de dos plantas en urbanización cerrada.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.AMBAS, precioVenta: 112000, precioAlquiler: 550, idxPropietario: 8, idxOficina: 3, idxOficinaLlaves: 3, habitaciones: 4, banos: 3 },
  { referencia: 'INM-014', tipo: TipoInmueble.VILLA, superficieM2: 200, direccion: 'Urb. Jardines del Valle', ciudad: 'Machala', canton: 'Machala', zona: 'Unioro', descripcion: 'Villa amplia con jardín y garaje para dos vehículos.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.VENTA, precioVenta: 175000, precioAlquiler: null, idxPropietario: 2, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 4, banos: 3, cocinas: 1, parcelaM2: 500, urbanizacion: 'Jardines del Valle', equipamiento: ['Jardín', 'Garaje doble'] },
  { referencia: 'INM-015', tipo: TipoInmueble.LOCAL, superficieM2: 80, direccion: 'Av. Agustín Freire, Mapasingue', ciudad: 'Guayaquil', canton: 'Guayaquil', zona: 'Mapasingue', descripcion: 'Local amplio a reformar con buena afluencia peatonal.', disponibilidad: Disponibilidad.EN_MANTENIMIENTO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 700, idxPropietario: 3, idxOficina: 3, idxOficinaLlaves: null, numeroAccesos: 3, acondicionamiento: Acondicionamiento.A_REFORMAR },
  { referencia: 'INM-016', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 88, direccion: 'Av. Ordóñez Lasso, Edif. Pinar', ciudad: 'Cuenca', canton: 'Cuenca', zona: 'El Vergel', descripcion: 'Departamento con vista al río Tomebamba.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 520, idxPropietario: 5, idxOficina: 4, idxOficinaLlaves: 4, habitaciones: 3, banos: 2 },
  { referencia: 'INM-017', tipo: TipoInmueble.CASA, superficieM2: 160, direccion: 'Challuabamba, vía a Azogues', ciudad: 'Cuenca', canton: 'Cuenca', zona: 'Challuabamba', descripcion: 'Casa campestre con amplio terreno y zona de parrilla.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.AMBAS, precioVenta: 145000, precioAlquiler: 650, idxPropietario: 9, idxOficina: 4, idxOficinaLlaves: 4, habitaciones: 4, banos: 3 },
  { referencia: 'INM-018', tipo: TipoInmueble.LOCAL, superficieM2: 52, direccion: 'Calle Bolívar y Padre Aguirre', ciudad: 'Cuenca', canton: 'Cuenca', zona: 'Centro Histórico', descripcion: 'Local en el centro histórico, ideal para cafetería.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 600, idxPropietario: 5, idxOficina: 4, idxOficinaLlaves: null, numeroAccesos: 1, acondicionamiento: Acondicionamiento.ACONDICIONADO },
  { referencia: 'INM-019', tipo: TipoInmueble.CASA, superficieM2: 125, direccion: 'Cdla. Jambelí, calle 6ta', ciudad: 'Santa Rosa', canton: 'Santa Rosa', zona: 'Jambelí', descripcion: 'Casa cerca del aeropuerto regional, con patio.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 300, idxPropietario: 6, idxOficina: 2, idxOficinaLlaves: 2, habitaciones: 3, banos: 2 },
  { referencia: 'INM-020', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 68, direccion: 'Av. José María Ollague', ciudad: 'Santa Rosa', canton: 'Santa Rosa', zona: 'Centro', descripcion: 'Departamento céntrico en tercer piso.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 270, idxPropietario: 6, idxOficina: 2, idxOficinaLlaves: null, habitaciones: 2, banos: 1 },
  { referencia: 'INM-021', tipo: TipoInmueble.VILLA, superficieM2: 240, direccion: 'Urb. Puerto Azul, etapa 3', ciudad: 'Guayaquil', canton: 'Guayaquil', zona: 'Puerto Azul', descripcion: 'Villa de lujo con piscina privada y seguridad 24/7.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.AMBAS, precioVenta: 265000, precioAlquiler: 1200, idxPropietario: 8, idxOficina: 3, idxOficinaLlaves: 3, habitaciones: 5, banos: 4, cocinas: 2, parcelaM2: 700, urbanizacion: 'Puerto Azul', equipamiento: ['Piscina privada', 'Cuarto de servicio', 'Garaje triple'] },
  { referencia: 'INM-022', tipo: TipoInmueble.OFICINA, superficieM2: 48, direccion: 'Edif. Profesional, Av. Las Américas', ciudad: 'Machala', canton: 'Machala', zona: 'Las Américas', descripcion: 'Oficina compacta con aire acondicionado central.', disponibilidad: Disponibilidad.DISPONIBLE, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 310, idxPropietario: 7, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 2, banos: 1 },
  { referencia: 'INM-023', tipo: TipoInmueble.CASA, superficieM2: 105, direccion: 'Cdla. Nuevo Santa Rosa', ciudad: 'Santa Rosa', canton: 'Santa Rosa', zona: 'Nuevo Santa Rosa', descripcion: 'Casa de una planta en ciudadela tranquila.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 290, idxPropietario: 7, idxOficina: 2, idxOficinaLlaves: 2, habitaciones: 3, banos: 2 },
  { referencia: 'INM-024', tipo: TipoInmueble.DEPARTAMENTO, superficieM2: 95, direccion: 'Torre Bahía, Av. Malecón', ciudad: 'Machala', canton: 'Machala', zona: 'Puerto Bolívar', descripcion: 'Departamento con vista al estero y parqueo asignado.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.AMBAS, precioVenta: 92000, precioAlquiler: 430, idxPropietario: 7, idxOficina: 0, idxOficinaLlaves: 0, habitaciones: 3, banos: 2 },
  { referencia: 'INM-025', tipo: TipoInmueble.LOCAL, superficieM2: 120, direccion: 'Km 2.5 vía Machala - Pasaje', ciudad: 'Machala', canton: 'Machala', zona: 'Vía Pasaje', descripcion: 'Local de gran superficie con estacionamiento propio.', disponibilidad: Disponibilidad.ALQUILADO, modalidad: Modalidad.ALQUILER, precioVenta: null, precioAlquiler: 850, idxPropietario: 9, idxOficina: 0, idxOficinaLlaves: 0, numeroAccesos: 2, acondicionamiento: Acondicionamiento.ACONDICIONADO },
];
