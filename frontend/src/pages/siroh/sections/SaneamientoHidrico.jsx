import { useMemo, useRef, useState } from "react";
import { PRMAU_INPUT } from "../../../shared/components/formStyles";

const PLAN_TRIMESTRES = [
  {
    id: "T1",
    nombreCorto: "1er Trimestre",
    titulo: "1er Trimestre · Enero – Febrero – Marzo",
    meses: "Enero – Febrero – Marzo",
    cuerposTotal: 238,
    riosTotal: 3,
    quebradasTotal: 120,
    torrenterasTotal: 115,
    atencion: {
      acarreo: "4.973 m³",
      acopio: "5.586 m³",
      desmalezamiento: "38.985 m²",
      rastrillado: "49.693 m²",
      distancia: "71.067 m",
    },
    beneficiados: { personas: "51.168", familias: "34.112", viviendas: "11.571" },
    parroquias: [
      { parroquia: "SUCRE", rio: 0, quebrada: 21, torrentera: 35, total: 56 },
      { parroquia: "ANTÍMANO", rio: 0, quebrada: 35, torrentera: 12, total: 47 },
      { parroquia: "MACARAO", rio: 3, quebrada: 18, torrentera: 21, total: 42 },
      { parroquia: "COCHE", rio: 0, quebrada: 9, torrentera: 10, total: 19 },
      { parroquia: "LA VEGA", rio: 0, quebrada: 10, torrentera: 8, total: 18 },
      { parroquia: "EL VALLE", rio: 0, quebrada: 6, torrentera: 9, total: 15 },
      { parroquia: "LA PASTORA", rio: 0, quebrada: 6, torrentera: 5, total: 11 },
      { parroquia: "CARICUAO", rio: 0, quebrada: 3, torrentera: 3, total: 6 },
      { parroquia: "ALTAGRACIA", rio: 0, quebrada: 3, torrentera: 2, total: 5 },
      { parroquia: "EL PARAÍSO", rio: 0, quebrada: 2, torrentera: 2, total: 4 },
      { parroquia: "SAN BERNARDINO", rio: 0, quebrada: 2, torrentera: 1, total: 3 },
      { parroquia: "SANTA ROSALÍA", rio: 0, quebrada: 1, torrentera: 2, total: 3 },
      { parroquia: "SAN JUAN", rio: 0, quebrada: 1, torrentera: 1, total: 2 },
      { parroquia: "EL RECREO", rio: 0, quebrada: 2, torrentera: 0, total: 2 },
      { parroquia: "SAN JOSÉ", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
      { parroquia: "23 DE ENERO", rio: 0, quebrada: 0, torrentera: 3, total: 3 },
      { parroquia: "SANTA TERESA", rio: 0, quebrada: 0, torrentera: 1, total: 1 },
    ],
    cuerposPorParroquia: [
      { parroquia: "ANTIMANO", cuerpos: "La Maracucha, Las Represas, Las Delicias, El Zanjón, El Mamon, La Granma, El Fraile, El Carmen, Santa Ana, El Inos, La Vencedora, Las Árnicas, El Chispero, Tres Rosas." },
      { parroquia: "CARICUAO", cuerpos: "Cambural, La Hacienda." },
      { parroquia: "COCHE", cuerpos: "Divino Niño, Madre María, Turmerito, Las Mayas, Plata De Mortero, Simón Rodríguez." },
      { parroquia: "LAS PASTORA", cuerpos: "Catuche, La Toma" },
      { parroquia: "EL VALLE", cuerpos: "El Indio, La Laguna, Bloque 13, Caroní" },
      { parroquia: "LA CANDELARIA", cuerpos: "Catuche" },
      { parroquia: "MACARAO", cuerpos: "Agua China, Los Gochos, El Mamon, El Volcán, Los Pinos, El Caracol, Canal de Piedra, Nueva Era, Guanábano 2, Los Unidos." },
      { parroquia: "SAN BERNARDINO", cuerpos: "Anauco" },
      { parroquia: "SAN JOSÉ", cuerpos: "Caraballo" },
      { parroquia: "SAN JUAN", cuerpos: "La Soledad" },
      { parroquia: "SUCRE", cuerpos: "El Limón, Agua Salada, Guamacho, Araguaney, La Cruz, Luis Martinez, Paso Malo, Primera Entrada, Mariscal Sucre, Carabobo, Agua Salada, La Pica, José Gregorio, La Primavera, Las Casitas, Cambural, El Futuro, Vuelta La Gallera, La Cabuya, 19 De Abril, Cola de Pato, El Jabillo, Fuerza Del Futuro, Tanque I,II,III, Gual España, La Llanera, Mariano García, El Progreso, San José, Puma Rosa." },
      { parroquia: "EL PARAÍSO", cuerpos: "Anaconda, Vista Hermosa II, La Yaguara." },
      { parroquia: "EL RECREO", cuerpos: "Los García" },
      { parroquia: "LA VEGA", cuerpos: "Juan Teherán, Paramaconi, Ali Primera." },
    ],
  },
  {
    id: "T2",
    nombreCorto: "2do Trimestre",
    titulo: "2do Trimestre · Abril – Mayo – Junio",
    meses: "Abril – Mayo – Junio",
    cuerposTotal: 215,
    riosTotal: 1,
    quebradasTotal: 90,
    torrenterasTotal: 125,
    atencion: { acarreo: "2.574 m³", acopio: "1.361 m³", desmalezamiento: "51.777 m²", rastrillado: "50.675 m²", distancia: "52.146 m" },
    beneficiados: { personas: "124.817", familias: "65.518", viviendas: "24.701" },
    parroquias: [
      { parroquia: "ANTIMANO", rio: 0, quebrada: 12, torrentera: 12, total: 4 },
      { parroquia: "CARICUAO", rio: 0, quebrada: 4, torrentera: 5, total: 5 },
      { parroquia: "COCHE", rio: 0, quebrada: 3, torrentera: 7, total: 5 },
      { parroquia: "LAS PASTORA", rio: 0, quebrada: 5, torrentera: 1, total: 7 },
      { parroquia: "EL VALLE", rio: 0, quebrada: 3, torrentera: 5, total: 4 },
      { parroquia: "SANTA ROSALIA", rio: 0, quebrada: 1, torrentera: 3, total: 0 },
      { parroquia: "MACARAO", rio: 0, quebrada: 9, torrentera: 10, total: 3 },
      { parroquia: "SAN BERNARDINO", rio: 0, quebrada: 13, torrentera: 0, total: 4 },
      { parroquia: "SAN JOSE", rio: 0, quebrada: 7, torrentera: 0, total: 1 },
      { parroquia: "SAN JUAN", rio: 0, quebrada: 4, torrentera: 6, total: 5 },
      { parroquia: "SUCRE", rio: 0, quebrada: 20, torrentera: 72, total: 20 },
      { parroquia: "EL PARAISO", rio: 0, quebrada: 3, torrentera: 3, total: 5 },
      { parroquia: "EL RECREO", rio: 0, quebrada: 4, torrentera: 1, total: 3 },
      { parroquia: "LA CANDELARIA", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
      { parroquia: "LA VEGA", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
    ],
    cuerposPorParroquia: [
      { parroquia: "ANTIMANO", cuerpos: "12 De Octubre, Buena Vista, La Paz, La Sequía, Las Árnicas, La Granma, La Ventana, El Algodonal, El Mamon, Las Delicias, El Manguito, Las Represas, La Maracucha, Los Monstruos, El Zanjón, La 60, Desedrenador La Represa, Miranda, Bucare, El Chispero." },
      { parroquia: "CARICUAO", cuerpos: "El Mamon, La Gran Parada, Caricuao, Che Guevara, Cambural, La Hacienda, El Yaguaal, Ud4." },
      { parroquia: "COCHE", cuerpos: "Madre María, Ciudad Tablita, Divino Niño, Mortero, Metropolitano II, La Laguna, 21 De Julio, El Refugio, Turmerito." },
      { parroquia: "LAS PASTORA", cuerpos: "La Vaquera, Catuche, Tamajal, Belen." },
      { parroquia: "EL VALLE", cuerpos: "El Indio, La Ceíbita, La Laguna, Vengas, Tamanaco, Bloque 13 Del Valle, El Chaparral." },
      { parroquia: "SANTA ROSALIA", cuerpos: "La Vereda, Socorro, Los Alpes, 1° de Mayo." },
      { parroquia: "MACARAO", cuerpos: "Los Pinos, Agua China, Arizona I-II-III, Bloqie 3 de Kennedy, Escaleras 5 De Julio, Guanabano, El Volcan, Santa Cruz, 5 de Mayo, Los Angelinos, Bloque 5 de Kennedy, Los Mujicas, Guarena." },
      { parroquia: "SAN BERNARDINO", cuerpos: "Los Erasos, Gamboa, Anauco, Las Beatas" },
      { parroquia: "SAN JOSÉ", cuerpos: "Cotiza, Jose Gregorio, Caraballo." },
      { parroquia: "SAN JUAN", cuerpos: "Las Locas I-II-III-IV, 7 de Septiembre, 5 Mayo, Cajigal, La Prospera" },
      { parroquia: "SUCRE", cuerpos: "El Limon, El Prado, Nuevo Día, Luis Martinez, Araguaney, 1era Pasarela, 19 de Abril, Manga Jova, Mary, Manantiales, Alta Vista, Los Cauchos, Los Mangos, Juan Garcia, Las Ruinas, Genove, Greogorio Rangel, La Jefatura, Erika, Los Cedritos, Mata De Caña, Renacer, La Mata, La Caña, La Pastora, Fiat, Ojo De Agua, Paramaconi, Puma Rosa, Punta Brava, San Antonio, El Mop, La Callecita, Andres Eloy Blanco, El Guasimo, Taparita, Pedro Elias Guitierrez, El Nazareno, Los Gochos, Yosvi, 2da Pasarela, Agua Salada, Saez, El Porvenir, El Saman, El Topo, Mulatal I, El Elevado, La Cruz, La Llanera, La Pica, Coromoto, San Onofre, El Manantial, Pichera, La Chapa, El Paso, Manuel Huerta, Planta Cantina, La Victoria, Calle C, La Cabulla, La Torre, Las Casitas, La Tercera De Las Casita, La Bolivariana, Santa Elena, Ruben Mariño, Segunda Entrada De La Autopista, Cajuro, Federico Quiroz." },
      { parroquia: "EL PARAÍSO", cuerpos: "La Quebradita, Altos Del Pinar, Las Piñas, 21 de Julio, La Anaconda" },
      { parroquia: "EL RECREO", cuerpos: "Honda, Chacaito, Chapellín, Lazareto." },
      { parroquia: "LA CANDELARIA", cuerpos: "Catuche." },
      { parroquia: "LA VEGA", cuerpos: "Juan Teherán" },
    ],
  },
  {
    id: "T3",
    nombreCorto: "3er Trimestre",
    titulo: "3er Trimestre · Julio – Agosto – Septiembre",
    meses: "Julio – Agosto – Septiembre",
    cuerposTotal: 217,
    riosTotal: 2,
    quebradasTotal: 90,
    torrenterasTotal: 125,
    atencion: { acarreo: "6.300 m³", acopio: "5.116 m³", desmalezamiento: "84.121 m²", rastrillado: "85.922 m²", distancia: "79.490 m" },
    beneficiados: { personas: "109.594", familias: "48.904", viviendas: "21.468" },
    parroquias: [
      { parroquia: "ANTIMANO", rio: 0, quebrada: 27, torrentera: 13, total: 40 },
      { parroquia: "ALTAGRACIA", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
      { parroquia: "CARICUAO", rio: 0, quebrada: 0, torrentera: 5, total: 5 },
      { parroquia: "COCHE", rio: 1, quebrada: 3, torrentera: 7, total: 11 },
      { parroquia: "EL VALLE", rio: 0, quebrada: 2, torrentera: 3, total: 5 },
      { parroquia: "MACARAO", rio: 0, quebrada: 10, torrentera: 10, total: 20 },
      { parroquia: "SAN BERNARDINO", rio: 0, quebrada: 4, torrentera: 0, total: 4 },
      { parroquia: "LA PASTORA", rio: 0, quebrada: 10, torrentera: 1, total: 1 },
      { parroquia: "SAN JOSÉ", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
      { parroquia: "SANTA ROSALIA", rio: 0, quebrada: 2, torrentera: 2, total: 4 },
      { parroquia: "SUCRE", rio: 0, quebrada: 22, torrentera: 74, total: 96 },
      { parroquia: "EL PARAÍSO", rio: 0, quebrada: 4, torrentera: 4, total: 8 },
      { parroquia: "EL RECREO", rio: 0, quebrada: 3, torrentera: 0, total: 3 },
      { parroquia: "SAN JUAN", rio: 0, quebrada: 0, torrentera: 5, total: 5 },
      { parroquia: "SAN PEDRO", rio: 1, quebrada: 0, torrentera: 0, total: 1 },
      { parroquia: "LA VEGA", rio: 0, quebrada: 1, torrentera: 1, total: 1 },
    ],
    cuerposPorParroquia: [
      { parroquia: "ANTIMANO", cuerpos: "12 De Octubre, El Algodonal, La Maracucha, Montalbancito, El Manguito, El Zanjón, La Granma, La Mosther, Las Delicias, La Vencedora, Jaula de King Kong, San Rafael, El Inos, La 60, Buena Vista, La Sequia, El Chispero, Tres Rosas, Bucare, Miranda, Santa Ana, Hierba Nueva, Las Arnicas." },
      { parroquia: "CARICUAO", cuerpos: "UD4, Bloque 28 UD2, UD9 Ruiz Pineda, 19 De Abril." },
      { parroquia: "COCHE", cuerpos: "Madre María, Turmerito, Mortero, Ciudad Tablita, El Refugio, Divino Niño, Simón Rodriguez, Turmerito." },
      { parroquia: "EL VALLE", cuerpos: "Vengas, El Indio, La Laguna, Bloque 13 del valle, Caroni." },
      { parroquia: "MACARAO", cuerpos: "Los Angelinos, Los Mújica, Los Pinos, Agua China, 5 De Mayo, Canal de Piedra, Nueva Era, Santa Cruz, Los Gochos, El Mamon, Los Unidos, El Guanábano 2, El Caracol 2" },
      { parroquia: "SAN BERNARDINO", cuerpos: "Gamboa, Las Beatas, Los Erazo, Anauco." },
      { parroquia: "SAN JOSÉ", cuerpos: "Cotiza" },
      { parroquia: "SAN JUAN", cuerpos: "Los Locas I Y II, 7 De Septiembre, 5 De Mayo, La Soledad." },
      { parroquia: "SUCRE", cuerpos: "Caroata, La Coromoto, Santa Elena, Los Compadres, Araguaney, Cajuro, El Guasimo, El Mop, La Callecita, La Cruz, Punta Brava, San Antonio, San Onofre, El Topo, La Pica, Luis Martínez, Taparita, El Samán, Blandín, La Cruz, Cola De Pato, Mariscal Sucre, Carabobo, Las Casitas, Puma Rosa, La Cabuya, Cambural, Vuelta la Gallera, El Jabillo, Mariano García, Tanque I,II,III, Manga Joba, Agua Salada, El Progreso, San José, Los Cauchos, Alta Vista, Manantiales, El Elevado, Mulatal I, La Chapa, El Paso, Manuel Huerta, Planta Cantina, Cajuro, Federico Quiroz, El Porvenir, Juan García, Los Mangos I, Las Ruinas, Genove, Gregorio Rangel, La Jefatura." },
      { parroquia: "EL PARAÍSO", cuerpos: "La Quebradita, La Yaguara, Altos Del Pinar, La Montañita, Las Piñas, Vista Hermosa II, 21 De Julio." },
      { parroquia: "EL RECREO", cuerpos: "Honda, Canoas, Las Garcias." },
      { parroquia: "LA VEGA", cuerpos: "Juan Teherán, Paramaconi I, Las Parcelas." },
      { parroquia: "SANTA ROSALIA", cuerpos: "Anauco, Santa Eduvigis, 1ero de Mayo." },
      { parroquia: "SAN PEDRO", cuerpos: "Rio Guaire" },
      { parroquia: "ALTGRACIA", cuerpos: "Catuche." },
    ],
  },
  {
    id: "T4",
    nombreCorto: "4to Trimestre",
    titulo: "4to Trimestre · Octubre – Noviembre – Diciembre",
    meses: "Octubre – Noviembre – Diciembre",
    cuerposTotal: 215,
    riosTotal: 1,
    quebradasTotal: 90,
    torrenterasTotal: 125,
    atencion: { acarreo: "2.574 m³", acopio: "1.361 m³", desmalezamiento: "51.777 m²", rastrillado: "50.675 m²", distancia: "52.146 m" },
    beneficiados: { personas: "124.817", familias: "65.518", viviendas: "24.701" },
    parroquias: [
      { parroquia: "ANTIMANO", rio: 0, quebrada: 12, torrentera: 12, total: 4 },
      { parroquia: "CARICUAO", rio: 0, quebrada: 4, torrentera: 5, total: 5 },
      { parroquia: "COCHE", rio: 0, quebrada: 3, torrentera: 7, total: 5 },
      { parroquia: "LAS PASTORA", rio: 0, quebrada: 5, torrentera: 1, total: 7 },
      { parroquia: "EL VALLE", rio: 0, quebrada: 3, torrentera: 5, total: 4 },
      { parroquia: "SANTA ROSALIA", rio: 0, quebrada: 1, torrentera: 3, total: 0 },
      { parroquia: "MACARAO", rio: 0, quebrada: 9, torrentera: 10, total: 3 },
      { parroquia: "SAN BERNARDINO", rio: 0, quebrada: 13, torrentera: 0, total: 4 },
      { parroquia: "SAN JOSE", rio: 0, quebrada: 7, torrentera: 0, total: 1 },
      { parroquia: "SAN JUAN", rio: 0, quebrada: 4, torrentera: 6, total: 5 },
      { parroquia: "SUCRE", rio: 0, quebrada: 20, torrentera: 72, total: 20 },
      { parroquia: "EL PARAISO", rio: 0, quebrada: 3, torrentera: 3, total: 5 },
      { parroquia: "EL RECREO", rio: 0, quebrada: 4, torrentera: 1, total: 3 },
      { parroquia: "LA CANDELARIA", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
      { parroquia: "LA VEGA", rio: 0, quebrada: 1, torrentera: 0, total: 1 },
    ],
    cuerposPorParroquia: [
      { parroquia: "ANTIMANO", cuerpos: "12 De Octubre, Buena Vista, La Paz, La Sequía, Las Árnicas, La Granma, La Ventana, El Algodonal, El Mamon, Las Delicias, El Manguito, Las Represas, La Maracucha, Los Monstruos, El Zanjón, La 60, Desedrenador La Represa, Miranda, Bucare, El Chispero." },
      { parroquia: "CARICUAO", cuerpos: "El Mamon, La Gran Parada, Caricuao, Che Guevara, Cambural, La Hacienda, El Yaguaal, Ud4." },
      { parroquia: "COCHE", cuerpos: "Madre María, Ciudad Tablita, Divino Niño, Mortero, Metropolitano II, La Laguna, 21 De Julio, El Refugio, Turmerito." },
      { parroquia: "LAS PASTORA", cuerpos: "La Vaquera, Catuche, Tamajal, Belen." },
      { parroquia: "EL VALLE", cuerpos: "El Indio, La Ceíbita, La Laguna, Vengas, Tamanaco, Bloque 13 Del Valle, El Chaparral." },
      { parroquia: "SANTA ROSALIA", cuerpos: "La Vereda, Socorro, Los Alpes, 1° de Mayo." },
      { parroquia: "MACARAO", cuerpos: "Los Pinos, Agua China, Arizona I-II-III, Bloqie 3 de Kennedy, Escaleras 5 De Julio, Guanabano, El Volcan, Santa Cruz, 5 de Mayo, Los Angelinos, Bloque 5 de Kennedy, Los Mujicas, Guarena." },
      { parroquia: "SAN BERNARDINO", cuerpos: "Los Erasos, Gamboa, Anauco, Las Beatas" },
      { parroquia: "SAN JOSÉ", cuerpos: "Cotiza, Jose Gregorio, Caraballo." },
      { parroquia: "SAN JUAN", cuerpos: "Las Locas I-II-III-IV, 7 de Septiembre, 5 Mayo, Cajigal, La Prospera" },
      { parroquia: "SUCRE", cuerpos: "El Limon, El Prado, Nuevo Día, Luis Martinez, Araguaney, 1era Pasarela, 19 de Abril, Manga Jova, Mary, Manantiales, Alta Vista, Los Cauchos, Los Mangos, Juan Garcia, Las Ruinas, Genove, Greogorio Rangel, La Jefatura, Erika, Los Cedritos, Mata De Caña, Renacer, La Mata, La Caña, La Pastora, Fiat, Ojo De Agua, Paramaconi, Puma Rosa, Punta Brava, San Antonio, El Mop, La Callecita, Andres Eloy Blanco, El Guasimo, Taparita, Pedro Elias Guitierrez, El Nazareno, Los Gochos, Yosvi, 2da Pasarela, Agua Salada, Saez, El Porvenir, El Saman, El Topo, Mulatal I, El Elevado, La Cruz, La Llanera, La Pica, Coromoto, San Onofre, El Manantial, Pichera, La Chapa, El Paso, Manuel Huerta, Planta Cantina, La Victoria, Calle C, La Cabulla, La Torre, Las Casitas, La Tercera De Las Casita, La Bolivariana, Santa Elena, Ruben Mariño, Segunda Entrada De La Autopista, Cajuro, Federico Quiroz." },
      { parroquia: "EL PARAÍSO", cuerpos: "La Quebradita, La Yaguara, Altos Del Pinar, La Montañita, Las Piñas, Vista Hermosa II, 21 De Julio." },
      { parroquia: "EL RECREO", cuerpos: "Honda, Canoas, Las Garcias." },
      { parroquia: "LA CANDELARIA", cuerpos: "Catuche." },
      { parroquia: "LA VEGA", cuerpos: "Juan Teherán" },
    ],
  },
];

function getQuarterById(id) {
  return PLAN_TRIMESTRES.find((q) => q.id === id) || PLAN_TRIMESTRES[0];
}

/* Clases Tailwind autocontenidas (reutilizadas, sin mezclar bg/border del mismo atributo en conflicto). */
const CARD = "rounded-xl border border-line bg-surface shadow-sm";
const CARD_HEAD = "flex flex-wrap items-start justify-between gap-3 border-b border-line bg-slate-50 px-5 py-4";
const CARD_TITLE = "text-sm font-bold uppercase tracking-wide text-primary";
const CARD_DESC = "text-xs text-muted";
const TH = "whitespace-nowrap border-b border-line bg-slate-100 px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wide text-vul-label";
const TD = "border-b border-slate-100 px-3 py-2 text-xs text-ink";
const TD_NUM = "border-b border-slate-100 px-3 py-2 text-right text-xs text-ink tabular-nums";
const BTN_PRIMARY = "inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0b2247]";
const BTN_SECONDARY = "inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-slate-50";
const INPUT = "w-full rounded-md border border-line bg-surface px-3 py-2 text-xs text-ink outline-none transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary";

function MetricRow({ label, value, unit, strong = false }) {
  return (
    <div className={`flex items-center justify-between gap-3 py-1.5 ${strong ? "font-semibold" : ""}`}>
      <span className="text-xs text-muted">{label}</span>
      <span className="text-sm font-bold text-primary tabular-nums">
        {value}
        {unit ? <span className="ml-1 text-[10px] font-semibold text-muted">{unit}</span> : null}
      </span>
    </div>
  );
}

export default function SaneamientoHidrico() {
  const [selectedQuarterId, setSelectedQuarterId] = useState("T1");
  const [cuerpoSearch, setCuerpoSearch] = useState("");
  const [parroquiaFilter, setParroquiaFilter] = useState("");
  const [activeView, setActiveView] = useState("planificacion"); // planificacion | edit | alt
  const [altRoute, setAltRoute] = useState("");
  const detailRef = useRef(null);

  const q = useMemo(() => getQuarterById(selectedQuarterId), [selectedQuarterId]);

  const parroquiaSums = useMemo(() => {
    return q.parroquias.reduce(
      (acc, row) => {
        acc.rio += row.rio;
        acc.quebrada += row.quebrada;
        acc.torrentera += row.torrentera;
        acc.total += row.total;
        return acc;
      },
      { rio: 0, quebrada: 0, torrentera: 0, total: 0 },
    );
  }, [q]);

  const filteredCuerpos = useMemo(() => {
    const queryText = cuerpoSearch.trim().toLowerCase();
    return q.cuerposPorParroquia.filter((item) => {
      const matchesParroquia = !parroquiaFilter || item.parroquia === parroquiaFilter;
      const matchesText =
        !queryText ||
        item.parroquia.toLowerCase().includes(queryText) ||
        item.cuerpos.toLowerCase().includes(queryText);
      return matchesParroquia && matchesText;
    });
  }, [q, cuerpoSearch, parroquiaFilter]);

  const selectQuarter = (quarterId, shouldScroll = false) => {
    setSelectedQuarterId(quarterId);
    setParroquiaFilter("");
    setCuerpoSearch("");
    if (shouldScroll) {
      requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  };

  const volverAPlanificacion = () => {
    setActiveView("planificacion");
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const abrirEdicionTrimestral = () => {
    setActiveView("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const mostrarRutaPlaceholder = (route) => {
    setAltRoute(route);
    setActiveView("alt");
  };

  const altIsSaneamientoSub = ["Registro diario", "Bitácora / Historial"].includes(altRoute);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <header className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-primary px-5 py-2 text-[10px] font-semibold uppercase tracking-wider text-blue-100">
          <span>Alcaldía del Municipio Libertador · IMGRAD</span>
          <span>SIGHIL · Sistema de Información Geográfica e Hidrológica</span>
        </div>
        <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5">
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
              SIGHIL · Saneamiento Hídrico · Planificación y metas
            </div>
            <h1 className="text-xl font-bold uppercase text-primary">
              Plan de Priorización de Atención de Cuerpos de Agua 2026
            </h1>
            <p className="mt-1 text-sm font-semibold uppercase tracking-wide text-muted">
              Alcaldía de Caracas · Instituto Municipal de Gestión de Riesgo y Administración de Desastres (IMGRAD)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex rounded bg-lightblue px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary">
              <strong className="mr-1 text-primary">Edición:</strong> Versión Noviembre
            </span>
            <span className="inline-flex rounded bg-lightblue px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary">
              <strong className="mr-1 text-primary">Cobertura:</strong> Anual + 4 Trimestres
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line bg-slate-50 px-5 py-3">
          <button type="button" className={activeView === "planificacion" ? BTN_PRIMARY : BTN_SECONDARY} onClick={volverAPlanificacion}>Planificación y metas</button>
          <button type="button" className={altRoute === "Registro diario" && activeView === "alt" ? BTN_PRIMARY : BTN_SECONDARY} onClick={() => mostrarRutaPlaceholder("Registro diario")}>Registro diario</button>
          <button type="button" className={altRoute === "Bitácora / Historial" && activeView === "alt" ? BTN_PRIMARY : BTN_SECONDARY} onClick={() => mostrarRutaPlaceholder("Bitácora / Historial")}>Bitácora / Historial</button>
        </div>
      </header>

      {activeView === "planificacion" && (
        <div id="viewPlanificacionMetas" className="space-y-5">
          <section className={CARD} aria-labelledby="resumen-anual-title">
            <div className={CARD_HEAD}>
              <h2 id="resumen-anual-title" className={CARD_TITLE}>Resumen General Anual · Total Planificado 2026</h2>
              <span className={CARD_DESC}>Consolidado anual de priorización, atención física y población beneficiada prevista</span>
            </div>

            <div className="grid gap-4 p-5 lg:grid-cols-3">
              <div className="rounded-lg border border-line bg-white">
                <div className="flex items-center justify-between rounded-t-lg bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white">
                  <span>Priorización Prevista</span>
                  <span className="font-semibold text-blue-100">Unidades</span>
                </div>
                <div className="space-y-0.5 px-4 py-3">
                  <MetricRow label="Cuerpos de Agua" value="885" strong />
                  <MetricRow label="Ríos" value="5" />
                  <MetricRow label="Quebradas" value="390" />
                  <MetricRow label="Torrenteras" value="490" />
                </div>
              </div>

              <div className="rounded-lg border border-line bg-white">
                <div className="flex items-center justify-between rounded-t-lg bg-secondary px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white">
                  <span>Atención Prevista</span>
                  <span className="font-semibold text-blue-100">Metas Físicas</span>
                </div>
                <div className="space-y-0.5 px-4 py-3">
                  <MetricRow label="Acarreo" value="34.281" unit="m³" />
                  <MetricRow label="Acopio" value="25.420" unit="m³" />
                  <MetricRow label="Desmalezamiento" value="359.718" unit="m²" />
                  <MetricRow label="Rastrillado" value="393.185" unit="m²" />
                  <MetricRow label="Distancia" value="161.355" unit="m" />
                </div>
              </div>

              <div className="rounded-lg border border-line bg-white">
                <div className="flex items-center justify-between rounded-t-lg bg-emerald-700 px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white">
                  <span>Beneficiados Previstos</span>
                  <span className="font-semibold text-emerald-100">Alcance Social</span>
                </div>
                <div className="space-y-0.5 px-4 py-3">
                  <MetricRow label="Personas" value="410.396" strong />
                  <MetricRow label="Familias" value="216.652" />
                  <MetricRow label="Viviendas" value="82.241" />
                </div>
              </div>
            </div>
          </section>

          <section className={CARD} aria-labelledby="trimestres-title">
            <div className={CARD_HEAD}>
              <h2 id="trimestres-title" className={CARD_TITLE}>Programación Trimestral Interactiva (2026)</h2>
              <span className={CARD_DESC}>Haga clic en cualquier trimestre para inspeccionar su desglose parroquial, metas y cuerpos de agua</span>
            </div>

            <div id="quartersGrid" className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-4">
              {PLAN_TRIMESTRES.map((item) => {
                const isSelected = item.id === selectedQuarterId;
                return (
                  <div
                    key={item.id}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-shadow hover:shadow-md ${isSelected ? "border-secondary bg-lightblue ring-1 ring-secondary" : "border-line bg-white"}`}
                    role="button"
                    tabIndex={0}
                    data-quarter-id={item.id}
                    aria-pressed={isSelected}
                    onClick={() => selectQuarter(item.id, true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectQuarter(item.id, true);
                      }
                    }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{item.nombreCorto}</span>
                          <div className="mt-2 text-xs font-semibold text-ink">{item.meses}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-extrabold leading-none text-primary tabular-nums">{item.cuerposTotal}</div>
                          <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-muted">Cuerpos</div>
                        </div>
                      </div>

                      <div className="mt-4 space-y-1.5 text-[11px]">
                        <div className="flex items-start justify-between gap-2"><span className="text-muted">Ríos / Queb. / Torr.</span><strong className="text-right text-ink">{item.riosTotal} / {item.quebradasTotal} / {item.torrenterasTotal}</strong></div>
                        <div className="flex items-start justify-between gap-2"><span className="text-muted">Acarreo / Acopio</span><strong className="text-right text-ink">{item.atencion.acarreo} · {item.atencion.acopio}</strong></div>
                        <div className="flex items-start justify-between gap-2"><span className="text-muted">Desmal. / Rastr.</span><strong className="text-right text-ink">{item.atencion.desmalezamiento} · {item.atencion.rastrillado}</strong></div>
                        <div className="flex items-start justify-between gap-2"><span className="text-muted">Distancia</span><strong className="text-right text-ink">{item.atencion.distancia}</strong></div>
                        <div className="flex items-start justify-between gap-2"><span className="text-muted">Personas / Viv.</span><strong className="text-right text-ink">{item.beneficiados.personas} · {item.beneficiados.viviendas}</strong></div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mt-4 inline-flex w-full items-center justify-center rounded-md border border-secondary bg-white px-3 py-2 text-[11px] font-semibold text-primary transition-colors hover:bg-lightblue"
                      data-open-detail={item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectQuarter(item.id, true);
                      }}
                    >
                      Ver detalle trimestral
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section id="detailPanel" className={CARD} aria-live="polite" ref={detailRef}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-slate-50 px-5 py-4">
              <div>
                <h2 id="detailTitle" className={CARD_TITLE}>Detalle de Planificación — {q.titulo}</h2>
                <p id="detailSubtitle" className="mt-1 text-xs text-muted">
                  Priorización: {q.cuerposTotal} cuerpos de agua ({q.riosTotal} ríos, {q.quebradasTotal} quebradas, {q.torrenterasTotal} torrenteras)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div id="quarterSwitcher" className="flex flex-wrap gap-1" role="tablist" aria-label="Alternar trimestre">
                  {PLAN_TRIMESTRES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={item.id === selectedQuarterId ? "rounded-md bg-primary px-3 py-2 text-[11px] font-semibold text-white" : "rounded-md border border-line bg-white px-3 py-2 text-[11px] font-semibold text-ink hover:bg-slate-50"}
                      data-quarter-id={item.id}
                      onClick={() => selectQuarter(item.id, false)}
                    >
                      {item.nombreCorto}
                    </button>
                  ))}
                </div>
                <button type="button" id="btnEditQuarter" className={BTN_SECONDARY} title="Abrir ventana de edición para el trimestre seleccionado" onClick={abrirEdicionTrimestral}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4" aria-hidden="true">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  <span>Editar planificación trimestral</span>
                </button>
              </div>
            </div>

            <div id="detailSummaryStrip" className="grid gap-4 border-b border-line p-5 lg:grid-cols-3">
              <div className="rounded-lg border border-line bg-white p-4">
                <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-primary">Priorizados del Trimestre</h4>
                <div className="space-y-1.5">
                  <MetricRow label="Cuerpos de Agua" value={q.cuerposTotal} strong />
                  <MetricRow label="Ríos" value={q.riosTotal} />
                  <MetricRow label="Quebradas" value={q.quebradasTotal} />
                  <MetricRow label="Torrenteras" value={q.torrenterasTotal} />
                </div>
              </div>

              <div className="rounded-lg border border-line bg-white p-4">
                <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-primary">Atención Prevista del Trimestre</h4>
                <div className="space-y-1.5">
                  <MetricRow label="Acarreo" value={q.atencion.acarreo} />
                  <MetricRow label="Acopio" value={q.atencion.acopio} />
                  <MetricRow label="Desmalezamiento" value={q.atencion.desmalezamiento} />
                  <MetricRow label="Rastrillado" value={q.atencion.rastrillado} />
                  <MetricRow label="Distancia" value={q.atencion.distancia} />
                </div>
              </div>

              <div className="rounded-lg border border-line bg-white p-4">
                <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-primary">Beneficiados Previstos del Trimestre</h4>
                <div className="space-y-1.5">
                  <MetricRow label="Personas" value={q.beneficiados.personas} strong />
                  <MetricRow label="Familias" value={q.beneficiados.familias} />
                  <MetricRow label="Viviendas" value={q.beneficiados.viviendas} />
                </div>
              </div>
            </div>

            <div className="grid gap-5 p-5 xl:grid-cols-2">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-primary">Cuerpos de Agua Priorizados por Parroquia</span>
                  <span id="parroquiaCountBadge" className={CARD_DESC}>{q.parroquias.length} parroquias en tabla</span>
                </div>
                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr>
                        <th className={TH}>Parroquia</th>
                        <th className={`${TH} text-right`}>Río</th>
                        <th className={`${TH} text-right`}>Quebrada</th>
                        <th className={`${TH} text-right`}>Torrentera</th>
                        <th className={`${TH} text-right`}>Total</th>
                      </tr>
                    </thead>
                    <tbody id="parroquiaTableBody">
                      {q.parroquias.map((row) => (
                        <tr key={`${row.parroquia}-${row.total}`} className="hover:bg-slate-50">
                          <td className={TD}><strong>{row.parroquia}</strong></td>
                          <td className={TD_NUM}>{row.rio}</td>
                          <td className={TD_NUM}>{row.quebrada}</td>
                          <td className={TD_NUM}>{row.torrentera}</td>
                          <td className={TD_NUM}><strong>{row.total}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot id="parroquiaTableFoot">
                      <tr className="bg-slate-50">
                        <td className="px-3 py-2 text-xs font-bold text-primary">TOTAL TABLA</td>
                        <td className="px-3 py-2 text-right text-xs font-bold text-primary tabular-nums">{parroquiaSums.rio}</td>
                        <td className="px-3 py-2 text-right text-xs font-bold text-primary tabular-nums">{parroquiaSums.quebrada}</td>
                        <td className="px-3 py-2 text-right text-xs font-bold text-primary tabular-nums">{parroquiaSums.torrentera}</td>
                        <td className="px-3 py-2 text-right text-xs font-bold text-primary tabular-nums">{parroquiaSums.total}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-primary">Cuerpos de Agua Priorizados por Parroquia</span>
                  <span id="cuerposFilterCount" className={CARD_DESC}>
                    {filteredCuerpos.length} {filteredCuerpos.length === 1 ? "parroquia" : "parroquias"}
                  </span>
                </div>

                <div className="mb-3 grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    id="cuerpoSearchInput"
                    className={INPUT}
                    placeholder="Buscar quebrada, torrentera o parroquia..."
                    aria-label="Buscar cuerpo de agua o parroquia"
                    value={cuerpoSearch}
                    onChange={(e) => setCuerpoSearch(e.target.value)}
                  />
                  <select
                    id="parroquiaFilterSelect"
                    className={PRMAU_INPUT}
                    aria-label="Filtrar por parroquia"
                    value={parroquiaFilter}
                    onChange={(e) => setParroquiaFilter(e.target.value)}
                  >
                    <option value="">Todas las parroquias</option>
                    {q.cuerposPorParroquia.map((item) => (
                      <option key={item.parroquia} value={item.parroquia}>{item.parroquia}</option>
                    ))}
                  </select>
                </div>

                <div id="cuerposListContainer" className="max-h-105 space-y-2 overflow-y-auto rounded-lg border border-line bg-slate-50 p-3">
                  {filteredCuerpos.length === 0 ? (
                    <div className="rounded-md border border-dashed border-line bg-white px-4 py-6 text-center text-sm text-muted">
                      No se encontraron cuerpos de agua que coincidan con el filtro aplicado.
                    </div>
                  ) : (
                    filteredCuerpos.map((item) => (
                      <div className="rounded-md border border-line bg-white p-3" key={`${item.parroquia}-${item.cuerpos.slice(0, 24)}`}>
                        <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-primary">{item.parroquia}</div>
                        <div className="text-xs leading-5 text-ink">{item.cuerpos}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeView === "edit" && (
        <div id="viewEditQuarter" className={CARD} aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-slate-50 px-5 py-4">
            <div>
              <span className="mb-2 inline-flex rounded bg-lightorange px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-orange">
                Ventana de edición · Módulo en desarrollo
              </span>
              <h2 id="editQuarterTitle" className="text-lg font-bold uppercase text-primary">Edición de Planificación — {q.titulo}</h2>
              <p id="editQuarterSubtitle" className="mt-1 text-xs text-muted">Ruta destino preparada: /saneamiento-hidrico/planificacion/editar/{q.id.toLowerCase()}</p>
            </div>
            <button type="button" id="btnBackFromEdit" className={BTN_SECONDARY} onClick={volverAPlanificacion}>
              <span>← Volver al detalle trimestral</span>
            </button>
          </div>

          <div className="space-y-4 p-5">
            <p className="text-sm text-muted">
              Esta vista representa la nueva ventana destino vinculada al trimestre seleccionado. En la siguiente fase aquí se habilitarán los formularios editables para modificar cantidades por parroquia, actividades previstas y listado de cuerpos de agua.
            </p>

            <div id="editQuarterContextGrid" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-lg border border-line bg-white p-4">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Trimestre Seleccionado</span>
                <strong className="mt-2 block text-sm text-primary">{q.nombreCorto} ({q.meses})</strong>
              </div>
              <div className="rounded-lg border border-line bg-white p-4">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Cuerpos de Agua Planificados</span>
                <strong className="mt-2 block text-sm text-primary">{q.cuerposTotal} ({q.riosTotal} Ríos · {q.quebradasTotal} Quebradas · {q.torrenterasTotal} Torrenteras)</strong>
              </div>
              <div className="rounded-lg border border-line bg-white p-4">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Metas de Atención Base</span>
                <strong className="mt-2 block text-sm text-primary">Acarreo {q.atencion.acarreo} · Desmal. {q.atencion.desmalezamiento}</strong>
              </div>
              <div className="rounded-lg border border-line bg-white p-4">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Parroquias Registradas</span>
                <strong className="mt-2 block text-sm text-primary">{q.parroquias.length} parroquias en matriz</strong>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" id="btnBackFromEditBottom" className={BTN_SECONDARY} onClick={volverAPlanificacion}>
                <span>← Regresar a Planificación y metas</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeView === "alt" && (
        <div id="viewAltPlaceholder" className={`${CARD} p-6`}>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted" id="altBreadcrumb">
            {altIsSaneamientoSub ? `SIGHIL · Saneamiento Hídrico · ${altRoute}` : `SIGHIL · ${altRoute}`}
          </div>
          <h2 id="altTitle" className="text-lg font-bold uppercase text-primary">{altRoute} (Vista previa)</h2>
          <p id="altDescription" className="mt-2 max-w-3xl text-sm text-muted">
            Esta vista previa está centrada en <strong className="text-ink">Planificación y metas</strong>. Puede regresar en cualquier momento para revisar los datos trimestrales de 2026.
          </p>
          <button type="button" id="btnBackToPlan" className={`${BTN_PRIMARY} mt-4`} onClick={volverAPlanificacion}>
            Volver a Planificación y metas
          </button>
        </div>
      )}
    </div>
  );
}
