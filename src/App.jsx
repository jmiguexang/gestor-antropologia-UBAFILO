import React, { useState, useEffect, useRef } from 'react';
import { PLANS_DATA } from './data/plans';
import { DonutChart } from './components/DonutChart';
import EspirituCientifico from './components/EspirituCientifico';
import { supabase } from './supabaseClient';
import { 
  BookOpen, Award, AlertCircle, 
  Bookmark, User, LogOut, Trash2, 
  Mail, Users, FileText, CheckSquare, Layers, Loader2,
  Share2, Download, RefreshCw, Sparkles,
  Star, Trophy, Coffee, Copy, Check, Plus, Camera, Heart, Pencil, ShieldCheck,
  Clock,
  X,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Info,
  Circle,
  Save
} from 'lucide-react';

const MP_ALIAS = 'juan.miguel.ch';

// Respaldo inicial si la tabla seminarios_catalogo no responde o está vacía
const SEMINARIOS_OFERTA_2C_2026 = [
  { id: 'sem-1', tipo: 'sociocultural', codigo: '17033', nombre: 'SEMINARIO DE ANTROPOLOGIA SOCIAL (ANTROPOLOGIA RURAL Y ANTROPOLOGIA SOCIAL) - SOLO PLAN 1985', docente: 'PROF. VALVERDE, Sebastián', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-2', tipo: 'sociocultural', codigo: '17033', nombre: 'REPRODUCCIÓN SOCIAL, DESIGUALDADES Y DIGITALIZACIÓN EN EL MUNDO DEL TRABAJO', docente: 'PROF. Hernán PALERMO y PROF. Verónica CASAS', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-3', tipo: 'sociocultural', codigo: '17033', nombre: 'PODER POLICIAL, BUROCRACIAS PENALES Y ACTIVISMOS. TEMAS Y PROBLEMAS DE INVESTIGACIÓN', docente: 'PROF. María Victoria PITA y PROF. Florencia CORBELLE', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-4', tipo: 'sociocultural', codigo: '17033', nombre: 'COLONIALIDAD, MODERNIDAD E IMAGINARIOS DE NACIÓN (MODALIDAD PRESENCIAL)', docente: 'PROF. URBANO, Eduardo Luis', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-5', tipo: 'sociocultural', codigo: '17033', nombre: 'HETERODOXIAS SOCIORELIGIOSAS DESDE UNA PERSPECTIVA HISTÓRICA Y ANTROPOLÓGICA. ALGUNOS EJEMPLOS DE EUROPA Y ARGENTINA (MODALIDAD PRESENCIAL)', docente: 'PROF. Pablo WRIGHT', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-6', tipo: 'sociocultural', codigo: '17033', nombre: 'CONFLICTIVIDAD PENAL JUVENIL ENFOQUES, METODOS Y ESTUDIOS DESDE LA ANTROPOLOGÍA JURÍDICA', docente: 'PROF. María Florencia GRAZIANO y Federico MEDINA', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-7', tipo: 'sociocultural', codigo: '17033', nombre: 'ANTROPOLOGÍA y ECONOMÍA POLÍTICA: PODER, TRABAJO Y AMBIENTE.', docente: 'PROF. Santiago SORROCHE', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-8', tipo: 'sociocultural', codigo: '17033', nombre: 'COMUNICAR LA ANTROPOLOGÍA (MODALIDAD PRESENCIAL)', docente: 'PROF. Marisol GARCIA y PROF. Roberta ALLER', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-9', tipo: 'arqueologia', codigo: '17048', nombre: 'CAMBIO CLIMÁTICO, TRANSDISCIPLINA Y ADAPTACIÓN BASADA EN ECOSISTEMAS', docente: 'PROF. Constanza RIERA y PROF. Paula Beatriz MARTIN', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-10', tipo: 'sociocultural', codigo: '17033', nombre: 'PST: LAS EMPRESAS AUTOGESTIONADAS FRENTE AL PLURIEMPLEO, EL CAPITALISMO DE PLATAFORMAS Y LA SUPEREXPLOTACIÓN DEL TRABAJO EN ULTRALIBERALISMO', docente: 'PROF. Andres Eduardo Ruggeri y PROF. Natalia POLTI', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: true },
  { id: 'sem-11', tipo: 'arqueologia', codigo: '17048', nombre: 'TEORÍA, INTERDISCIPLINARIEDAD Y DEBATES CONTEMPORÁNEOS EN ARQUEOLOGÍA HISTÓRICA', docente: 'PROF. María Jimena CRUZ y Melisa SALERNO', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-12', tipo: 'arqueologia', codigo: '17048', nombre: 'LA CULTURA BAJO UNA NUEVA PERSPECTIVA EVOLUTIVA.', docente: 'PROF. Viviana SCHEINSOHN', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: false },
  { id: 'sem-13', tipo: 'sociocultural', codigo: '17033', nombre: 'PST: PRODUCCIÓN Y GESTIÓN DE PROYECTOS CULTURALES EN FILO', docente: 'PROF. Victoria Julia LENCINA (Depto de Artes)', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: true },
  { id: 'sem-14', tipo: 'sociocultural', codigo: '17033', nombre: 'PST: DIÁLOGOS ENTRE ARTE Y EDUCACIÓN EN EL MUSEO ETNOGRÁFICO', docente: 'PROF. Mariana Denise LUTERSTEIN y PROF. María Eugenia LANZA (Depto de Artes)', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: true },
  { id: 'sem-15', tipo: 'sociocultural', codigo: '17033', nombre: 'PST: CONSTRUCCIÓN DE UN ESPACIO DE RECREACIÓN EDUCATIVA PARA LAS INFANCIAS EN EL CIDAC', docente: 'PROF. Anahi GUELMAN y PROF. Mariel KAROLONSKI (Depto de Cs. de la Educación)', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: true },
  { id: 'sem-16', tipo: 'sociocultural', codigo: '17033', nombre: 'PST: SABERES Y EXPERIENCIAS AMBIENTALES EN DIÁLOGOS COMUNITARIOS. EL CASO DE LA COOPERATIVA RECUPERADORES URBANOS DEL OESTE', docente: 'PROF. María Inés CARABAJAL y PROF. Lia Inés BACHMAN (Depto de Geografía)', anio: '2026', cuatrimestre: '2° Cuatrimestre', es_pst: true }
];

const ANIOS_OPCIONES = Array.from({ length: 27 }, (_, idx) => String(2026 - idx));

const PARTICULAS_APELLIDO = new Set([
  'de', 'del', 'la', 'las', 'los', 'van', 'von', 'san', 'santa', 'mac', 'mc', 'da', 'do', 'dos'
]);

const ESTILO_CODIGO_UNICO = 'bg-sky-100 text-sky-900 border-sky-300';

const ESTILOS_CODIGO_POR_TIPO = {
  cbc: 'bg-yellow-100 text-yellow-950 border-yellow-300',
  cfg: 'bg-amber-100 text-amber-950 border-amber-300',
  cfo: 'bg-orange-100 text-orange-950 border-orange-300',
  seminario: 'bg-red-100 text-red-950 border-red-300'
};

const OPCIONES_ELECTIVAS_CBC_BASE = [
  'Sociología',
  'Semiología',
  'Economía',
  'Psicología'
];

const CODIGOS_MATERIAS_2023 = [
  { codigo: '17001', keywords: ['epistemologia de las ciencias sociales'] },
  { codigo: '17002', keywords: ['historia y teoria de la antropologia i', 'historia y teoría de la antropología 1'] },
  { codigo: '17003', keywords: ['historia y teoria de la antropologia ii', 'historia y teoría de la antropología 2'] },
  { codigo: '17004 A', keywords: ['problemas de antropologia social y politica', 'novaro', 'manzano'] },
  { codigo: '17004 B', keywords: ['problemas de antropologia social y politica', 'balbi'] },
  { codigo: '17004 D', keywords: ['problemas de antropologia social y politica', 'pita'] },
  { codigo: '17005', keywords: ['problemas de antropologia economica', 'scaglia', 'petz'] },
  { codigo: '17006', keywords: ['problemas de antropologia simbolica', 'wright'] },
  { codigo: '17007', keywords: ['antropologia biologica', 'antropología biológica', 'avena'] },
  { codigo: '17008', keywords: ['introduccion a la arqueologia', 'introducción a la arqueología', 'lanza'] },
  { codigo: '17009', keywords: ['arqueologia, legislacion y comunidad', 'arqueología, legislación y comunidad', 'salerno'] },
  { codigo: '17010', keywords: ['sociedades, culturas, y estados en america prehispanica y colonial', 'sociedades, culturas y estados en américa prehispánica y colonial', 'zanolli', 'estruch', 'rodriguez'] },
  { codigo: '17011', keywords: ['pueblos indigenas americanos', 'pueblos indígenas americanos', 'lenton'] },
  { codigo: '17012', keywords: ['procesos culturales, folklore y practicas subalternas', 'procesos culturales, folklore y prácticas subalternas', 'crespo', 'fischman'] },
  { codigo: '17013', keywords: ['antropologia linguistica', 'antropología lingüística', 'skura', 'hecht'] },
  { codigo: '17014', keywords: ['teoria social', 'teoría social', 'cabrera', 'murgida'] },
  { codigo: '17015', keywords: ['teorias de la subjetividad', 'teorías de la subjetividad', 'varela', 'orellano'] },
  { codigo: '17016', keywords: ['metodologia e investigacion antropologica', 'metodología e investigación antropológica', 'padawer'] },
  { codigo: '17017', keywords: ['enfoque cuantitativo de investigacion en antropologia sociocultural', 'enfoque cuantitativo de investigación en antropología sociocultural', 'cassiodoro'] },
  { codigo: '17018', keywords: ['ejercicio profesional de la antropologia sociocultural', 'morey'] },
  { codigo: '17020', keywords: ['pueblos indigenas y estado', 'pueblos indígenas y estado'] },
  { codigo: '17022', keywords: ['america en contexto', 'américa en contexto', 'literas'] },
  { codigo: '17024', keywords: ['configuraciones socioambientales y territoriales', 'valverde'] },
  { codigo: '17025', keywords: ['relaciones de genero y organizacion social de los cuidados', 'relaciones de género y organización social de los cuidados', 'daich'] },
  { codigo: '17027', keywords: ['sujetos sociales y politicos en perspectiva antropologica', 'sujetos sociales y políticos en perspectiva antropológica', 'isacovich'] },
  { codigo: '17028', keywords: ['abordajes antropologicos y las biociencias', 'abordajes antropológicos y las biociencias'] },
  { codigo: '17030', keywords: ['dinamicas contemporaneas del campo de la cultura', 'dinámicas contemporáneas del campo de la cultura', 'morel', 'benedetti'] },
  { codigo: '17031', keywords: ['discurso, imagen y alteridad'] },
  { codigo: '17032', keywords: ['religiones, rituales y mitos en la modernidad'] },
  { codigo: '17033', keywords: ['seminario de investigacion en antropologia sociocultural', 'miceli', 'de jong', 'fernandez alvarez'] },
  { codigo: '17034', keywords: ['arqueologia de africa, eurasia y oceania', 'arqueología de áfrica, eurasia y oceanía', 'franco'] },
  { codigo: '17035', keywords: ['arqueologia americana y argentina i', 'arqueología americana y argentina i', 'mondini'] },
  { codigo: '17036', keywords: ['arqueologia americana y argentina ii', 'arqueología americana y argentina ii', 'williams'] },
  { codigo: '17037', keywords: ['arqueologia argentina', 'arqueología argentina', 'scheinsohn'] },
  { codigo: '17038', keywords: ['materiales arqueologicos y sus tecnologias', 'materiales arqueológicos y sus tecnologías', 'sacchi', 'borrazo'] },
  { codigo: '17039', keywords: ['geologia para arqueologos', 'geología para arqueólogos', 'favier dubois'] },
  { codigo: '17040', keywords: ['teorias arqueologicas contemporaneas', 'teorías arqueológicas contemporáneas', 'goni', 'goñi'] },
  { codigo: '17041', keywords: ['modelos y metodos de analisis en arqueologia', 'modelos y métodos de análisis en arqueología', 'manzi'] },
  { codigo: '17042', keywords: ['metodologias y tecnicas de la investigacion arqueologica', 'metodologías y técnicas de la investigación arqueológica', 'carballido'] },
  { codigo: '17043', keywords: ['metodos cuantitativos en arqueologia', 'métodos cuantitativos en arqueología'] },
  { codigo: '17045', keywords: ['materiales biologicos en arqueologia', 'materiales biológicos en arqueología', 'miyano'] },
  { codigo: '17048 A', keywords: ['seminario de investigacion anual en arqueologia', 'pablo fernandez'] },
  { codigo: '17048 B', keywords: ['seminario de investigacion anual en arqueologia', 'de jong'] },
  { codigo: '17050', keywords: ['antropologia y conocimiento', 'garcia palacios'] }
];

const CATEDRAS_PROGRAMACION_2026 = [
  { codigo: '17001', keywords: ['epistemologia de las ciencias sociales'], catedra: 'Cátedra Hernández', catedras: ['Cátedra Hernández'] },
  { codigo: '17002', keywords: ['historia y teoria de la antropologia i', 'historia y teoría de la antropología 1'], catedra: 'Cátedra Roca', catedras: ['Cátedra Roca'] },
  { codigo: '17003', keywords: ['historia y teoria de la antropologia ii', 'historia y teoría de la antropología 2'], catedra: 'Cátedra Brac / Cátedra Garaño', catedras: ['Cátedra Brac', 'Cátedra Garaño'] },
  { codigo: '17004 A', keywords: ['problemas de antropologia social y politica', 'novaro', 'manzano'], catedra: 'Cátedra Novaro - Manzano', catedras: ['Cátedra Novaro - Manzano'] },
  { codigo: '17004 B', keywords: ['problemas de antropologia social y politica', 'balbi'], catedra: 'Cátedra Balbi', catedras: ['Cátedra Balbi'] },
  { codigo: '17004 D', keywords: ['problemas de antropologia social y politica', 'pita'], catedra: 'Cátedra Pita', catedras: ['Cátedra Pita'] },
  { codigo: '17005', keywords: ['problemas de antropologia economica', 'scaglia', 'petz'], catedra: 'Cátedra Scaglia - Petz', catedras: ['Cátedra Scaglia - Petz'] },
  { codigo: '17006', keywords: ['problemas de antropologia simbolica', 'wright'], catedra: 'Cátedra Wright', catedras: ['Cátedra Wright'] },
  { codigo: '17007', keywords: ['antropologia biologica', 'antropología biológica', 'avena'], catedra: 'Cátedra Avena', catedras: ['Cátedra Avena'] },
  { codigo: '17008', keywords: ['introduccion a la arqueologia', 'introducción a la arqueología', 'lanza'], catedra: 'Cátedra Lanza', catedras: ['Cátedra Lanza'] },
  { codigo: '17009', keywords: ['arqueologia, legislacion y comunidad', 'arqueología, legislación y comunidad', 'salerno'], catedra: 'Cátedra Salerno', catedras: ['Cátedra Salerno'] },
  { codigo: '17010', keywords: ['sociedades, culturas, y estados en america prehispanica y colonial', 'sociedades, culturas y estados en américa prehispánica y colonial', 'zanolli'], catedra: 'Cátedra Zanolli / Cátedra Estruch - Rodríguez', catedras: ['Cátedra Zanolli', 'Cátedra Estruch - Rodríguez'] },
  { codigo: '17011', keywords: ['pueblos indigenas americanos', 'pueblos indígenas americanos', 'lenton'], catedra: 'Cátedra Lenton', catedras: ['Cátedra Lenton'] },
  { codigo: '17012', keywords: ['procesos culturales, folklore y practicas subalternas', 'procesos culturales, folklore y prácticas subalternas', 'crespo'], catedra: 'Cátedra Crespo / Cátedra Fischman', catedras: ['Cátedra Crespo', 'Cátedra Fischman'] },
  { codigo: '17013', keywords: ['antropologia linguistica', 'antropología lingüística', 'skura', 'hecht'], catedra: 'Cátedra Skura - Hecht', catedras: ['Cátedra Skura - Hecht'] },
  { codigo: '17014', keywords: ['teoria social', 'teoría social', 'cabrera', 'murgida'], catedra: 'Cátedra Cabrera - Murgida', catedras: ['Cátedra Cabrera - Murgida'] },
  { codigo: '17015', keywords: ['teorias de la subjetividad', 'teorías de la subjetividad', 'varela', 'orellano'], catedra: 'Cátedra Varela - Orellano', catedras: ['Cátedra Varela - Orellano'] },
  { codigo: '17016', keywords: ['metodologia e investigacion antropologica', 'metodología e investigación antropológica', 'padawer'], catedra: 'Cátedra Padawer', catedras: ['Cátedra Padawer'] },
  { codigo: '17017', keywords: ['enfoque cuantitativo de investigacion en antropologia sociocultural', 'enfoque cuantitativo de investigación en antropología sociocultural', 'cassiodoro'], catedra: 'Cátedra Cassiodoro', catedras: ['Cátedra Cassiodoro'] },
  { codigo: '17018', keywords: ['ejercicio profesional de la antropologia sociocultural', 'morey'], catedra: 'Cátedra Morey', catedras: ['Cátedra Morey'] },
  { codigo: '17020', keywords: ['pueblos indigenas y estado', 'pueblos indígenas y estado'], catedra: 'Cátedra Rodríguez', catedras: ['Cátedra Rodríguez'] },
  { codigo: '17022', keywords: ['america en contexto', 'américa en contexto', 'literas'], catedra: 'Cátedra Literas', catedras: ['Cátedra Literas'] },
  { codigo: '17024', keywords: ['configuraciones socioambientales y territoriales', 'valverde'], catedra: 'Cátedra Valverde', catedras: ['Cátedra Valverde'] },
  { codigo: '17025', keywords: ['relaciones de genero y organizacion social de los cuidados', 'relaciones de género y organización social de los cuidados', 'daich'], catedra: 'Cátedra Daich', catedras: ['Cátedra Daich'] },
  { codigo: '17027', keywords: ['sujetos sociales y politicos en perspectiva antropologica', 'sujetos sociales y políticos en perspectiva antropológica', 'isacovich'], catedra: 'Cátedra Isacovich', catedras: ['Cátedra Isacovich'] },
  { codigo: '17028', keywords: ['abordajes antropologicos y las biociencias', 'abordajes antropológicos y las biociencias'], catedra: 'Cátedra García', catedras: ['Cátedra García'] },
  { codigo: '17030', keywords: ['dinamicas contemporaneas del campo de la cultura', 'dinámicas contemporáneas del campo de la cultura', 'morel', 'benedetti'], catedra: 'Cátedra Morel - Benedetti', catedras: ['Cátedra Morel - Benedetti'] },
  { codigo: '17031', keywords: ['discurso, imagen y alteridad'], catedra: 'Cátedra Hecht', catedras: ['Cátedra Hecht'] },
  { codigo: '17032', keywords: ['religiones, rituales y mitos en la modernidad'], catedra: 'Cátedra López', catedras: ['Cátedra López'] },
  { codigo: '17033', keywords: ['seminario de investigacion en antropologia sociocultural', 'miceli'], catedra: 'Cátedra Miceli / Cátedra De Jong - Zanolli / Cátedra Fernández Álvarez', catedras: ['Cátedra Miceli', 'Cátedra De Jong - Zanolli', 'Cátedra Fernández Álvarez'] },
  { codigo: '17034', keywords: ['arqueologia de africa, eurasia y oceania', 'arqueología de áfrica, eurasia y oceanía', 'franco'], catedra: 'Cátedra Franco', catedras: ['Cátedra Franco'] },
  { codigo: '17035', keywords: ['arqueologia americana y argentina i', 'arqueología americana y argentina i', 'mondini'], catedra: 'Cátedra Mondini', catedras: ['Cátedra Mondini'] },
  { codigo: '17036', keywords: ['arqueologia americana y argentina ii', 'arqueología americana y argentina ii', 'williams'], catedra: 'Cátedra Williams', catedras: ['Cátedra Williams'] },
  { codigo: '17037', keywords: ['arqueologia argentina', 'arqueología argentina', 'scheinsohn'], catedra: 'Cátedra Scheinsohn', catedras: ['Cátedra Scheinsohn'] },
  { codigo: '17038', keywords: ['materiales arqueologicos y sus tecnologias', 'materiales arqueológicos y sus tecnologías', 'sacchi', 'borrazo'], catedra: 'Cátedra Sacchi - Borrazo', catedras: ['Cátedra Sacchi - Borrazo'] },
  { codigo: '17039', keywords: ['geologia para arqueologos', 'geología para arqueólogos', 'favier dubois'], catedra: 'Cátedra Favier Dubois', catedras: ['Cátedra Favier Dubois'] },
  { codigo: '17040', keywords: ['teorias arqueologicas contemporaneas', 'teorías arqueológicas contemporáneas', 'goni', 'goñi'], catedra: 'Cátedra Goñi', catedras: ['Cátedra Goñi'] },
  { codigo: '17041', keywords: ['modelos y metodos de analisis en arqueologia', 'modelos y métodos de análisis en arqueología', 'manzi'], catedra: 'Cátedra Franco - Manzi', catedras: ['Cátedra Franco - Manzi'] },
  { codigo: '17042', keywords: ['metodologias y tecnicas de la investigacion arqueologica', 'metodologías y técnicas de la investigación arqueológica', 'carballido'], catedra: 'Cátedra Carballido', catedras: ['Cátedra Carballido'] },
  { codigo: '17043', keywords: ['metodos cuantitativos en arqueologia', 'métodos cuantitativos en arqueología'], catedra: 'Cátedra Cassiodoro', catedras: ['Cátedra Cassiodoro'] },
  { codigo: '17045', keywords: ['materiales biologicos en arqueologia', 'materiales biológicos en arqueología', 'miyano'], catedra: 'Cátedra Miyano', catedras: ['Cátedra Miyano'] },
  { codigo: '17048 A', keywords: ['seminario de investigacion anual en arqueologia', 'pablo fernandez'], catedra: 'Cátedra Fernández', catedras: ['Cátedra Fernández'] },
  { codigo: '17048 B', keywords: ['seminario de investigacion anual en arqueologia', 'de jong'], catedra: 'Cátedra De Jong - Zanolli', catedras: ['Cátedra De Jong - Zanolli'] },
  { codigo: '17050', keywords: ['antropologia y conocimiento', 'garcia palacios'], catedra: 'Cátedra García Palacios', catedras: ['Cátedra García Palacios'] }
];

const normalizarEtiquetaCatedra = (valor = '') => {
  const limpio = String(valor || '')
    .replace(/^(\s*c[áa]tedra\s+)+/i, '')
    .trim();
  if (!limpio) return '';
  if (/^(cbc|cfg|cfo|cfe|tesis|idiomas?)(\s+\d+)?$/i.test(limpio)) return '';
  return `Cátedra ${limpio}`;
};

const parsearListaCatedras = (valor = '') => {
  const partes = Array.isArray(valor)
    ? valor
    : String(valor || '').split(/\s*(?:\/|,)\s*/);
  const normalizadas = partes
    .map((c) => normalizarEtiquetaCatedra(c))
    .filter(Boolean);
  return Array.from(new Set(normalizadas));
};

const normalizarTextoBusqueda = (txt = '') =>
  txt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const esEtiquetaElectivaGenerica = (nombre = '') => {
  const norm = normalizarTextoBusqueda(nombre);
  return /^materia electiva(\s*\d+)?$/.test(norm) || /^electiva(\s*\d+)?$/.test(norm);
};

const esCasilleroElectivoCBC = (nombre = '') => {
  const norm = normalizarTextoBusqueda(nombre);
  return (
    norm.includes('eleccion') ||
    esEtiquetaElectivaGenerica(norm) ||
    norm === 'cbc 1' ||
    norm === 'cbc 2'
  );
};

const obtenerSiglaFacultad = (facultad = '') => {
  const raw = String(facultad || '').trim();
  if (!raw) return '';
  const matchParentesis = raw.match(/\(([^()]+)\)\s*$/);
  if (matchParentesis && matchParentesis[1]) {
    return matchParentesis[1].trim();
  }
  const norm = normalizarTextoBusqueda(raw);
  const mapaSiglas = {
    'facultad de filosofia y letras': 'FFyL',
    'facultad de ciencias sociales': 'FSOC',
    'facultad de ciencias exactas y naturales': 'FCEN',
    'facultad de psicologia': 'FPSI',
    'facultad de ciencias economicas': 'FCE',
    'facultad de derecho': 'FD',
    'facultad de medicina': 'FMED',
    'facultad de arquitectura, diseno y urbanismo': 'FADU',
    'facultad de ingenieria': 'FIUBA',
    'facultad de agronomia': 'FAUBA',
    'facultad de ciencias veterinarias': 'FCV',
    'facultad de farmacia y bioquimica': 'FFyB',
    'facultad de odontologia': 'FOUBA',
    'ciclo basico comun (cbc) / uba xxi': 'CBC',
    'ciclo basico comun': 'CBC'
  };
  return mapaSiglas[norm] || raw;
};

const formatearOrigenElectivaLibre = (carrera = '', facultad = '') => {
  const carreraLimpia = String(carrera || '').trim();
  const siglaFacultad = obtenerSiglaFacultad(facultad);
  if (!carreraLimpia && !siglaFacultad) return '';
  if (carreraLimpia && siglaFacultad) {
    return `Materia de la carrera de ${carreraLimpia} de ${siglaFacultad}`;
  }
  if (carreraLimpia) {
    return `Materia de la carrera de ${carreraLimpia}`;
  }
  return `Materia de ${siglaFacultad}`;
};

const buscarCodigoPorNombreYCatedra = (nombre = '', catedra = '') => {
  const haystack = normalizarTextoBusqueda(`${nombre} ${catedra}`);
  if (!haystack) return '';

  let mejorCodigo = '';
  let mejorScore = 0;

  CODIGOS_MATERIAS_2023.forEach((entry) => {
    const kws = entry.keywords.map(normalizarTextoBusqueda).filter(Boolean);
    if (kws.length === 0) return;
    const primera = kws[0];
    if (!haystack.includes(primera)) return;

    let score = primera.length;
    kws.slice(1).forEach((extra) => {
      if (haystack.includes(extra)) score += 25 + extra.length;
    });

    if (score > mejorScore) {
      mejorScore = score;
      mejorCodigo = entry.codigo;
    }
  });

  return mejorCodigo;
};

const buscarCatedraPorCodigoONombre = (codigo = '', nombre = '') => {
  const codNorm = normalizarTextoBusqueda(codigo);
  if (codNorm) {
    const porCodigo = CATEDRAS_PROGRAMACION_2026.find(
      (item) => normalizarTextoBusqueda(item.codigo) === codNorm
    );
    if (porCodigo?.catedra) return normalizarEtiquetaCatedra(porCodigo.catedra);
  }

  const nomNorm = normalizarTextoBusqueda(nombre);
  if (!nomNorm) return '';

  let mejorCatedra = '';
  let mejorScore = 0;

  CATEDRAS_PROGRAMACION_2026.forEach((entry) => {
    const kws = entry.keywords.map(normalizarTextoBusqueda).filter(Boolean);
    if (kws.length === 0) return;
    const primera = kws[0];
    if (!nomNorm.includes(primera)) return;

    let score = primera.length;
    kws.slice(1).forEach((extra) => {
      if (nomNorm.includes(extra)) score += 25 + extra.length;
    });

    if (score > mejorScore) {
      mejorScore = score;
      mejorCatedra = normalizarEtiquetaCatedra(entry.catedra);
    }
  });

  return mejorCatedra;
};

const getBadgeCodigoStyle = (tipo = '') => {
  const t = String(tipo || '').toLowerCase();
  if (t === 'seminario' || t.includes('seminario')) return ESTILOS_CODIGO_POR_TIPO.seminario;
  if (t === 'cbc') return ESTILOS_CODIGO_POR_TIPO.cbc;
  if (t === 'cfg') return ESTILOS_CODIGO_POR_TIPO.cfg;
  if (t === 'cfo' || t === 'cfe') return ESTILOS_CODIGO_POR_TIPO.cfo;
  return ESTILO_CODIGO_UNICO;
};

const capitalizarPalabra = (pal) => {
  if (!pal) return '';
  const lower = pal.toLowerCase();
  if (PARTICULAS_APELLIDO.has(lower)) return lower;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const formatearNombreDocente = (raw) => {
  if (!raw || !raw.trim()) return '';

  let sufijo = '';
  let texto = raw.trim().replace(/\s*\(([^)]+)\)\s*$/, (_, inner) => {
    sufijo = ` (${inner.trim()})`;
    return '';
  }).trim();

  texto = texto.replace(/^(prof\.?|profesor(?:a)?|doc\.?|lic\.?|dr\.?|dra\.?)\s+/i, '').trim();
  if (!texto) return '';

  let apellido = '';
  let nombre = '';

  if (texto.includes(',')) {
    const [izq, der] = texto.split(',', 2);
    const izqTrim = izq.trim();
    const derTrim = der.trim();
    const izqEsMayus = izqTrim === izqTrim.toUpperCase() && /[A-ZÁÉÍÓÚÜÑ]/.test(izqTrim);
    const derEsMayus = derTrim === derTrim.toUpperCase() && /[A-ZÁÉÍÓÚÜÑ]/.test(derTrim);

    if (derEsMayus && !izqEsMayus) {
      apellido = derTrim;
      nombre = izqTrim;
    } else {
      apellido = izqTrim;
      nombre = derTrim;
    }
  } else {
    const tokens = texto.split(/\s+/).filter(Boolean);
    if (tokens.length === 1) {
      apellido = tokens[0];
    } else {
      const esMayusToken = (t) => t === t.toUpperCase() && /[A-ZÁÉÍÓÚÜÑ]/.test(t);
      const mayusTokens = tokens.filter(esMayusToken);

      if (mayusTokens.length > 0 && mayusTokens.length < tokens.length) {
        const apArr = [];
        const nomArr = [];
        tokens.forEach((t, idx) => {
          if (esMayusToken(t) || (apArr.length > 0 && PARTICULAS_APELLIDO.has(t.toLowerCase()) && idx < tokens.length - 1)) {
            apArr.push(t);
          } else {
            nomArr.push(t);
          }
        });
        apellido = apArr.join(' ');
        nombre = nomArr.join(' ');
      } else {
        if (tokens.length >= 3 && PARTICULAS_APELLIDO.has(tokens[tokens.length - 2].toLowerCase())) {
          apellido = tokens.slice(-2).join(' ');
          nombre = tokens.slice(0, -2).join(' ');
        } else {
          apellido = tokens[tokens.length - 1];
          nombre = tokens.slice(0, -1).join(' ');
        }
      }
    }
  }

  const apellidoFmt = apellido
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => (PARTICULAS_APELLIDO.has(p.toLowerCase()) ? p.toLowerCase() : p.toUpperCase()))
    .join(' ');

  const nombreFmt = nombre
    .split(/\s+/)
    .filter(Boolean)
    .map(capitalizarPalabra)
    .join(' ');

  const cuerpo = nombreFmt ? `${apellidoFmt}, ${nombreFmt}` : apellidoFmt;
  return `PROF. ${cuerpo}${sufijo}`;
};

const formatearListaDocentes = (lista) =>
  lista
    .map((d) => formatearNombreDocente(d))
    .filter(Boolean)
    .join(' / ');

const generarIdMateriaAutomatico = ({ plan, bloque, nombre, catedra = '', codigo = '' }) => {
  const toSlug = (val, maxLen) =>
    String(val || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, maxLen);

  const slugNombre = toSlug(nombre || 'materia', 24);
  const slugCatedra = toSlug(catedra, 18);
  const slugCodigo = toSlug(codigo, 10);
  const uuidParte =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  return [
    plan || 'gen',
    bloque || 'mat',
    slugCodigo || null,
    slugNombre || 'item',
    slugCatedra || null,
    uuidParte
  ]
    .filter(Boolean)
    .join('-');
};

const esSeminarioPst = (sem) => {
  if (typeof sem?.es_pst === 'boolean') return sem.es_pst;
  if (typeof sem?.esPst === 'boolean') return sem.esPst;
  const n = (sem?.nombre || '').toLowerCase();
  return (
    n.startsWith('pst:') ||
    n.startsWith('pst ') ||
    n.includes('prácticas socioeducativas territorializadas') ||
    n.includes('practicas socioeducativas territorializadas')
  );
};

const formatearOracionNormal = (texto = '') => {
  const limpio = String(texto || '').replace(/\s+/g, ' ').trim();
  if (!limpio) return '';
  const esTodoMayus = limpio === limpio.toUpperCase() && /[A-ZÁÉÍÓÚÜÑ]/.test(limpio);
  if (!esTodoMayus) {
    return limpio.charAt(0).toUpperCase() + limpio.slice(1);
  }
  const minusculas = limpio.toLowerCase();
  const siglasPreservadas = new Map([
    ['pst', 'PST'],
    ['uba', 'UBA'],
    ['ffyl', 'FFyL'],
    ['cidac', 'CIDAC'],
    ['filo', 'Filo'],
    ['esi', 'ESI'],
    ['cbc', 'CBC'],
    ['cfg', 'CFG'],
    ['cfo', 'CFO'],
    ['cfe', 'CFE'],
    ['i', 'I'],
    ['ii', 'II'],
    ['iii', 'III'],
    ['iv', 'IV']
  ]);
  const tokens = minusculas.split(' ').map((tok, idx) => {
    const matchParen = tok.match(/^([\(\[¿¡"']*)([a-záéíóúüñ]+)([\)\].,:;!?…"'’]*)$/);
    if (!matchParen) return tok;
    const [, pre, palabra, suf] = matchParen;
    if (siglasPreservadas.has(palabra)) {
      return `${pre}${siglasPreservadas.get(palabra)}${suf}`;
    }
    if (idx === 0) {
      return `${pre}${palabra.charAt(0).toUpperCase()}${palabra.slice(1)}${suf}`;
    }
    return tok;
  });
  return tokens.join(' ');
};

const limpiarTituloSeminarioCFO = (rawNombre) => {
  if (!rawNombre) return '';
  let limpio = rawNombre.trim();
  limpio = limpio.replace(/\s*\([^)]*\)\s*$/, '').trim();
  limpio = limpio.replace(/^(pst\s*:\s*|pst\s+)/i, '').trim();
  limpio = limpio.replace(/\bseminarios?\b/gi, ' ');
  limpio = limpio.replace(/\s{2,}/g, ' ').replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '').trim();
  return formatearOracionNormal(limpio);
};

const esSlotPstCFO = (nombreMateria = '') => {
  const n = nombreMateria.toLowerCase();
  return (
    n.includes('prácticas socioeducativas territorializadas') ||
    n.includes('practicas socioeducativas territorializadas') ||
    n.includes('pst')
  );
};

const esSlotSeminarioOrientacionCFO = (nombreMateria = '') => {
  const n = nombreMateria.toLowerCase();
  if (esSlotPstCFO(n)) return false;
  return (
    n.includes('seminario') ||
    n.includes('orientación') ||
    n.includes('orientacion')
  );
};

const getEtiquetaOrientacion = (tipo) => {
  const t = (tipo || '').toLowerCase();
  if (t === 'ambas') return 'SOCIOCULTURAL Y ARQUEOLOGÍA';
  if (t === 'arqueologia') return 'ARQUEOLOGÍA';
  return 'SOCIOCULTURAL';
};

const getClaseEtiquetaOrientacion = (tipo) => {
  const t = (tipo || '').toLowerCase();
  if (t === 'ambas') return 'bg-purple-100 text-purple-900 border border-purple-200';
  if (t === 'arqueologia') return 'bg-amber-100 text-amber-900 border border-amber-200';
  return 'bg-sky-100 text-sky-900 border border-sky-200';
};

const FACULTADES_UBA = [
  'Facultad de Filosofía y Letras (FFyL)',
  'Facultad de Ciencias Sociales (FSOC)',
  'Facultad de Ciencias Exactas y Naturales (FCEN)',
  'Facultad de Psicología',
  'Facultad de Ciencias Económicas (FCE)',
  'Facultad de Derecho',
  'Facultad de Medicina',
  'Facultad de Arquitectura, Diseño y Urbanismo (FADU)',
  'Facultad de Ingeniería (FIUBA)',
  'Facultad de Agronomía (FAUBA)',
  'Facultad de Ciencias Veterinarias (FCV)',
  'Facultad de Farmacia y Bioquímica (FFyB)',
  'Facultad de Odontología',
  'Ciclo Básico Común (CBC) / UBA XXI'
];

const AREAS_TEMATICAS_SOCIOCULTURAL = {
  'Antropología histórica y memoria': [
    'Conquistas, resistencias y memorias indígenas',
    'Pueblos indígenas y estados',
    'Antropologías latinoamericanas',
    'América en contexto'
  ],
  'Procesos socioeconómicos: producción, reproducción y transformación social': [
    'Capitalismo actual, trabajo y trabajadores',
    'Configuraciones socio-ambientales y territoriales en el espacio urbano y rural',
    'Relaciones de género y organización social de los cuidados'
  ],
  'Procesos políticos, instituciones y prácticas': [
    'Antropología del estado y las políticas públicas',
    'Sujetos sociales y políticos en perspectiva Antropológica',
    'Abordajes antropológicos de la salud y las Biociencias',
    'Antropología y Educación'
  ],
  'Procesos culturales, ideología y poder': [
    'Dinámicas contemporáneas del campo de la cultura',
    'Discurso, imagen y alteridad',
    'Religiones, mitos y rituales en la modernidad'
  ]
};

const OPCIONES_MATERIA_METODOLOGICA_EJERCICIO = [
  'Enfoque Cuantitativo de Investigación en Antrop. Sociocultural',
  'Ejercicio Profesional de la Antropología'
];

const OPCIONES_PSICOLOGIA_1985 = [
  'Psicología General',
  'Psicología Evolutiva'
];

const OPCIONES_TEORIA_SOCIOLOGICA_1985 = [
  'Teoría Sociológica',
  'Sociología de la Educación'
];

const AVATARES_ANTROPOLOGIA = [
  { id: 'anonimo', nombre: 'Estudiante Puaner', rol: 'Espíritu libre de Puan', emoji: '☕', img: '/avatares/anonimo.jpg' },
  { id: 'boas', nombre: 'Franz Boas', rol: 'Padre del Particularismo Histórico', emoji: '📚', img: '/avatares/franz-boas.jpg' },
  { id: 'malinowski', nombre: 'Bronisław Malinowski', rol: 'Trabajo de Campo / Funcionalismo', emoji: '⛺', img: '/avatares/bronislaw-malinowski.jpg' },
  { id: 'mauss', nombre: 'Marcel Mauss', rol: 'Teoría del Don y Sociología', emoji: '🎁', img: '/avatares/marcel-mauss.jpg' },
  { id: 'levis', nombre: 'Claude Lévi-Strauss', rol: 'Estructuralismo Antropológico', emoji: '🧩', img: '/avatares/claude-levi-strauss.jpg' },
  { id: 'mead', nombre: 'Margaret Mead', rol: 'Cultura, Género e Infancia', emoji: '🌴', img: '/avatares/margaret-mead.jpg' },
  { id: 'benedict', nombre: 'Ruth Benedict', rol: 'Cultura y Personalidad', emoji: '🎭', img: '/avatares/ruth-benedict.jpg' },
  { id: 'geertz', nombre: 'Clifford Geertz', rol: 'Antropología Simbólica e Interpretativa', emoji: '✍️', img: '/avatares/clifford-geertz.jpg' },
  { id: 'sahlins', nombre: 'Marshall Sahlins', rol: 'Antropología Económica y Simbólica', emoji: '🏝️', img: '/avatares/marshall-sahlins.jpg' },
  { id: 'douglas', nombre: 'Mary Douglas', rol: 'Riesgo, Pureza y Símbolos', emoji: '⚖️', img: '/avatares/mary-douglas.jpg' },
  { id: 'turner', nombre: 'Victor Turner', rol: 'Ritual y Liminidad', emoji: '🌿', img: '/avatares/victor-turner.jpg' },
  { id: 'gluckman', nombre: 'Max Gluckman', rol: 'Escuela de Mánchester y Conflictos', emoji: '⚖️', img: '/avatares/max-gluckman.jpg' },
  { id: 'leach', nombre: 'Edmund Leach', rol: 'Estructuralismo Británico', emoji: '🌐', img: '/avatares/edmund-leach.jpg' },
  { id: 'graeber', nombre: 'David Graeber', rol: 'Antropología Económica y Anarquista', emoji: '✊', img: '/avatares/david-graeber.jpg' },
  { id: 'segato', nombre: 'Rita Segato', rol: 'Antropología Feminista y Violencia', emoji: '🔥', img: '/avatares/rita-segato.jpg' },
  { id: 'foucault', nombre: 'Michel Foucault', rol: 'Poder, Saber y Biopolítica', emoji: '🔍', img: '/avatares/michael-foucault.jpg' },
  { id: 'viveiros', nombre: 'Eduardo Viveiros de Castro', rol: 'Antropología Ontológica y Perspectivismo', emoji: '🐆', img: '/avatares/eduardo-viveiros-de-castro.jpg' }
];

const OPCIONES_ELECTIVAS_ARQUEOLOGIA = [
  'Ejercicio profesional de la arqueología',
  'Arqueología de Tiempos Modernos',
  'Materiales Biológicos en Arqueología',
  'Estudios Interdisciplinarios en Arqueología'
];

const ELECTIVAS_CFG_PROFESORADO_2023 = {
  'Orientación Sociocultural': [
    'Sociedades, Culturas Y Estados en América Prehispánica Y Colonial',
    'Antropología Lingüística',
    'Procesos Culturales, Folklore Y Prácticas Subalternas',
    'Teoría Social',
    'Teorías de la Subjetividad',
    'Pueblos Indígenas Americanos'
  ],
  'Orientación en Arqueología': [
    'Arqueología Americana Y Argentina I',
    'Arqueología Americana Y Argentina II',
    'Arqueología Argentina',
    'Arqueología de África, Eurasia Y Oceanía',
    'Metodología Y Técnicas de la Investigación Arqueológica',
    'Geología Para Arqueólogos',
    'Materiales Arqueológicos Y Sus Tecnologías'
  ]
};

const CFG_PROFESORADO_2023_MATERIAS = [
  { id: 'prof-2023-cfg-ob-1', name: 'América en contexto', etapa: 'CFG · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfg-ob-2', name: 'Metodología de la investigación antropológica en educación', etapa: 'CFG · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfg-ob-3', name: 'Antropología y Conocimiento', etapa: 'CFG · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfg-ob-4', name: 'Antropología y Educación', etapa: 'CFG · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfg-el-1', name: 'Materia Electiva 1', etapa: 'CFG · Electiva', regimen: 'promocion', esElectivaProfesoradoCFG: true },
  { id: 'prof-2023-cfg-el-2', name: 'Materia Electiva 2', etapa: 'CFG · Electiva', regimen: 'promocion', esElectivaProfesoradoCFG: true },
  { id: 'prof-2023-cfg-el-3', name: 'Materia Electiva 3', etapa: 'CFG · Electiva', regimen: 'promocion', esElectivaProfesoradoCFG: true },
  { id: 'prof-2023-cfg-el-4', name: 'Materia Electiva 4', etapa: 'CFG · Electiva', regimen: 'promocion', esElectivaProfesoradoCFG: true },
  { id: 'prof-2023-cfg-el-5', name: 'Materia Electiva 5', etapa: 'CFG · Electiva', regimen: 'promocion', esElectivaProfesoradoCFG: true },
  { id: 'prof-2023-cfg-pst-1', name: 'Seminario de Prácticas Socioeducativas Territorializadas (PST)', etapa: 'CFG · Seminario PST', regimen: 'promocion' }
];

const OPCIONES_ELECTIVAS_CS_EDUCACION_CFE = [
  'Historia Social General de la Educación',
  'Política Educacional',
  'Historia de la Educación Argentina',
  'Sociología de la Educación'
];

const CFE_PROFESORADO_2023_MATERIAS = [
  { id: 'cfe-1', name: 'Seminario de Educación Sexual Integral (ESI)', etapa: 'CFE · Seminario', regimen: 'promocion', horasCatalogo: 64 },
  { id: 'cfe-2', name: 'Didáctica General', etapa: 'CFE · Obligatoria', regimen: 'promocion', horasCatalogo: 192 },
  { id: 'cfe-3', name: 'Didáctica Especial y Prácticas de la Enseñanza', etapa: 'CFE · Obligatoria', regimen: 'promocion', horasCatalogo: 192 },
  { id: 'cfe-4', name: 'Experiencias Socioeducativas Situadas', etapa: 'CFE · Obligatoria', regimen: 'promocion', horasCatalogo: 96 },
  { id: 'cfe-ed-1', name: 'Materia Cs. de la Educación (1)', etapa: 'CFE · Electiva Cs. de la Educación', regimen: 'promocion', horasCatalogo: 96, esElectivaCsEducacionCFE: true },
  { id: 'cfe-ed-2', name: 'Materia Cs. de la Educación (2)', etapa: 'CFE · Electiva Cs. de la Educación', regimen: 'promocion', horasCatalogo: 96, esElectivaCsEducacionCFE: true }
];

const redondearUBAXXI = (promedio) => {
  if (promedio >= 3.01 && promedio <= 3.99) {
    return 3;
  }
  const decimales = Number((promedio - Math.floor(promedio)).toFixed(4));
  if (decimales >= 0.5) {
    return Math.ceil(promedio);
  }
  return Math.floor(promedio);
};

const redondearFFyL = (promedio) => {
  const decimales = Number((promedio - Math.floor(promedio)).toFixed(4));
  if (decimales >= 0.5) {
    return Math.ceil(promedio);
  }
  return Math.floor(promedio);
};

const esMateriaTesis = (m) => {
  const nameLower = (m?.name || '').toLowerCase();
  const idLower = (m?.id || '').toLowerCase();
  return nameLower.includes('tesis de licenciatura') || idLower.includes('tesis');
};

const STORY_BACKGROUNDS = [
  {
    id: 'andes-campo',
    label: 'Andes y Campo',
    src: '/fondos/andes-campo.jpg',
    fallbackGrad: ['#162032', '#6e3522', '#b86b28'],
    accent: '#fbbf24',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(15, 23, 42, 0.56)',
    borderCol: 'rgba(255, 255, 255, 0.22)',
    overlayGrad: ['rgba(10, 15, 28, 0.52)', 'rgba(15, 23, 42, 0.42)', 'rgba(10, 15, 28, 0.68)']
  },
  {
    id: 'biblioteca',
    label: 'Biblioteca y Gabinete',
    src: '/fondos/biblioteca.jpg',
    fallbackGrad: ['#1d1410', '#4a2c1d', '#7c4d2b'],
    accent: '#fbbf24',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#e7e5e4',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(24, 16, 12, 0.58)',
    borderCol: 'rgba(251, 191, 36, 0.25)',
    overlayGrad: ['rgba(20, 14, 10, 0.54)', 'rgba(24, 16, 12, 0.45)', 'rgba(20, 14, 10, 0.70)']
  },
  {
    id: 'arqueologia',
    label: 'Excavación Arqueológica',
    src: '/fondos/arqueologia.jpg',
    fallbackGrad: ['#23130e', '#6b2e19', '#a9572d'],
    accent: '#fcd34d',
    subtitle: '#ffedd5',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fef08a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(28, 18, 12, 0.56)',
    borderCol: 'rgba(253, 211, 77, 0.25)',
    overlayGrad: ['rgba(18, 14, 10, 0.52)', 'rgba(24, 18, 12, 0.44)', 'rgba(18, 14, 10, 0.68)']
  },
  {
    id: 'ritual-andino',
    label: 'Ritual y Ofrenda',
    src: '/fondos/ritual-andino.jpg',
    fallbackGrad: ['#1e1b4b', '#581c87', '#7c2d12'],
    accent: '#fbbf24',
    subtitle: '#fde68a',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(15, 23, 42, 0.58)',
    borderCol: 'rgba(251, 191, 36, 0.25)',
    overlayGrad: ['rgba(12, 16, 29, 0.54)', 'rgba(15, 23, 42, 0.44)', 'rgba(12, 16, 29, 0.70)']
  },
  {
    id: 'pangolin',
    label: 'Pangolín · Mary Douglas',
    src: '/fondos/pangolin.jpg',
    fallbackGrad: ['#0f211b', '#1c4738', '#2f634b'],
    accent: '#86efac',
    subtitle: '#dcfce7',
    textMain: '#ffffff',
    textMuted: '#d1fae5',
    quoteColor: '#bbf7d0',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(8, 28, 22, 0.58)',
    borderCol: 'rgba(134, 239, 172, 0.25)',
    overlayGrad: ['rgba(8, 26, 20, 0.54)', 'rgba(10, 32, 25, 0.44)', 'rgba(8, 26, 20, 0.70)']
  },
  {
    id: 'artico-boas',
    label: 'Ártico · Franz Boas',
    src: '/fondos/artico-boas.jpg',
    fallbackGrad: ['#1e293b', '#334155', '#475569'],
    accent: '#7dd3fc',
    subtitle: '#e0f2fe',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#bae6fd',
    ringTrack: 'rgba(255, 255, 255, 0.22)',
    cardBg: 'rgba(15, 23, 42, 0.62)',
    borderCol: 'rgba(125, 211, 252, 0.30)',
    overlayGrad: ['rgba(15, 23, 42, 0.58)', 'rgba(15, 23, 42, 0.48)', 'rgba(15, 23, 42, 0.72)']
  },
  {
    id: 'jaguar-amazonia',
    label: 'Jaguar · Perspectivismo',
    src: '/fondos/jaguar-amazonia.jpg',
    fallbackGrad: ['#0b2024', '#18474e', '#2b6e70'],
    accent: '#6ee7b7',
    subtitle: '#d1fae5',
    textMain: '#ffffff',
    textMuted: '#d1fae5',
    quoteColor: '#a7f3d0',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(8, 24, 24, 0.58)',
    borderCol: 'rgba(110, 231, 183, 0.25)',
    overlayGrad: ['rgba(8, 22, 22, 0.52)', 'rgba(10, 28, 28, 0.42)', 'rgba(8, 22, 22, 0.68)']
  },
  {
    id: 'trobriand-kula',
    label: 'Trobriand · Malinowski',
    src: '/fondos/trobriand-kula.jpg',
    fallbackGrad: ['#122938', '#235675', '#9e5d38'],
    accent: '#fde68a',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#f1f5f9',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.20)',
    cardBg: 'rgba(15, 23, 42, 0.60)',
    borderCol: 'rgba(253, 230, 138, 0.28)',
    overlayGrad: ['rgba(15, 23, 42, 0.55)', 'rgba(15, 23, 42, 0.45)', 'rgba(15, 23, 42, 0.70)']
  },
  {
    id: 'childe-neolitico',
    label: 'Neolítico · Gordon Childe',
    src: '/fondos/childe-neolitico.jpg',
    fallbackGrad: ['#16221c', '#4a3d24', '#8f6332'],
    accent: '#fde68a',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(15, 23, 42, 0.58)',
    borderCol: 'rgba(253, 230, 138, 0.25)',
    overlayGrad: ['rgba(12, 18, 16, 0.54)', 'rgba(18, 24, 20, 0.44)', 'rgba(12, 18, 16, 0.70)']
  },
  {
    id: 'tello-chavin',
    label: 'Chavín · Julio C. Tello',
    src: '/fondos/tello-chavin.jpg',
    fallbackGrad: ['#1a211c', '#543b24', '#9c6230'],
    accent: '#fcd34d',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(20, 18, 14, 0.58)',
    borderCol: 'rgba(252, 211, 77, 0.25)',
    overlayGrad: ['rgba(14, 16, 14, 0.54)', 'rgba(20, 22, 18, 0.44)', 'rgba(14, 16, 14, 0.70)']
  },
  {
    id: 'murra-vertical',
    label: 'Control Vertical · Murra',
    src: '/fondos/murra-vertical.jpg',
    fallbackGrad: ['#161e2e', '#634224', '#a86932'],
    accent: '#fbbf24',
    subtitle: '#fef3c7',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fde68a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(15, 23, 42, 0.56)',
    borderCol: 'rgba(251, 191, 36, 0.25)',
    overlayGrad: ['rgba(12, 16, 26, 0.52)', 'rgba(16, 22, 32, 0.44)', 'rgba(12, 16, 26, 0.68)']
  },
  {
    id: 'catalhoyuk-hodder',
    label: 'Çatalhöyük · Ian Hodder',
    src: '/fondos/catalhoyuk-hodder.jpg',
    fallbackGrad: ['#211610', '#693b21', '#a66335'],
    accent: '#fcd34d',
    subtitle: '#ffedd5',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#fef08a',
    ringTrack: 'rgba(255, 255, 255, 0.18)',
    cardBg: 'rgba(24, 16, 12, 0.58)',
    borderCol: 'rgba(252, 211, 77, 0.25)',
    overlayGrad: ['rgba(18, 14, 10, 0.54)', 'rgba(24, 18, 14, 0.44)', 'rgba(18, 14, 10, 0.70)']
  },
  {
    id: 'binford-procesual',
    label: 'Procesualismo · Binford',
    src: '/fondos/binford-procesual.jpg',
    fallbackGrad: ['#17202a', '#493c2e', '#8c6239'],
    accent: '#7dd3fc',
    subtitle: '#e0f2fe',
    textMain: '#ffffff',
    textMuted: '#e2e8f0',
    quoteColor: '#bae6fd',
    ringTrack: 'rgba(255, 255, 255, 0.20)',
    cardBg: 'rgba(15, 23, 42, 0.58)',
    borderCol: 'rgba(125, 211, 252, 0.25)',
    overlayGrad: ['rgba(12, 18, 26, 0.54)', 'rgba(16, 22, 30, 0.44)', 'rgba(12, 18, 26, 0.70)']
  }
];

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('antropologia_session');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return null;
  });

  const [isRegistering, setIsRegistering] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [adminUsuarioInput, setAdminUsuarioInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [vistaAdmin, setVistaAdmin] = useState('materias');
  const [formNombre, setFormNombre] = useState('');
  const [formApellido, setFormApellido] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [loadingCloud, setLoadingCloud] = useState(false);

  const [materiasCatalogo, setMateriasCatalogo] = useState([]);
  const [loadingMaterias, setLoadingMaterias] = useState(false);
  const [guardandoMateria, setGuardandoMateria] = useState(false);
  const [editandoMateriaId, setEditandoMateriaId] = useState(null);
  const [matFormCodigo, setMatFormCodigo] = useState('');
  const [matFormPlan, setMatFormPlan] = useState('2023');
  const [matFormOrientacion, setMatFormOrientacion] = useState('comun');
  const [matFormBloque, setMatFormBloque] = useState('cfg');
  const [matFormNombre, setMatFormNombre] = useState('');
  const [matFormCatedra, setMatFormCatedra] = useState('');
  const [matFormEtapaInterna, setMatFormEtapaInterna] = useState('');
  const [matFormAreaTematica, setMatFormAreaTematica] = useState('');
  const [matFormDuracion, setMatFormDuracion] = useState('cuatrimestral');
  const [matFormHoras, setMatFormHoras] = useState('96');
  const [matFormRegimen, setMatFormRegimen] = useState('promocion');
  const [matFormObligatoria, setMatFormObligatoria] = useState(true);
  const [matFormActiva, setMatFormActiva] = useState(true);
  const [filtroAdminPlan, setFiltroAdminPlan] = useState('todos');
  const [filtroAdminBloque, setFiltroAdminBloque] = useState('todos');
  const [busquedaAdminMateria, setBusquedaAdminMateria] = useState('');

  const [selectedPlan, setSelectedPlan] = useState('2023');
  const [selectedOrientation, setSelectedOrientation] = useState('sociocultural');
  const [cfoSubOrientation1985, setCfoSubOrientation1985] = useState('sociocultural');
  const [includeProfesorado, setIncludeProfesorado] = useState(false);
  const [activeBlock, setActiveBlock] = useState('cbc');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [vistaEspiritu, setVistaEspiritu] = useState(false);

  const [activeDetailMateria, setActiveDetailMateria] = useState(null);

  const [showShareModal, setShowShareModal] = useState(false);
  const [shareBgId, setShareBgId] = useState('andes-campo');
  const [quoteIndex, setQuoteIndex] = useState(0);
  const canvasRef = useRef(null);

  const [showDonateModal, setShowDonateModal] = useState(false);
  const [copiedAlias, setCopiedAlias] = useState(false);

  const [seminariosOferta, setSeminariosOferta] = useState([]);
  const [showSeminarioModal, setShowSeminarioModal] = useState(false);
  const [editandoSemId, setEditandoSemId] = useState(null);
  const [nuevoSemNombre, setNuevoSemNombre] = useState('');
  const [nuevoSemCodigo, setNuevoSemCodigo] = useState('');
  const [nuevoSemDocente1, setNuevoSemDocente1] = useState('');
  const [nuevoSemDocente2, setNuevoSemDocente2] = useState('');
  const [nuevoSemDocente3, setNuevoSemDocente3] = useState('');
  const [nuevoSemTipo, setNuevoSemTipo] = useState('sociocultural');
  const [nuevoSemAnio, setNuevoSemAnio] = useState('2026');
  const [nuevoSemCuatrimestre, setNuevoSemCuatrimestre] = useState('2° Cuatrimestre');
  const [nuevoSemEsPst, setNuevoSemEsPst] = useState(false);
  const [filtroSemAnio, setFiltroSemAnio] = useState('todos');
  const [filtroSemAnioInput, setFiltroSemAnioInput] = useState('');
  const [filtroSemCuatrimestre, setFiltroSemCuatrimestre] = useState('todos');
  const [busquedaSemAdmin, setBusquedaSemAdmin] = useState('');

  const [estudiantesAdmin, setEstudiantesAdmin] = useState([]);
  const [loadingEstudiantesAdmin, setLoadingEstudiantesAdmin] = useState(false);
  const [busquedaEstudianteAdmin, setBusquedaEstudianteAdmin] = useState('');
  const [estudianteDetalleAdmin, setEstudianteDetalleAdmin] = useState(null);
  
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarActual, setAvatarActual] = useState(() => {
    const savedAvatar = localStorage.getItem('antropologia_avatar');
    if (savedAvatar) {
      try {
        const parsed = JSON.parse(savedAvatar);
        return AVATARES_ANTROPOLOGIA.find(a => a.id === parsed.id) || parsed;
      } catch (e) { }
    }
    return AVATARES_ANTROPOLOGIA[4];
  });

  const [toastMessage, setToastMessage] = useState(null);
  const [studentData, setStudentData] = useState(() => {
    const savedData = localStorage.getItem('antropologia_guest_data');
    if (savedData) {
      try { return JSON.parse(savedData); } catch (e) { }
    }
    return { '2023': {}, '1985': {} };
  });

  const cargarMateriasDesdeSupabase = async () => {
    setLoadingMaterias(true);
    try {
      const { data, error } = await supabase
        .from('materias')
        .select('*')
        .order('nombre', { ascending: true });

      if (error) {
        console.error("Error consultando materias:", error);
        return;
      }

      if (Array.isArray(data)) {
        setMateriasCatalogo(data);
      }
    } catch (err) {
      console.error("Error al cargar materias:", err);
    } finally {
      setLoadingMaterias(false);
    }
  };

  const limpiarFormularioMateriaAdmin = () => {
    setEditandoMateriaId(null);
    setMatFormCodigo('');
    setMatFormPlan('2023');
    setMatFormOrientacion('comun');
    setMatFormBloque('cfg');
    setMatFormNombre('');
    setMatFormCatedra('');
    setMatFormEtapaInterna('');
    setMatFormAreaTematica('');
    setMatFormDuracion('cuatrimestral');
    setMatFormHoras('96');
    setMatFormRegimen('promocion');
    setMatFormObligatoria(true);
    setMatFormActiva(true);
  };

  const handleIniciarEdicionMateriaAdmin = (mat) => {
    const meta = mat?.metadata && typeof mat.metadata === 'object' ? mat.metadata : {};
    const codigoResuelto =
      mat.codigo ||
      ((mat.plan || '2023') === '2023' ? buscarCodigoPorNombreYCatedra(mat.nombre, meta.catedra || mat.etapa || '') : '') ||
      '';
    const catedraResuelta = normalizarEtiquetaCatedra(
      meta.catedra ||
      mat.etapa ||
      buscarCatedraPorCodigoONombre(codigoResuelto, mat.nombre) ||
      ''
    );

    setEditandoMateriaId(mat.id);
    setMatFormCodigo(codigoResuelto);
    setMatFormPlan(mat.plan || '2023');
    setMatFormOrientacion(mat.orientacion || 'comun');
    setMatFormBloque(mat.bloque === 'electivas' ? 'cfg' : (mat.bloque || 'cfg'));
    setMatFormNombre(esEtiquetaElectivaGenerica(mat.nombre) ? '' : (mat.nombre || ''));
    setMatFormCatedra(catedraResuelta);
    setMatFormEtapaInterna(meta.etapa || '');
    setMatFormAreaTematica(meta.areaTematica || meta.area_tematica || '');
    setMatFormDuracion(mat.duracion || 'cuatrimestral');
    setMatFormHoras(mat.horas !== null && mat.horas !== undefined ? String(mat.horas) : '');
    setMatFormRegimen(mat.regimen_default || 'promocion');
    setMatFormObligatoria(mat.es_obligatoria !== false);
    setMatFormActiva(mat.activa !== false);
  };

  const handleGuardarMateriaAdmin = async (e) => {
    e.preventDefault();
    if (session?.tipo !== 'admin' || !session?.usuario || !session?.password) {
      alert("Sesión de administrador no válida.");
      return;
    }

    const nombreLimpio = matFormNombre.trim();
    if (!nombreLimpio || !matFormPlan || !matFormBloque) {
      alert("Completá nombre, plan y bloque de la materia.");
      return;
    }

    const codigoResuelto =
      matFormCodigo.trim() ||
      (matFormPlan.trim() === '2023' ? buscarCodigoPorNombreYCatedra(nombreLimpio, matFormCatedra.trim()) : '');
    const catedraRaw =
      matFormCatedra.trim() ||
      buscarCatedraPorCodigoONombre(codigoResuelto, nombreLimpio);
    const listaCatedras = parsearListaCatedras(catedraRaw);
    const catedraLimpia = listaCatedras.join(' / ');

    const idAUsar = editandoMateriaId || generarIdMateriaAutomatico({
      plan: matFormPlan.trim(),
      bloque: matFormBloque.trim(),
      nombre: nombreLimpio,
      catedra: catedraLimpia,
      codigo: codigoResuelto
    });

    setGuardandoMateria(true);
    try {
      const horasNum = matFormHoras.trim() === '' ? null : Number(matFormHoras);

      const { data: rpcData, error } = await supabase.rpc('admin_guardar_materia', {
        p_usuario: session.usuario,
        p_password: session.password,
        p_id: idAUsar,
        p_codigo: codigoResuelto || null,
        p_plan: matFormPlan.trim(),
        p_orientacion: matFormOrientacion.trim() || 'comun',
        p_bloque: matFormBloque.trim(),
        p_nombre: nombreLimpio,
        p_etapa: catedraLimpia || matFormEtapaInterna.trim() || null,
        p_duracion: matFormDuracion || 'cuatrimestral',
        p_horas: horasNum !== null && !Number.isNaN(horasNum) ? horasNum : null,
        p_regimen_default: matFormRegimen || 'promocion',
        p_es_obligatoria: Boolean(matFormObligatoria),
        p_activa: Boolean(matFormActiva),
        p_metadata: {
          catedra: catedraLimpia,
          catedras: listaCatedras,
          etapa: matFormEtapaInterna.trim(),
          areaTematica: matFormAreaTematica.trim(),
          area_tematica: matFormAreaTematica.trim()
        }
      });

      if (error) {
        console.error("Error guardando materia:", error);
        alert(`No se pudo guardar la materia: ${error.message}`);
        return;
      }

      const rpcRechazado =
        rpcData === false ||
        (rpcData && typeof rpcData === 'object' && (rpcData.ok === false || rpcData.success === false || rpcData.error));
      if (rpcRechazado) {
        const motivo =
          (rpcData && typeof rpcData === 'object' && (rpcData.message || rpcData.error)) ||
          "Operación rechazada por la función del servidor (verificá credenciales o permisos).";
        console.error("RPC admin_guardar_materia rechazó la operación:", rpcData);
        alert(`No se pudo guardar la materia: ${motivo}`);
        return;
      }

      await cargarMateriasDesdeSupabase();
      const eraEdicion = Boolean(editandoMateriaId);
      limpiarFormularioMateriaAdmin();
      setToastMessage(eraEdicion ? "¡Materia actualizada en la base de datos!" : "¡Materia agregada a la base de datos!");
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error("Error al guardar materia:", err);
      alert("Ocurrió un error al guardar la materia.");
    } finally {
      setGuardandoMateria(false);
    }
  };

  const handleEliminarMateriaAdmin = async (mat) => {
    if (session?.tipo !== 'admin' || !session?.usuario || !session?.password) {
      alert("Sesión de administrador no válida.");
      return;
    }

    const confirmar = window.confirm(`¿Eliminar "${mat.nombre}" de la base de datos?`);
    if (!confirmar) return;

    setGuardandoMateria(true);
    try {
      const { error } = await supabase.rpc('admin_eliminar_materia', {
        p_usuario: session.usuario,
        p_password: session.password,
        p_id: mat.id
      });

      if (error) {
        console.error("Error eliminando materia:", error);
        alert(`No se pudo eliminar la materia: ${error.message}`);
        return;
      }

      if (editandoMateriaId === mat.id) {
        limpiarFormularioMateriaAdmin();
      }
      setMateriasCatalogo((prev) => prev.filter((item) => item.id !== mat.id));
      setToastMessage("Materia eliminada de la base de datos.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      console.error("Error al eliminar materia:", err);
      alert("Ocurrió un error al eliminar la materia.");
    } finally {
      setGuardandoMateria(false);
    }
  };

  const cargarCatalogoSeminarios = async () => {
    try {
      const { data, error } = await supabase
        .from('seminarios_catalogo')
        .select('*')
        .order('creado_en', { ascending: false });

      if (error) {
        console.error("Error consultando seminarios_catalogo:", error);
        setSeminariosOferta(SEMINARIOS_OFERTA_2C_2026);
        return;
      }

      if (Array.isArray(data) && data.length > 0) {
        setSeminariosOferta(data);
      } else {
        setSeminariosOferta(SEMINARIOS_OFERTA_2C_2026);
      }
    } catch (err) {
      console.error("Error al cargar seminarios_catalogo:", err);
      setSeminariosOferta(SEMINARIOS_OFERTA_2C_2026);
    }
  };

  useEffect(() => {
    if (!session) return;

    cargarMateriasDesdeSupabase();
    cargarCatalogoSeminarios();

    if (session.tipo === 'admin') {
      cargarEstudiantesAdmin();
    } else if (session.tipo === 'registrado') {
      cargarDatosNube(session.email);
    } else if (session.tipo === 'invitado') {
      const savedGuest = localStorage.getItem('antropologia_guest_data');
      if (savedGuest) {
        try { setStudentData(JSON.parse(savedGuest)); } catch (e) { setStudentData({ '2023': {}, '1985': {} }); }
      }
    }
  }, [session]);

  const cargarEstudiantesAdmin = async () => {
    if (session?.tipo !== 'admin' || !session?.usuario || !session?.password) return;
    setLoadingEstudiantesAdmin(true);
    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('admin_listar_estudiantes', {
        p_usuario: session.usuario,
        p_password: session.password
      });

      if (!rpcError && Array.isArray(rpcData)) {
        setEstudiantesAdmin(rpcData);
        return;
      }

      const { data, error } = await supabase
        .from('estudiantes')
        .select('id, email, nombre, apellido, plan_actual, orientacion_actual, avatar, datos_academicos, actualizado_en')
        .order('actualizado_en', { ascending: false });

      if (error) {
        console.error('Error cargando estudiantes en admin:', error);
        setEstudiantesAdmin([]);
        return;
      }
      setEstudiantesAdmin(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error cargando estudiantes en admin:', err);
      setEstudiantesAdmin([]);
    } finally {
      setLoadingEstudiantesAdmin(false);
    }
  };

  const handleEliminarEstudianteAdmin = async (est) => {
    if (session?.tipo !== 'admin' || !session?.usuario || !session?.password) return;
    const confirmar = window.confirm(`¿Eliminar al estudiante "${est.nombre || ''} ${est.apellido || ''}" (${est.email})? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    try {
      const { error: rpcError } = await supabase.rpc('admin_eliminar_estudiante', {
        p_usuario: session.usuario,
        p_password: session.password,
        p_email: est.email
      });

      if (rpcError) {
        const { error: delError } = await supabase.from('estudiantes').delete().eq('email', est.email);
        if (delError) {
          alert(`No se pudo eliminar el estudiante: ${delError.message}`);
          return;
        }
      }

      setEstudiantesAdmin((prev) => prev.filter((item) => item.email !== est.email));
      if (estudianteDetalleAdmin?.email === est.email) setEstudianteDetalleAdmin(null);
      setToastMessage('Estudiante eliminado.');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      alert('Error al eliminar el estudiante.');
    }
  };

  const cargarDatosNube = async (email) => {
    setLoadingCloud(true);
    try {
      const { data, error } = await supabase
        .from('estudiantes')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (error) {
        console.error("Error consultando Supabase:", error);
      }

      if (data) {
        const datosRecibidos = data.datos_academicos || { '2023': {}, '1985': {} };
        setStudentData(datosRecibidos);

        if (data.plan_actual) setSelectedPlan(data.plan_actual);
        if (data.orientacion_actual) setSelectedOrientation(data.orientacion_actual);

        const rawAvatar = data.avatar || datosRecibidos._avatar;
        if (rawAvatar) {
          const avatarId = typeof rawAvatar === 'string' ? rawAvatar : rawAvatar.id;
          const avatarEncontrado = AVATARES_ANTROPOLOGIA.find(a => a.id === avatarId) || (typeof rawAvatar === 'object' ? rawAvatar : AVATARES_ANTROPOLOGIA[4]);
          setAvatarActual(avatarEncontrado);
          localStorage.setItem('antropologia_avatar', JSON.stringify(avatarEncontrado));
        }
      } else {
        setStudentData({ '2023': {}, '1985': {} });
      }
    } catch (err) {
      console.error("Error al conectar con Supabase:", err);
    } finally {
      setLoadingCloud(false);
    }
  };

  const guardarDatosNube = async (
    nuevoData = studentData,
    nuevoAvatar = avatarActual,
    nuevoPlan = selectedPlan,
    nuevaOrientacion = selectedOrientation
  ) => {
    localStorage.setItem('antropologia_guest_data', JSON.stringify(nuevoData));
    if (nuevoAvatar) {
      localStorage.setItem('antropologia_avatar', JSON.stringify(nuevoAvatar));
    }

    if (session && session.tipo === 'registrado') {
      try {
        const payloadAcademico = {
          ...nuevoData,
          _avatar: nuevoAvatar
        };

        const { error } = await supabase.from('estudiantes').update({
          datos_academicos: payloadAcademico,
          plan_actual: nuevoPlan,
          orientacion_actual: nuevaOrientacion,
          avatar: nuevoAvatar,
          actualizado_en: new Date().toISOString()
        }).eq('email', session.email);

        if (error) {
          console.error("Error al actualizar en Supabase:", error);
        }
      } catch (err) {
        console.error("Error al guardar en la nube:", err);
      }
    }
  };

  const handleCambiarAvatar = (avatarObj) => {
    setAvatarActual(avatarObj);
    setShowAvatarModal(false);
    guardarDatosNube(studentData, avatarObj, selectedPlan, selectedOrientation);
    setToastMessage(`¡Avatar actualizado a ${avatarObj.nombre}! 🏛️`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const limpiarFormularioSeminario = () => {
    setEditandoSemId(null);
    setNuevoSemNombre('');
    setNuevoSemCodigo('');
    setNuevoSemDocente1('');
    setNuevoSemDocente2('');
    setNuevoSemDocente3('');
    setNuevoSemTipo('sociocultural');
    setNuevoSemAnio('2026');
    setNuevoSemCuatrimestre('2° Cuatrimestre');
    setNuevoSemEsPst(false);
  };

  const handleIniciarEdicionSeminario = (sem) => {
    setEditandoSemId(sem.id);
    setNuevoSemNombre(sem.nombre || '');
    setNuevoSemCodigo(sem.codigo || '');
    setNuevoSemTipo(sem.tipo || 'sociocultural');
    setNuevoSemAnio(sem.anio || '2026');
    setNuevoSemCuatrimestre(sem.cuatrimestre || '2° Cuatrimestre');
    setNuevoSemEsPst(esSeminarioPst(sem));
    const docentesSeparados = (sem.docente || '').split('/').map((d) => d.trim());
    setNuevoSemDocente1(docentesSeparados[0] || '');
    setNuevoSemDocente2(docentesSeparados[1] || '');
    setNuevoSemDocente3(docentesSeparados[2] || '');
  };

  const handleAgregarSeminarioManualACatalogo = async (e) => {
    e.preventDefault();
    const nombreLimpio = nuevoSemNombre.trim();
    const docentesLista = [nuevoSemDocente1, nuevoSemDocente2, nuevoSemDocente3]
      .map((d) => d.trim())
      .filter(Boolean);
    const docenteLimpio = formatearListaDocentes(docentesLista);
    const codigoLimpio =
      nuevoSemCodigo.trim() ||
      buscarCodigoPorNombreYCatedra(nombreLimpio, docenteLimpio) ||
      (esSeminarioPst({ nombre: nombreLimpio }) ? '17033' : '');

    if (!nombreLimpio || !docenteLimpio || !nuevoSemTipo || !nuevoSemAnio || !nuevoSemCuatrimestre) {
      alert("Completá nombre, tipo, año, cuatrimestre y al menos un docente.");
      return;
    }

    const otrosSeminarios = editandoSemId
      ? seminariosOferta.filter((s) => s.id !== editandoSemId)
      : seminariosOferta;

    const yaExistePorNombre = otrosSeminarios.some(
      (s) =>
        (s.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase() &&
        (s.anio || '').trim() === nuevoSemAnio.trim() &&
        (s.cuatrimestre || '').trim() === nuevoSemCuatrimestre.trim()
    );

    if (yaExistePorNombre) {
      alert("Este seminario ya está agregado en el catálogo.");
      return;
    }

    if (editandoSemId) {
      const datosActualizados = {
        tipo: nuevoSemTipo,
        codigo: codigoLimpio,
        nombre: nombreLimpio.toUpperCase(),
        docente: docenteLimpio,
        anio: nuevoSemAnio,
        cuatrimestre: nuevoSemCuatrimestre,
        es_pst: Boolean(nuevoSemEsPst)
      };

      const { error } = await supabase
        .from('seminarios_catalogo')
        .update(datosActualizados)
        .eq('id', editandoSemId);

      if (error) {
        console.error("Error actualizando en seminarios_catalogo:", error);
        alert(`No se pudo actualizar el seminario en la base de datos: ${error.message}`);
        return;
      }

      setSeminariosOferta((prev) =>
        prev.map((item) => (item.id === editandoSemId ? { ...item, ...datosActualizados, esPst: Boolean(nuevoSemEsPst) } : item))
      );
      limpiarFormularioSeminario();
      setToastMessage("¡Seminario actualizado!");
      setTimeout(() => setToastMessage(null), 3500);
      return;
    }

    const nuevoSem = {
      id: 'sem-manual-' + Date.now(),
      tipo: nuevoSemTipo,
      codigo: codigoLimpio,
      nombre: nombreLimpio.toUpperCase(),
      docente: docenteLimpio,
      anio: nuevoSemAnio,
      cuatrimestre: nuevoSemCuatrimestre,
      es_pst: Boolean(nuevoSemEsPst)
    };

    const { error } = await supabase
      .from('seminarios_catalogo')
      .insert([nuevoSem]);

    if (error) {
      console.error("Error insertando en seminarios_catalogo:", error);
      alert(`No se pudo guardar el seminario en la base de datos: ${error.message}`);
      return;
    }

    setSeminariosOferta((prev) => [{ ...nuevoSem, esPst: Boolean(nuevoSemEsPst) }, ...prev]);
    limpiarFormularioSeminario();
    setToastMessage("¡Seminario agregado al catálogo!");
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleEliminarSeminarioCatalogo = async (sem) => {
    const confirmar = window.confirm(`¿Eliminar "${sem.nombre}" del catálogo?`);
    if (!confirmar) return;

    const { error } = await supabase
      .from('seminarios_catalogo')
      .delete()
      .eq('id', sem.id);

    if (error) {
      console.error("Error eliminando de seminarios_catalogo:", error);
      alert(`No se pudo eliminar el seminario del catálogo: ${error.message}`);
      return;
    }

    if (editandoSemId === sem.id) {
      limpiarFormularioSeminario();
    }
    setSeminariosOferta((prev) => prev.filter((item) => item.id !== sem.id));
    setToastMessage("Seminario eliminado del catálogo.");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAgregarSeminarioACursada = (sem) => {
    const esProf2023Actual = selectedPlan === '2023' && selectedOrientation === 'profesorado';
    const planObjActual = PLANS_DATA[selectedPlan];
    const orientObjActual =
      planObjActual?.orientaciones?.[selectedOrientation] ||
      planObjActual?.orientaciones?.['sociocultural'];
    const cfoList = (orientObjActual?.cfo || []).filter(m => !esMateriaTesis(m));

    const esPstSem = esSeminarioPst(sem);

    const slotsPstEnBloque = esProf2023Actual
      ? CFG_PROFESORADO_2023_MATERIAS.filter((m) => esSlotPstCFO(m.name))
      : cfoList.filter((m) => esSlotPstCFO(m.name));
    const slotsOrientacionCFO = cfoList.filter((m) => esSlotSeminarioOrientacionCFO(m.name));

    const candidatosSlot = esPstSem ? slotsPstEnBloque : slotsOrientacionCFO;
    const planStateActual = studentData[selectedPlan] || {};

    const slotLibre =
      candidatosSlot.find((m) => {
        const stSlot = planStateActual[m.id] || {};
        return !stSlot.customName && (!stSlot.estado || stSlot.estado === 'pendiente');
      }) ||
      candidatosSlot.find((m) => !(planStateActual[m.id]?.customName)) ||
      candidatosSlot[0];

    const tituloLimpio = limpiarTituloSeminarioCFO(sem.nombre);
    const docentesPartes = (sem.docente || '').split('/').map((d) => d.trim());
    const codigoSem =
      String(sem.codigo || '').trim() ||
      buscarCodigoPorNombreYCatedra(sem.nombre, sem.docente) ||
      (esPstSem ? '17033' : (sem.tipo === 'arqueologia' ? '17048' : ''));

    if (slotLibre) {
      setStudentData((prev) => {
        const planState = prev[selectedPlan] || {};
        const matPrev = planState[slotLibre.id] || {};
        const updated = {
          ...prev,
          [selectedPlan]: {
            ...planState,
            [slotLibre.id]: {
              ...matPrev,
              estado: 'cursando',
              customName: tituloLimpio,
              codigoOptativa: codigoSem,
              codigoSeminario: codigoSem,
              docenteResumen: sem.docente || '',
              desdeCatalogoSeminarios: true,
              docente1: docentesPartes[0] || '',
              docente2: docentesPartes[1] || '',
              docente3: docentesPartes[2] || '',
              emailDocente1: matPrev.emailDocente1 || '',
              emailDocente2: matPrev.emailDocente2 || '',
              emailDocente3: matPrev.emailDocente3 || '',
              cuatrimestreCursada: sem.cuatrimestre || '2° Cuatrimestre',
              anioCursada: sem.anio || '2026'
            }
          }
        };
        guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
        return updated;
      });
      setShowSeminarioModal(false);
      setOnlyFavorites(false);
      setActiveBlock(esProf2023Actual && esPstSem ? 'cfg' : 'cfo');
      setToastMessage(`¡Seminario asignado a ${esProf2023Actual && esPstSem ? 'CFG' : 'CFO'} (${slotLibre.name})!`);
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }

    const customId = 'electiva-sem-' + sem.id + '-' + Date.now();
    setStudentData((prev) => {
      const planState = prev[selectedPlan] || {};
      const updated = {
        ...prev,
        [selectedPlan]: {
          ...planState,
          [customId]: {
            estado: 'cursando',
            nota: '',
            aplazos: '0',
            regimen: 'promocion',
            customName: tituloLimpio,
            codigoOptativa: codigoSem,
            codigoSeminario: codigoSem,
            docenteResumen: sem.docente || '',
            desdeCatalogoSeminarios: true,
            docente1: docentesPartes[0] || '',
            docente2: docentesPartes[1] || '',
            docente3: docentesPartes[2] || '',
            emailDocente1: '',
            emailDocente2: '',
            emailDocente3: '',
            favorita: true,
            cuatrimestreCursada: sem.cuatrimestre || '2° Cuatrimestre',
            anioCursada: sem.anio || '2026'
          }
        }
      };
      guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
      return updated;
    });

    setShowSeminarioModal(false);
    setOnlyFavorites(false);
    setActiveBlock('electivas');
    setToastMessage("¡Seminario agregado a tu cursada!");
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleVaciarSeminarioEnLibreta = (id) => {
    setStudentData((prev) => {
      const planState = prev[selectedPlan] || {};
      const matPrev = planState[id] || {};
      const updated = {
        ...prev,
        [selectedPlan]: {
          ...planState,
          [id]: {
            ...matPrev,
            estado: 'pendiente',
            nota: '',
            customName: '',
            desdeCatalogoSeminarios: false,
            docente1: '',
            docente2: '',
            docente3: '',
            emailDocente1: '',
            emailDocente2: '',
            emailDocente3: ''
          }
        }
      };
      guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
      return updated;
    });
    setActiveDetailMateria(null);
    setToastMessage("Seminario eliminado de la cursada. El espacio quedó disponible.");
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleEliminarSeminarioPersonalizado = (id) => {
    const confirmar = window.confirm("¿Estás seguro que querés eliminar este seminario?");
    if (!confirmar) return;

    setStudentData(prev => {
      const planState = { ...(prev[selectedPlan] || {}) };
      delete planState[id];

      const updated = {
        ...prev,
        [selectedPlan]: planState
      };
      guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
      return updated;
    });
  };

  const planObj = PLANS_DATA[selectedPlan];
  const orientationObj = planObj.orientaciones[selectedOrientation] || planObj.orientaciones['sociocultural'];

  const esProfesorado2023 = selectedPlan === '2023' && selectedOrientation === 'profesorado';
  const esProfesorado1985 = selectedPlan === '1985' && selectedOrientation === 'profesorado';
  const etiquetaBloqueEspecifico = esProfesorado2023 ? 'CFE' : 'CFO';

  const CFE_PROFESORADO_1985_RESPALDO = [
    { id: 'prof-1985-cfe-1', name: 'Didáctica General (Cs. de la Educación)', etapa: 'CFE', regimen: 'promocion', horasCatalogo: 96 },
    { id: 'prof-1985-cfe-2', name: 'Didáctica Especial y Prácticas de la Enseñanza', etapa: 'CFE', regimen: 'promocion', horasCatalogo: 192 }
  ];

  const esMateriaDidacticaProf1985 = (m) => {
    const n = normalizarTextoBusqueda(m?.name || m?.nombre || '');
    return (
      n.includes('didactica general') ||
      n.includes('didactica especial y practicas de la ensenanza')
    );
  };

  const adaptarMateriaCatalogoAUI = (matDb) => {
    const meta = matDb?.metadata && typeof matDb.metadata === 'object' ? matDb.metadata : {};
    const horasNum = matDb?.horas !== null && matDb?.horas !== undefined ? Number(matDb.horas) : null;
    const duracionLower = (matDb?.duracion || '').toLowerCase();
    const bloqueLower = (matDb?.bloque || '').toLowerCase();
    const bloqueUpper = (matDb?.bloque || '').toUpperCase();
    const codigoRawDb = String(matDb?.codigo ?? '').trim().replace(/\.0+$/, '');
    const codigoResuelto =
      codigoRawDb ||
      ((matDb?.plan || '') === '2023' ? buscarCodigoPorNombreYCatedra(matDb?.nombre, meta.catedra || matDb?.etapa || '') : '');
    const catedraRawDb =
      meta.catedra ||
      matDb?.etapa ||
      ((matDb?.plan || '') === '2023' ? buscarCatedraPorCodigoONombre(codigoResuelto, matDb?.nombre) : '') ||
      '';
    const catedraTexto = normalizarEtiquetaCatedra(catedraRawDb);
    const catedrasListaDb = Array.isArray(meta.catedras) && meta.catedras.length > 0
      ? meta.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
      : catedraTexto
        .split('/')
        .map((c) => normalizarEtiquetaCatedra(c))
        .filter(Boolean);

    return {
      id: matDb.id,
      name: matDb.nombre,
      catedra: catedraTexto,
      catedras: catedrasListaDb,
      bloque: bloqueLower,
      etapa: meta.etapa || bloqueUpper,
      regimen: matDb.regimen_default || 'promocion',
      codigo: codigoResuelto,
      horasCatalogo: horasNum !== null && !Number.isNaN(horasNum) ? horasNum : undefined,
      isAnnual: Boolean(meta.isAnnual) || duracionLower === 'anual',
      isTesis: Boolean(meta.isTesis) || bloqueLower === 'tesis',
      esObligatoria: matDb.es_obligatoria !== false,
      esElectivaProfesoradoCFG: Boolean(meta.esElectivaProfesoradoCFG),
      esElectivaCsEducacionCFE: Boolean(meta.esElectivaCsEducacionCFE),
      areaTematica: meta.areaTematica || meta.area_tematica || '',
      desdeCatalogoMaterias: true
    };
  };

  const enriquecerMateriaRespaldo = (m, bloqueFallback = '') => {
    if (!m) return m;
    const bloqueResuelto = (m.bloque || bloqueFallback || '').toLowerCase();
    const nomLower = normalizarTextoBusqueda(m.name || '');
    const esSlotMetodologicaEjercicio =
      selectedPlan === '2023' &&
      bloqueResuelto === 'cfo' &&
      (nomLower.includes('materia metodologica') ||
        nomLower.includes('materia metodológica') ||
        nomLower.includes('ejercicio profesional'));

    if (esSlotMetodologicaEjercicio) {
      return {
        ...m,
        bloque: bloqueResuelto,
        codigo: '',
        catedra: '',
        catedras: []
      };
    }

    const codigoAuto =
      selectedPlan === '2023'
        ? (m.codigo || buscarCodigoPorNombreYCatedra(m.name || '', m.catedra || m.etapa || ''))
        : (m.codigo || '');
    const catedraAuto =
      selectedPlan === '2023'
        ? normalizarEtiquetaCatedra(m.catedra || buscarCatedraPorCodigoONombre(codigoAuto, m.name || ''))
        : normalizarEtiquetaCatedra(m.catedra || '');
    const catedrasAuto = Array.isArray(m.catedras) && m.catedras.length > 0
      ? m.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
      : catedraAuto.split('/').map((c) => normalizarEtiquetaCatedra(c)).filter(Boolean);

    return {
      ...m,
      bloque: bloqueResuelto,
      codigo: codigoAuto || m.codigo,
      catedra: catedraAuto || m.catedra,
      catedras: catedrasAuto
    };
  };

  const getMateriasCatalogoParaBloque = (block) => {
    if (!Array.isArray(materiasCatalogo) || materiasCatalogo.length === 0) return [];

    const filtradas = materiasCatalogo
      .filter((matDb) => {
        if (matDb?.activa === false) return false;
        if ((matDb?.plan || '') !== selectedPlan) return false;
        const bloqueDbLower = (matDb?.bloque || '').toLowerCase();
        if (esProfesorado1985 && block.toLowerCase() === 'cfe') {
          const oriDbCfe = (matDb?.orientacion || '').toLowerCase();
          const esCfeEnDb =
            bloqueDbLower === 'cfe' ||
            (bloqueDbLower === 'cfo' && oriDbCfe === 'profesorado' && esMateriaDidacticaProf1985(matDb));
          if (!esCfeEnDb) return false;
        } else if (bloqueDbLower !== block.toLowerCase()) {
          return false;
        }

        const oriDb = (matDb?.orientacion || 'comun').toLowerCase();
        const oriSel = (selectedOrientation || '').toLowerCase();
        if (esProfesorado1985 && block.toLowerCase() === 'cfo') {
          return oriDb === (cfoSubOrientation1985 || 'sociocultural').toLowerCase();
        }
        if (block.toLowerCase() === 'cfo') {
          return oriDb === oriSel;
        }
        if (oriDb === 'comun' || oriDb === 'todas') return true;
        return oriDb === oriSel;
      })
      .map(adaptarMateriaCatalogoAUI);

    const grupos = new Map();
    filtradas.forEach((item) => {
      const claveGrupo = item.codigo
        ? `cod:${normalizarTextoBusqueda(item.codigo)}|nom:${normalizarTextoBusqueda(item.name)}`
        : `nom:${normalizarTextoBusqueda(item.name)}`;

      if (!grupos.has(claveGrupo)) {
        grupos.set(claveGrupo, {
          ...item,
          catedras: [...(item.catedras || [])]
        });
      } else {
        const base = grupos.get(claveGrupo);
        const combinadas = [...(base.catedras || []), ...(item.catedras || [])]
          .map(normalizarEtiquetaCatedra)
          .filter(Boolean);
        const unicas = Array.from(new Set(combinadas));
        base.catedras = unicas;
        base.catedra = unicas.join(' / ');
      }
    });

    return Array.from(grupos.values()).sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), 'es', { sensitivity: 'base' })
    );
  };

  const resolverFuenteBloque = (listaRespaldo, block) => {
    const desdeDb = getMateriasCatalogoParaBloque(block);
    const baseEnriquecida = listaRespaldo.map((item) => enriquecerMateriaRespaldo(item, block));

    if (desdeDb.length === 0) {
      return baseEnriquecida;
    }

    const dbNoElectivas = desdeDb.filter((item) => !esEtiquetaElectivaGenerica(item.name));
    const dbConsumidosIds = new Set();

    const baseNombreSinParentesis = (str = '') =>
      normalizarTextoBusqueda(String(str || '').replace(/\([^)]*\)/g, ' '));

    const slotsActualizados = baseEnriquecida.map((slot) => {
      if (block === 'cbc' && esCasilleroElectivoCBC(slot.name)) {
        return slot;
      }

      const claveSlot = slot.codigo
        ? `cod:${normalizarTextoBusqueda(slot.codigo)}|nom:${normalizarTextoBusqueda(slot.name)}`
        : `nom:${normalizarTextoBusqueda(slot.name)}`;

      const coincidenciaExacta = dbNoElectivas.find((item) => {
        const claveItem = item.codigo
          ? `cod:${normalizarTextoBusqueda(item.codigo)}|nom:${normalizarTextoBusqueda(item.name)}`
          : `nom:${normalizarTextoBusqueda(item.name)}`;
        return claveItem === claveSlot;
      });

      const coincidenciaNombre = !coincidenciaExacta
        ? dbNoElectivas.find(
            (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(slot.name)
          )
        : null;

      const coincidenciaPrefijoNombre = (!coincidenciaExacta && !coincidenciaNombre)
        ? dbNoElectivas.find((item) => {
            const a = normalizarTextoBusqueda(item.name);
            const b = normalizarTextoBusqueda(slot.name);
            if (!a || !b) return false;
            const aBase = baseNombreSinParentesis(item.name);
            const bBase = baseNombreSinParentesis(slot.name);
            return (
              a.startsWith(b + ' ') ||
              b.startsWith(a + ' ') ||
              (aBase && bBase && aBase === bBase)
            );
          })
        : null;

      const slotNomNorm = normalizarTextoBusqueda(slot.name || '');
      const esSlotMetEj =
        selectedPlan === '2023' &&
        block === 'cfo' &&
        (slotNomNorm.includes('materia metodologica') || slotNomNorm.includes('ejercicio profesional'));

      const matchDb = coincidenciaExacta || coincidenciaNombre || coincidenciaPrefijoNombre;
      if (!matchDb) return slot;
      if (esSlotMetEj) {
        return {
          ...slot,
          codigo: '',
          catedra: '',
          catedras: [],
          desdeCatalogoMaterias: false
        };
      }

      dbConsumidosIds.add(matchDb.id);

      const catedrasDbLimpias = parsearListaCatedras(
        (matchDb.catedras && matchDb.catedras.length > 0) ? matchDb.catedras : (matchDb.catedra || '')
      );
      const catedrasResueltas = catedrasDbLimpias.length > 0
        ? catedrasDbLimpias
        : parsearListaCatedras(slot.catedras || slot.catedra || '');

      return {
        ...slot,
        id: matchDb.id || slot.id,
        slotId: slot.id,
        name: matchDb.name || slot.name,
        codigo: matchDb.codigo !== undefined && matchDb.codigo !== null ? String(matchDb.codigo).trim() : (slot.codigo || ''),
        catedra: catedrasResueltas.join(' / '),
        catedras: catedrasResueltas,
        horasCatalogo: matchDb.horasCatalogo !== undefined ? matchDb.horasCatalogo : slot.horasCatalogo,
        regimen: matchDb.regimen || slot.regimen,
        desdeCatalogoMaterias: true
      };
    });

    const materiasNuevasDb = dbNoElectivas.filter((item) => !dbConsumidosIds.has(item.id));
    if (materiasNuevasDb.length === 0) {
      return slotsActualizados;
    }

    if (block === 'cbc') {
      return slotsActualizados;
    }

    if (block === 'cfg' && selectedPlan === '2023') {
      return slotsActualizados;
    }

    if (block === 'cfo' && (selectedPlan === '2023' || selectedPlan === '1985')) {
      return slotsActualizados;
    }

    const resultado = [...slotsActualizados];
    materiasNuevasDb.forEach((nuevaMat) => {
      resultado.push({
        ...nuevaMat,
        desdeCatalogoMaterias: true
      });
    });

    return resultado.sort((a, b) =>
      String(a.name || '').localeCompare(String(b.name || ''), 'es', { sensitivity: 'base' })
    );
  };

  const getOpcionesElectivasCBC = () => {
    const obligatoriasBaseNorm = new Set(
      (planObj.cbc || [])
        .filter((slot) => !esCasilleroElectivoCBC(slot.name))
        .map((slot) => normalizarTextoBusqueda(slot.name))
    );

    const desdeDbCbc = getMateriasCatalogoParaBloque('cbc')
      .filter((m) => {
        const nom = (m.name || '').trim();
        if (!nom || esCasilleroElectivoCBC(nom)) return false;
        if (m.esObligatoria === false) return true;
        return !obligatoriasBaseNorm.has(normalizarTextoBusqueda(nom));
      })
      .map((m) => (m.name || '').trim());

    const combinadas = desdeDbCbc.length > 0 ? desdeDbCbc : OPCIONES_ELECTIVAS_CBC_BASE;
    const unicas = [];
    const vistas = new Set();
    combinadas.forEach((op) => {
      const clave = normalizarTextoBusqueda(op);
      if (clave && !vistas.has(clave)) {
        vistas.add(clave);
        unicas.push(op);
      }
    });
    return unicas;
  };

  const getCfgMateriasActuales = () => {
    const baseCfg = esProfesorado2023
      ? [...(planObj.cfg || []), ...CFG_PROFESORADO_2023_MATERIAS]
      : (planObj.cfg || []);
    return resolverFuenteBloque(baseCfg, 'cfg');
  };

  const getCfoArqueologia1985Ajustado = () => {
    if (esProfesorado2023) {
      return resolverFuenteBloque(CFE_PROFESORADO_2023_MATERIAS, 'cfo');
    }
    if (esProfesorado1985) {
      const subOriObj = planObj.orientaciones?.[cfoSubOrientation1985] || planObj.orientaciones?.['sociocultural'] || {};
      const baseCfo1985 = (subOriObj.cfo || []).filter(
        (m) => !esMateriaTesis(m) && !esMateriaDidacticaProf1985(m)
      );
      return resolverFuenteBloque(baseCfo1985, 'cfo');
    }
    const baseCfo = (orientationObj.cfo || []).filter(m => !esMateriaTesis(m));
    return resolverFuenteBloque(baseCfo, 'cfo');
  };

  const getCfeProfesorado1985 = () => {
    if (!esProfesorado1985) return [];
    const prof1985Obj = planObj.orientaciones?.['profesorado'] || {};
    const fromPlanProf = (prof1985Obj.cfo || []).filter(esMateriaDidacticaProf1985);
    const baseCfe1985 = fromPlanProf.length > 0 ? fromPlanProf : CFE_PROFESORADO_1985_RESPALDO;
    return resolverFuenteBloque(baseCfe1985, 'cfe');
  };

  const getTesisMaterias = () => {
    if (selectedOrientation === 'profesorado') return [];
    let baseTesis = [];
    if (Array.isArray(planObj.tesis)) baseTesis = planObj.tesis;
    else if (Array.isArray(orientationObj.tesis)) baseTesis = orientationObj.tesis;
    else {
      const fromCfo = (orientationObj.cfo || []).filter(esMateriaTesis);
      if (fromCfo.length > 0) baseTesis = fromCfo;
      else {
        const fromPlanCfo = Object.values(planObj.orientaciones || {})
          .flatMap(o => o?.cfo || [])
          .filter(esMateriaTesis);
        if (fromPlanCfo.length > 0) baseTesis = [fromPlanCfo[0]];
      }
    }
    return resolverFuenteBloque(baseTesis, 'tesis');
  };

  const handleUpdateMateria = (id, field, value) => {
    setStudentData(prev => {
      const planState = prev[selectedPlan] || {};
      const matState = planState[id] || { 
        estado: 'pendiente', nota: '', aplazos: '0', aplazosCBC: [], aplazosCFG: [], aplazosCFO: [], regimen: 'promocion', 
        modalidadCursada: '', trabajoPractico: '', trabajoFinal: '',
        comision: '', anioCursada: '', cuatrimestreCursada: '',
        docenteTeorico: '', emailTeorico: '', docentePractico: '', emailPractico: '',
        docente1: '', emailDocente1: '', docente2: '', emailDocente2: '', docente3: '', emailDocente3: '',
        desdeCatalogoSeminarios: false,
        parcial1: '', parcial2: '', parcial3: '', 
        final1: '', final2: '', final3: '', 
        customName: '', codigoOptativa: '', facultadElectiva: '', carreraElectiva: '', areaTematicaElectiva: '', orientacionElectivaCFG: '',
        favorita: false, materiaElectivaCBC: ''
      };

      let updatedMat = { ...matState, [field]: value };

      const cbcIds = new Set(resolverFuenteBloque(PLANS_DATA[selectedPlan]?.cbc || [], 'cbc').map(c => c.id));
      const cfgIds = new Set(getCfgMateriasActuales().map(c => c.id));
      const idiomasIdsUpdate = new Set(resolverFuenteBloque(PLANS_DATA[selectedPlan]?.idiomas || [], 'idiomas').map(i => i.id));
      const esMateriaCBC = cbcIds.has(id);
      const esMateriaCFG = cfgIds.has(id);
      const esMateriaIdioma = idiomasIdsUpdate.has(id);

      if (field === 'trabajoFinal') {
        updatedMat.nota = value;
      }

      if (['parcial1', 'parcial2', 'parcial3', 'final1', 'final2', 'final3', 'regimen'].includes(field)) {
        const reg = field === 'regimen' ? value : (updatedMat.regimen || 'promocion');
        const p1 = parseFloat(updatedMat.parcial1);
        const p2 = parseFloat(updatedMat.parcial2);
        const p3 = parseFloat(updatedMat.parcial3);

        const f1 = parseFloat(updatedMat.final1);
        const f2 = parseFloat(updatedMat.final2);
        const f3 = parseFloat(updatedMat.final3);

        let aplazosCount = 0;
        [f1, f2, f3].forEach(f => {
          if (!isNaN(f) && f > 0 && f < 4) aplazosCount++;
        });
        updatedMat.aplazos = Math.max(0, aplazosCount).toString();

        const notaAprobadaFinal = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);

        if (esMateriaCBC) {
          const instanciasParciales = [p1, p2].filter(n => !isNaN(n) && n >= 0);
          const promParcialesExacto = instanciasParciales.length === 2
            ? (instanciasParciales[0] + instanciasParciales[1]) / 2
            : (instanciasParciales.length === 1 ? instanciasParciales[0] : null);

          if (notaAprobadaFinal !== undefined) {
            if (reg === 'final' && promParcialesExacto !== null) {
              updatedMat.nota = redondearUBAXXI((promParcialesExacto + notaAprobadaFinal) / 2).toString();
            } else {
              updatedMat.nota = notaAprobadaFinal.toString();
            }
          } else if (promParcialesExacto !== null) {
            const notaEnteraCBC = redondearUBAXXI(promParcialesExacto);
            updatedMat.nota = notaEnteraCBC.toString();

            if (instanciasParciales.length === 2 && field !== 'regimen') {
              if (notaEnteraCBC >= 7) {
                updatedMat.regimen = 'promocion';
              } else if (notaEnteraCBC >= 4 && notaEnteraCBC < 7) {
                updatedMat.regimen = 'final';
              }
            }
          }
        } else if (esMateriaCFG) {
          const instanciasParciales = (reg === 'promocion' ? [p1, p2, p3] : [p1, p2])
            .filter(n => !isNaN(n) && n >= 0);
          const promParcialesExacto = instanciasParciales.length > 0
            ? instanciasParciales.reduce((a, b) => a + b, 0) / instanciasParciales.length
            : null;
          const notaParcialesRedondeada = promParcialesExacto !== null ? redondearFFyL(promParcialesExacto) : null;

          const intentosFinales = [f1, f2, f3].filter(n => !isNaN(n) && n >= 0);

          if (notaAprobadaFinal !== undefined && intentosFinales.length > 0) {
            const promFinales = intentosFinales.reduce((a, b) => a + b, 0) / intentosFinales.length;
            if (promParcialesExacto !== null) {
              const baseFinal = reg === 'final' ? notaAprobadaFinal : promFinales;
              const notaDefinitiva = redondearFFyL((promParcialesExacto + baseFinal) / 2);
              updatedMat.nota = notaDefinitiva.toString();
            } else {
              updatedMat.nota = redondearFFyL(promFinales).toString();
            }
          } else if (notaParcialesRedondeada !== null) {
            updatedMat.nota = notaParcialesRedondeada.toString();
          }
        } else if (esMateriaIdioma) {
          const validasIdioma = [p1, p2, p3].filter(n => !isNaN(n) && n >= 0);
          if (notaAprobadaFinal !== undefined) {
            updatedMat.nota = notaAprobadaFinal.toString();
          } else if (validasIdioma.length > 0) {
            const promIdioma = validasIdioma.reduce((a, b) => a + b, 0) / validasIdioma.length;
            updatedMat.nota = redondearFFyL(promIdioma).toString();
          } else {
            updatedMat.nota = '';
          }
        } else {
          if (notaAprobadaFinal !== undefined) {
            const parcialesBase = [p1, p2, p3].filter((n) => !isNaN(n) && n >= 0);
            if (reg === 'final' && parcialesBase.length > 0) {
              const promParc = parcialesBase.reduce((a, b) => a + b, 0) / parcialesBase.length;
              updatedMat.nota = redondearFFyL((promParc + notaAprobadaFinal) / 2).toString();
            } else {
              updatedMat.nota = notaAprobadaFinal.toString();
            }
          } else if (reg === 'promocion') {
            const validas = [p1, p2, p3].filter(n => !isNaN(n) && n >= 1);
            if (validas.length > 0) {
              const promParciales = validas.reduce((a, b) => a + b, 0) / validas.length;
              updatedMat.nota = Math.round(promParciales).toString();
            }
          } else {
            const notasReg = [p1, p2].filter(n => !isNaN(n) && n >= 1);
            if (notasReg.length > 0) {
              updatedMat.nota = Math.round(notasReg.reduce((a, b) => a + b, 0) / notasReg.length).toString();
            }
          }
        }
      }

      const updated = {
        ...prev,
        [selectedPlan]: {
          ...planState,
          [id]: updatedMat
        }
      };

      guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
      return updated;
    });
  };

  useEffect(() => {
    if (session) {
      localStorage.setItem('antropologia_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('antropologia_session');
    }
  }, [session]);

  const currentCbcList = resolverFuenteBloque(planObj.cbc || [], 'cbc');
  const currentCfoList = getCfoArqueologia1985Ajustado();
  const currentCfe1985List = getCfeProfesorado1985();
  const currentCfgList = getCfgMateriasActuales();
  const currentIdiomasList = resolverFuenteBloque(planObj.idiomas || [], 'idiomas');
  const currentElectivasBase = (orientationObj.electivas || planObj.electivas || []).map((item) =>
    enriquecerMateriaRespaldo(item, 'electivas')
  );

  const getSeminariosAgregadosAlBloqueElectivas = () => {
    const planState = studentData[selectedPlan] || {};
    const agregados = [];
    Object.keys(planState).forEach((k) => {
      if (k.startsWith('electiva-sem-')) {
        const stSem = planState[k] || {};
        agregados.push({
          id: k,
          name: stSem.customName || 'Seminario / Electiva',
          codigo: stSem.codigoOptativa || buscarCodigoPorNombreYCatedra(stSem.customName || '', stSem.docenteResumen || '') || '',
          docenteAgregado: stSem.docenteResumen || '',
          bloque: 'electivas',
          etapa: 'Electiva / Seminario',
          correlativa: '',
          esCustomSeminario: true
        });
      }
    });
    return agregados;
  };

  const getBlockMaterias = (block) => {
    switch (block) {
      case 'cbc': return currentCbcList;
      case 'cfg': return currentCfgList;
      case 'cfo': return currentCfoList;
      case 'cfe': return esProfesorado1985 ? currentCfe1985List : [];
      case 'electivas': return currentElectivasBase;
      case 'tesis': return getTesisMaterias();
      case 'idiomas': return currentIdiomasList;
      case 'profesorado':
        const profObj = planObj.orientaciones['profesorado'];
        return profObj ? resolverFuenteBloque(profObj.cfo, 'cfo') : [];
      default: return [];
    }
  };

  const getAllMaterias = () => {
    let list = [
      ...currentCbcList,
      ...currentCfgList,
      ...currentCfoList,
      ...(esProfesorado1985 ? currentCfe1985List : [])
    ];
    if (currentElectivasBase) list = [...list, ...currentElectivasBase];

    const seminariosAgregados = getSeminariosAgregadosAlBloqueElectivas();
    seminariosAgregados.forEach((semItem) => {
      if (!list.some((item) => item.id === semItem.id)) {
        list.push(semItem);
      }
    });

    list = [...list, ...getTesisMaterias()];
    if (currentIdiomasList) list = [...list, ...currentIdiomasList];

    if (selectedPlan === '2023' && includeProfesorado && selectedOrientation !== 'profesorado') {
      const profObj = planObj.orientaciones['profesorado'];
      if (profObj) list = [...list, ...resolverFuenteBloque(profObj.cfo, 'cfo')];
    }
    return list;
  };

  const currentMateriasAll = getAllMaterias();
  
  const getElectivasYSeminariosElegidos = () => {
    const planState = studentData[selectedPlan] || {};
    const elegidos = [];
    const vistosIds = new Set();

    const agregarSiNoExiste = (item) => {
      if (!item || !item.id || vistosIds.has(item.id)) return;
      vistosIds.add(item.id);
      elegidos.push(item);
    };

    // 1. Seminarios y electivas agregados a la cursada (electiva-sem-*)
    getSeminariosAgregadosAlBloqueElectivas().forEach(agregarSiNoExiste);

    // 2. Electivas y seminarios/PST elegidos en CFG, CFO y CFE (excluyendo CBC)
    const bloquesNoCbc = [
      ...currentCfgList,
      ...currentCfoList,
      ...(esProfesorado1985 ? currentCfe1985List : [])
    ];

    bloquesNoCbc.forEach((m) => {
      const st = planState[m.id] || planState[m.slotId || ''] || {};
      const nombreLower = (m.name || '').toLowerCase();
      const tieneCustomName = Boolean((st.customName || '').trim());
      const tieneAreaCFO = Boolean((st.materiaAreaTematicaCFO || '').trim());
      const esSeminarioO_PST =
        Boolean(st.desdeCatalogoSeminarios) ||
        esSlotPstCFO(nombreLower) ||
        esSlotSeminarioOrientacionCFO(nombreLower) ||
        nombreLower.includes('seminario');
      const esElectivaCarrera =
        Boolean(m.esElectivaProfesoradoCFG) ||
        Boolean(m.esElectivaCsEducacionCFE) ||
        nombreLower.includes('electiva') ||
        nombreLower.includes('área temática') ||
        nombreLower.includes('area tematica') ||
        nombreLower.includes('optativa') ||
        nombreLower.includes('cualquier orientación') ||
        nombreLower.includes('cualquier orientacion');

      const fueElegidaPorEstudiante =
        (esSeminarioO_PST && (Boolean(st.desdeCatalogoSeminarios) || tieneCustomName)) ||
        (esElectivaCarrera && (tieneCustomName || tieneAreaCFO));

      if (fueElegidaPorEstudiante) {
        agregarSiNoExiste({
          ...m,
          bloque: 'electivas'
        });
      }
    });

    return elegidos;
  };

  const getBlockMateriasExtended = (block) => {
    let base = getBlockMaterias(block);
    if (block === 'electivas') {
      const elegidos = getElectivasYSeminariosElegidos();
      const vistos = new Set(base.map((x) => x.id));
      return [...base, ...elegidos.filter((x) => !vistos.has(x.id))];
    }
    return base;
  };

  const rawBlockMaterias = onlyFavorites ? currentMateriasAll : getBlockMateriasExtended(activeBlock);
  const currentBlockMaterias = onlyFavorites
    ? rawBlockMaterias.filter(m => studentData[selectedPlan]?.[m.id]?.favorita)
    : rawBlockMaterias;

  let aprobadasCount = 0;
  let regularizadasCount = 0;
  let cursandoCount = 0;
  let pendientesCount = 0;
  let favoritasCount = 0;

  let sumNotasPromedio = 0;
  let countNotasPromedio = 0;
  let sumNotasCBC = 0;
  let countNotasCBC = 0;
  let sumNotasCFG = 0;
  let countNotasCFG = 0;
  let sumNotasCFO = 0;
  let countNotasCFO = 0;
  let notasAprobadasList = [];

  const idiomasIds = new Set(currentIdiomasList.map(i => i.id));
  const cbcIdsSet = new Set(currentCbcList.map(c => c.id));
  const cfgIdsSet = new Set(currentCfgList.map(c => c.id));
  const cfoIdsSet = new Set([
    ...currentCfoList.map(c => c.id),
    ...(esProfesorado1985 ? currentCfe1985List.map(c => c.id) : [])
  ]);

  const estadosContadosIds = new Set();
  currentMateriasAll.forEach(m => {
    const st = studentData[selectedPlan]?.[m.id] || studentData[selectedPlan]?.[m.slotId || ''] || {};
    const estado = st.estado || 'pendiente';
    const notaNum = st.nota !== '' && !isNaN(st.nota) ? parseFloat(st.nota) : null;
    const esIdioma = idiomasIds.has(m.id);
    const esCBCMat = cbcIdsSet.has(m.id);
    const esCFGMat = cfgIdsSet.has(m.id);
    const esCFOMat = cfoIdsSet.has(m.id);

    if (st.favorita) favoritasCount++;

    if (esCBCMat && Array.isArray(st.aplazosCBC)) {
      st.aplazosCBC.forEach(apVal => {
        if (apVal !== '' && !isNaN(apVal)) {
          const apNum = parseFloat(apVal);
          if (apNum >= 0 && apNum < 4) {
            sumNotasPromedio += apNum;
            countNotasPromedio++;
            sumNotasCBC += apNum;
            countNotasCBC++;
          }
        }
      });
    }

    if (esCFGMat && Array.isArray(st.aplazosCFG)) {
      st.aplazosCFG.forEach(apVal => {
        if (apVal !== '' && !isNaN(apVal)) {
          const apNum = parseFloat(apVal);
          if (apNum >= 0 && apNum < 4) {
            sumNotasPromedio += apNum;
            countNotasPromedio++;
            sumNotasCFG += apNum;
            countNotasCFG++;
          }
        }
      });
    }

    if (esCFOMat && Array.isArray(st.aplazosCFO)) {
      st.aplazosCFO.forEach(apVal => {
        if (apVal !== '' && !isNaN(apVal)) {
          const apNum = parseFloat(apVal);
          if (apNum >= 0 && apNum < 4) {
            sumNotasPromedio += apNum;
            countNotasPromedio++;
            sumNotasCFO += apNum;
            countNotasCFO++;
          }
        }
      });
    }

    const yaContadaEstado = estadosContadosIds.has(m.id) || (m.slotId && estadosContadosIds.has(m.slotId));
    if (!yaContadaEstado) {
      estadosContadosIds.add(m.id);
      if (m.slotId) estadosContadosIds.add(m.slotId);
    }

    if (estado === 'aprobada') {
      if (!yaContadaEstado) aprobadasCount++;
      if (notaNum !== null && notaNum >= 4 && !esIdioma) {
        sumNotasPromedio += notaNum;
        countNotasPromedio++;
        if (esCBCMat) {
          sumNotasCBC += notaNum;
          countNotasCBC++;
        }
        if (esCFGMat) {
          sumNotasCFG += notaNum;
          countNotasCFG++;
        }
        if (esCFOMat) {
          sumNotasCFO += notaNum;
          countNotasCFO++;
        }
        const nombreMostrar = esCBCMat && st.materiaElectivaCBC ? st.materiaElectivaCBC : m.name;
        notasAprobadasList.push({ name: st.customName ? `${nombreMostrar} (${st.customName})` : nombreMostrar, nota: notaNum });
      }

      if (!esIdioma && !esCFGMat) {
        [st.final1, st.final2, st.final3].forEach(fVal => {
          const fNum = parseFloat(fVal);
          if (!isNaN(fNum) && fNum > 0 && fNum < 4) {
            sumNotasPromedio += fNum;
            countNotasPromedio++;
            if (esCBCMat) {
              sumNotasCBC += fNum;
              countNotasCBC++;
            }
          }
        });
      }
    } else if (estado === 'regularizada') {
      if (!yaContadaEstado) regularizadasCount++;
    } else if (estado === 'cursando') {
      if (!yaContadaEstado) cursandoCount++;
    } else {
      if (!yaContadaEstado) pendientesCount++;
    }
  });

  notasAprobadasList.sort((a, b) => b.nota - a.nota);
  const podioTop3 = notasAprobadasList.slice(0, 3);

  const promedioGeneralUBA = countNotasPromedio > 0 ? (sumNotasPromedio / countNotasPromedio).toFixed(2) : '-';
  const promedioCBC = countNotasCBC > 0 ? (sumNotasCBC / countNotasCBC).toFixed(2) : '-';
  const promedioCFG = countNotasCFG > 0 ? (sumNotasCFG / countNotasCFG).toFixed(2) : '-';
  const promedioCFO = countNotasCFO > 0 ? (sumNotasCFO / countNotasCFO).toFixed(2) : '-';
  const totalMaterias = currentMateriasAll.length;

  const getHorasMateria = (m) => {
    const idLower = (m.id || '').toLowerCase();
    const nameLower = (m.name || '').toLowerCase();
    const etapaLower = (m.etapa || '').toLowerCase();

    if (selectedPlan === '2023' && (cbcIdsSet.has(m.id) || etapaLower.includes('cbc'))) {
      return 64;
    }

    if (selectedPlan === '2023' && !esProfesorado2023 && (cfgIdsSet.has(m.id) || etapaLower === 'cfg')) {
      return 96;
    }

    if (selectedPlan === '2023' && !esProfesorado2023 && (cfoIdsSet.has(m.id) || etapaLower === 'cfo')) {
      const stHs = studentData[selectedPlan]?.[m.id] || {};
      if (
        selectedOrientation === 'sociocultural' &&
        (nameLower.includes('área temática') || nameLower.includes('area tematica')) &&
        stHs.horasOptativa !== undefined &&
        stHs.horasOptativa !== '' &&
        !Number.isNaN(Number(stHs.horasOptativa))
      ) {
        return Number(stHs.horasOptativa);
      }
      if (nameLower.includes('tesis') || idLower.includes('tesis')) return 160;
      if (
        nameLower.includes('seminario de investigación') ||
        nameLower.includes('seminario de investigacion') ||
        nameLower.includes('trabajo de campo') ||
        idLower.includes('sem-inv')
      ) {
        return 128;
      }
      const esSeminarioCfo =
        m.esCustomSeminario ||
        idLower.includes('sem') ||
        idLower.includes('pst') ||
        nameLower.includes('seminario') ||
        nameLower.includes('pst') ||
        etapaLower.includes('seminario');
      if (esSeminarioCfo) return 64;

      const esAnualCfo =
        nameLower.includes('anual') ||
        etapaLower.includes('anual') ||
        nameLower.includes('2 cuatrimestres') ||
        m.regimen === 'anual';
      if (selectedOrientation === 'sociocultural' && esAnualCfo) return 192;

      return 96;
    }

    if (typeof m?.horasCatalogo === 'number' && !Number.isNaN(m.horasCatalogo)) {
      return m.horasCatalogo;
    }

    if (selectedPlan === '2023') {
      if (nameLower.includes('tesis') || idLower.includes('tesis')) return 160;

      const esSeminario =
        m.esCustomSeminario ||
        idLower.includes('sem') ||
        idLower.includes('pst') ||
        nameLower.includes('seminario') ||
        nameLower.includes('pst') ||
        etapaLower.includes('seminario');

      const esAnual =
        nameLower.includes('anual') ||
        etapaLower.includes('anual') ||
        nameLower.includes('2 cuatrimestres');

      if (esSeminario) {
        return esAnual ? 128 : 64;
      }
      return esAnual ? 192 : 96;
    }

    if (cbcIdsSet.has(m.id) || etapaLower.includes('cbc')) return 64;
    if (nameLower.includes('tesis') || idLower.includes('tesis')) return 160;
    if (idiomasIds.has(m.id) || etapaLower.includes('idioma')) {
      return nameLower.includes('nivel') ? 64 : 192;
    }
    if (
      m.esCustomSeminario ||
      idLower.includes('sem') ||
      nameLower.includes('seminario') ||
      nameLower.includes('pst') ||
      etapaLower.includes('seminario')
    ) {
      return nameLower.includes('anual') || nameLower.includes('investigación') ? 128 : 64;
    }
    if (nameLower.includes('anual')) return 192;
    return 96;
  };

  let horasAprobadas = 0;
  let horasTotalesPlan = 0;

  currentMateriasAll.forEach(m => {
    const hs = getHorasMateria(m);
    const esIdiomaItem = idiomasIds.has(m.id) || (m.etapa || '').toLowerCase().includes('idioma');
    if (!esIdiomaItem) {
      horasTotalesPlan += hs;
    }
    const st = studentData[selectedPlan]?.[m.id] || studentData[selectedPlan]?.[m.slotId || ''] || {};

    if (st.estado === 'aprobada' && !esIdiomaItem) {
      horasAprobadas += hs;
    }
  });

  const denominadorHoras =
    selectedPlan === '1985'
      ? 2867.2
      : selectedPlan === '2023'
        ? (esProfesorado2023 ? 2656 : 2816)
        : Math.max(horasTotalesPlan, 1);
  const porcentajeAvance = Math.min(100, Math.round((horasAprobadas / denominadorHoras) * 100));

  const materiasDelBloqueActual = getBlockMateriasExtended(activeBlock);
  let horasTotalBloque = 0;
  let horasAvanzadasBloque = 0;

  materiasDelBloqueActual.forEach(m => {
    const hs = getHorasMateria(m);
    horasTotalBloque += hs;
    const st = studentData[selectedPlan]?.[m.id] || studentData[selectedPlan]?.[m.slotId || ''] || {};
    const esIdiomaItem = idiomasIds.has(m.id) || (m.etapa || '').toLowerCase().includes('idioma');

    if (st.estado === 'aprobada' && (!esIdiomaItem || activeBlock === 'idiomas')) {
      horasAvanzadasBloque += hs;
    }
  });

  if (selectedPlan === '2023') {
    if (activeBlock === 'cbc') {
      horasTotalBloque = 384;
    } else if (activeBlock === 'cfg' && !esProfesorado2023) {
      horasTotalBloque = 864;
    } else if (activeBlock === 'cfo' && !esProfesorado2023) {
      horasTotalBloque = 1568;
    }
  }

  const getMotivationalQuotes = (pct) => {
    if (pct >= 100) {
      return [
        `¡100% completado! Se cerró el rito de pasaje: salimos de la liminidad para reintegrarnos al mundo con título en mano 🎓✨`,
        `Después de tanto potlatch de horas de sueño y resúmenes, el prestigio académico es nuestro: ¡100% adentro! 🏆🥂`,
        `La tesis está defendida y el mito de origen concluyó: de nativos en Puan a colegas en el campo 🚀🌿`,
        `Rendir la última materia fue un auténtico hecho social total: cuerpo, mente, mates y familia celebrando el 100% 🎉🎁`
      ];
    }
    if (pct >= 70) {
      return [
        `Al ${pct}% de la carrera: ya practicamos el extrañamiento con nosotros mismos cuando nos vemos subrayando un domingo a la noche 📖⛺`,
        `Con el ${pct}% adentro, esquivamos el peligro de las correlativas y mantenemos la pureza del promedio al estilo Mary Douglas ⚖️🔥`,
        `Cruzando el ${pct}%: la mirada etnográfica ya está tan incorporada que hasta las charlas de sobremesa nos parecen trabajo de campo 🔍✨`,
        `En el tramo final (${pct}%): aplicando la descripción densa de Geertz para entender qué quiso decir el docente en la consigna del parcial ✍️📚`
      ];
    }
    if (pct >= 50) {
      return [
        `Mitad de carrera adentro (${pct}%): habitando de lleno la liminidad de Turner. Ni ingresantes ni graduados, pero firmes en la trinchera 🌿🚀`,
        `Con el ${pct}% aprobado, hacemos bricolaje teórico como Lévi-Strauss: armando respuestas brillantes con los apuntes que sobrevivieron 🧩💪`,
        `Superando el ${pct}%: desnaturalizando el sentido común de que "no se llega al final" y deconstruyendo los mandatos de la cursada 🔥🏛️`,
        `Al ${pct}% del recorrido: desde el perspectivismo amerindio, el aula y la biblioteca ya nos ven como parte de su propia especie 🐆✨`
      ];
    }
    if (pct >= 25) {
      return [
        `Llevás el ${pct}% adentro: escapando del panóptico del SIU Guaraní a fuerza de constancia, resúmenes y café 📝☕`,
        `Construyendo el habitus puaner al ${pct}%: cada final aprobado reconfigura nuestra forma de leer y pensar la realidad 📖🌿`,
        `Con el ${pct}% completado, ya sabemos que aprobar un parcial depende de una compleja red de reciprocidad entre compañeros/as 🎁🤝`,
        `Marchando al ${pct}%: recolectando categorías analíticas con la paciencia de Boas armando su archivo etnográfico 📚🚀`
      ];
    }
    return [
      `Arrancando la etnografía en Puan (${pct}%): aprendiendo los códigos simbólicos de la tribu universitaria 🌱📚`,
      `Recién al ${pct}%: ejercitando el relativismo cultural para no entrar en pánico ante el primer programa de 40 textos ✨🚀`,
      `Primeros pasos en la alteridad académica (${pct}%): observadores participantes en aulas llenas y pasillos con historia 💪🎓`,
      `Con el ${pct}% adentro: iniciando el ciclo de dar, recibir y devolver apuntes en el ecosistema de Filo ✍️☕`
    ];
  };

  const quotesList = getMotivationalQuotes(porcentajeAvance);
  const currentQuote = quotesList[quoteIndex % quotesList.length];

  useEffect(() => {
    if (!showShareModal || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1920;
    const theme = STORY_BACKGROUNDS.find((b) => b.id === shareBgId) || STORY_BACKGROUNDS[0];
    let cancelled = false;

    const renderScene = (imgObj) => {
      if (cancelled) return;

      const fbGrad = ctx.createLinearGradient(0, 0, W, H);
      fbGrad.addColorStop(0, theme.fallbackGrad[0]);
      fbGrad.addColorStop(0.55, theme.fallbackGrad[1]);
      fbGrad.addColorStop(1, theme.fallbackGrad[2]);
      ctx.fillStyle = fbGrad;
      ctx.fillRect(0, 0, W, H);

      if (imgObj && imgObj.complete && imgObj.naturalWidth > 0 && imgObj.naturalHeight > 0) {
        const imgRatio = imgObj.naturalWidth / imgObj.naturalHeight;
        const canvasRatio = W / H;
        let drawW = W;
        let drawH = H;
        let offsetX = 0;
        let offsetY = 0;

        if (imgRatio > canvasRatio) {
          drawH = H;
          drawW = imgRatio * H;
          offsetX = (W - drawW) / 2;
        } else {
          drawW = W;
          drawH = W / imgRatio;
          offsetY = (H - drawH) / 2;
        }
        ctx.drawImage(imgObj, offsetX, offsetY, drawW, drawH);
      }

      const veloGrad = ctx.createLinearGradient(0, 0, 0, H);
      veloGrad.addColorStop(0, theme.overlayGrad[0]);
      veloGrad.addColorStop(0.5, theme.overlayGrad[1]);
      veloGrad.addColorStop(1, theme.overlayGrad[2]);
      ctx.fillStyle = veloGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = theme.borderCol;
      ctx.lineWidth = 3;
      ctx.strokeRect(60, 60, W - 120, H - 120);

      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UBA · FFyL · VIDA PUANER', W / 2, 180);

      ctx.fillStyle = theme.textMain;
      ctx.font = '900 64px sans-serif';
      ctx.fillText('Ciencias Antropológicas', W / 2, 265);

      const orientLabel = selectedOrientation === 'sociocultural' ? 'Orientación Sociocultural' : selectedOrientation === 'arqueologia' ? 'Orientación Arqueología' : 'Profesorado';
      ctx.fillStyle = theme.subtitle;
      ctx.font = '600 36px sans-serif';
      ctx.fillText(`Plan ${selectedPlan} · ${orientLabel}`, W / 2, 330);

      const cx = W / 2;
      const cy = 760;
      const radius = 270;
      const lineWidth = 75;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = theme.ringTrack;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      const total = Math.max(totalMaterias, 1);
      const aprobAngle = (aprobadasCount / total) * Math.PI * 2;
      const regAngle = (regularizadasCount / total) * Math.PI * 2;
      const cursAngle = (cursandoCount / total) * Math.PI * 2;

      let startAngle = -Math.PI / 2;

      if (aprobadasCount > 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + aprobAngle);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
        startAngle += aprobAngle;
      }
      if (regularizadasCount > 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + regAngle);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        startAngle += regAngle;
      }
      if (cursandoCount > 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, startAngle + cursAngle);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }

      ctx.fillStyle = theme.textMain;
      ctx.font = '900 130px sans-serif';
      ctx.fillText(`${porcentajeAvance}%`, cx, cy + 35);

      ctx.fillStyle = theme.textMuted;
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText('COMPLETADO', cx, cy + 90);

      const legendY = 1130;
      ctx.font = 'bold 30px sans-serif';
      ctx.fillStyle = '#34d399';
      ctx.fillText(`● Aprobadas: ${aprobadasCount}`, W / 2 - 230, legendY);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`● Regulares: ${regularizadasCount}`, W / 2 + 230, legendY);

      ctx.fillStyle = theme.cardBg;
      ctx.beginPath();
      ctx.roundRect(120, 1200, W - 240, 190, 32);
      ctx.fill();

      ctx.fillStyle = theme.accent;
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('MATERIAS APROBADAS', W / 2 - 210, 1265);
      ctx.fillText('PROMEDIO UBA', W / 2 + 210, 1265);

      ctx.fillStyle = theme.textMain;
      ctx.font = '900 64px sans-serif';
      ctx.fillText(`${aprobadasCount} / ${totalMaterias}`, W / 2 - 210, 1345);
      ctx.fillText(`${promedioGeneralUBA}`, W / 2 + 210, 1345);

      ctx.fillStyle = theme.quoteColor;
      ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center';

      const maxWidth = W - 200;
      const words = currentQuote.split(' ');
      let line = '';
      let lines = [];

      for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = ctx.measureText(testLine);
        let testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          lines.push(line);
          line = words[n] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);

      let startQuoteY = lines.length > 1 ? 1470 : 1490;
      for (let k = 0; k < lines.length; k++) {
        ctx.fillText(lines[k], W / 2, startQuoteY + (k * 50));
      }

      ctx.fillStyle = theme.textMuted;
      ctx.font = '600 28px sans-serif';
      const userDisplay = session?.nombre && session.nombre !== 'Invitado' ? `${session.nombre} ${session.apellido}` : 'Estudiante de Antropología';
      ctx.fillText(`${userDisplay} · gestorantropologia.uba`, W / 2, 1800);
    };

    renderScene(null);

    if (theme.src) {
      const img = new Image();
      img.onload = () => renderScene(img);
      img.onerror = () => renderScene(null);
      img.src = theme.src;
    }

    return () => {
      cancelled = true;
    };
  }, [showShareModal, shareBgId, quoteIndex, porcentajeAvance, aprobadasCount, regularizadasCount, cursandoCount, totalMaterias, promedioGeneralUBA, selectedPlan, selectedOrientation, session, currentQuote]);

  const handleDownloadStory = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `avance-antropologia-${porcentajeAvance}pct.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `avance-antropologia-${porcentajeAvance}pct.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Mi avance en Ciencias Antropológicas - UBA', text: currentQuote });
        } catch (err) { }
      } else {
        handleDownloadStory();
      }
    }, 'image/png');
  };

  const handleCopyAlias = () => {
    navigator.clipboard.writeText(MP_ALIAS);
    setCopiedAlias(true);
    setTimeout(() => setCopiedAlias(false), 2500);
  };

  const PinoIcon = ({ color = "#0f172a" }) => (
    <svg width="36" height="36" viewBox="0 0 512 512" fill={color}>
      <path d="M256 32C245.3 32 235.3 38.3 231 48L143 144H191L111 240H167L87 336H167L79 432H224V464H160V496H352V464H288V432H433L345 336H425L345 240H401L321 144H369L281 48C276.7 38.3 266.7 32 256 32Z" />
    </svg>
  );

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#B3EBF2' }}>
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-sky-300 space-y-6">
          <div className="text-center space-y-3">
            <div className="mx-auto flex items-center justify-center"><PinoIcon color="#0f172a" /></div>
            <span className="text-[10px] uppercase font-black tracking-widest text-sky-900 bg-sky-100 px-3 py-1 rounded-full border border-sky-300">UBA · FFyL · Memoria Puaner</span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ciencias Antropológicas</h1>
            <p className="text-xs text-slate-500">
              {isAdminLogin ? 'Acceso exclusivo para administración de catálogos.' : 'Ingrese su correo registrado para acceder a sus datos.'}
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {isAdminLogin ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const userTrim = adminUsuarioInput.trim();
                  if (!userTrim || !adminPasswordInput) {
                    alert("Completá usuario y clave de administrador.");
                    return;
                  }
                  setLoadingCloud(true);
                  try {
                    const { data, error } = await supabase.rpc('verificar_admin', {
                      p_usuario: userTrim,
                      p_password: adminPasswordInput
                    });
                    if (error || !data) {
                      alert("❌ Credenciales de administrador inválidas.");
                      setLoadingCloud(false);
                      return;
                    }
                    setVistaAdmin('materias');
                    setSession({
                      nombre: 'Administrador',
                      apellido: '',
                      email: userTrim,
                      usuario: userTrim,
                      password: adminPasswordInput,
                      tipo: 'admin'
                    });
                    setAdminPasswordInput('');
                    setIsAdminLogin(false);
                  } catch (err) {
                    alert("Hubo un error al validar las credenciales.");
                  } finally {
                    setLoadingCloud(false);
                  }
                }}
                className="space-y-3"
              >
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 mb-1 block">Usuario Administrador</label>
                  <input
                    type="text"
                    autoComplete="username"
                    placeholder="Usuario"
                    value={adminUsuarioInput}
                    onChange={(e) => setAdminUsuarioInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 mb-1 block">Clave</label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••••"
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingCloud}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  {loadingCloud ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-sky-400" />} Ingresar como Administrador
                </button>
                <button
                  type="button"
                  onClick={() => { setIsAdminLogin(false); setAdminPasswordInput(''); }}
                  className="w-full text-slate-600 hover:text-slate-900 text-xs font-semibold py-1"
                >
                  ← Volver al acceso de estudiantes
                </button>
              </form>
            ) : isRegistering ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500 mb-1 block">Nombre</label>
                    <input type="text" placeholder="Tu nombre" value={formNombre} onChange={(e) => setFormNombre(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-600" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500 mb-1 block">Apellido</label>
                    <input type="text" placeholder="Tu apellido" value={formApellido} onChange={(e) => setFormApellido(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-600" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500 mb-1 block">Correo electrónico</label>
                  <input type="email" placeholder="correo@filo.uba.ar" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-600" />
                </div>
                <button
                  onClick={async () => {
                    if (formNombre.trim() && formApellido.trim() && formEmail.trim()) {
                      setLoadingCloud(true);
                      try {
                        const { data: existente } = await supabase.from('estudiantes').select('*').eq('email', formEmail.trim()).maybeSingle();
                        if (existente) {
                          alert("⚠️ Este correo ya se encuentra registrado.");
                          setLoadingCloud(false);
                          return;
                        }
                        const avatarPorDefecto = AVATARES_ANTROPOLOGIA[4];
                        const datosVacios = { '2023': {}, '1985': {}, _avatar: avatarPorDefecto };
                        await supabase.from('estudiantes').insert([{
                          email: formEmail.trim(), nombre: formNombre.trim(), apellido: formApellido.trim(),
                          datos_academicos: datosVacios, avatar: avatarPorDefecto
                        }]);
                        setStudentData(datosVacios);
                        setAvatarActual(avatarPorDefecto);
                        setSession({ nombre: formNombre.trim(), apellido: formApellido.trim(), email: formEmail.trim(), tipo: 'registrado' });
                      } catch (e) {
                        alert("Hubo un error al registrarse.");
                      } finally { setLoadingCloud(false); }
                    } else { alert("Completa todos los campos."); }
                  }}
                  className="w-full bg-sky-800 hover:bg-sky-900 text-white font-bold text-xs py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  {loadingCloud && <Loader2 className="w-4 h-4 animate-spin" />} Crear Registro en la Nube
                </button>
                <button onClick={() => setIsRegistering(false)} className="w-full text-slate-600 hover:text-slate-900 text-xs font-semibold py-1">← Volver</button>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={async () => {
                    const emailInput = prompt("Ingrese su correo electrónico:");
                    if (emailInput && emailInput.trim()) {
                      setLoadingCloud(true);
                      try {
                        const { data } = await supabase.from('estudiantes').select('*').eq('email', emailInput.trim()).maybeSingle();
                        setLoadingCloud(false);
                        if (data) {
                          setSession({ nombre: data.nombre, apellido: data.apellido, email: data.email, tipo: 'registrado' });
                        } else { alert("❌ Correo no registrado."); }
                      } catch (err) { setLoadingCloud(false); }
                    }
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  {loadingCloud ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Ingresar con mi Correo
                </button>
                <button onClick={() => setIsRegistering(true)} className="w-full bg-white hover:bg-sky-50 text-sky-950 font-bold text-xs py-3 rounded-xl transition border border-sky-300">Registrarme por Primera Vez</button>
                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-sky-300"></div><span className="flex-shrink mx-4 text-sky-900 text-[10px] uppercase font-bold">O</span><div className="flex-grow border-t border-sky-300"></div>
                </div>
                <button onClick={() => { setSession({ nombre: 'Invitado', apellido: '', email: 'invitado@uba', tipo: 'invitado' }); }} className="w-full bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2">
                  <User className="w-4 h-4 text-sky-700" /> Continuar como Invitado
                </button>
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setIsAdminLogin(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-slate-900 transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-700" /> Ingreso Administrador
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const anioFiltroActivo = filtroSemAnioInput.trim() || (filtroSemAnio === 'todos' ? '' : filtroSemAnio);

  const seminariosFiltrados = seminariosOferta.filter((s) => {
    const matchAnio = !anioFiltroActivo || (s.anio || '').trim().toLowerCase() === anioFiltroActivo.toLowerCase();
    const matchCuatri = filtroSemCuatrimestre === 'todos' || (s.cuatrimestre || '') === filtroSemCuatrimestre;
    const qSem = busquedaSemAdmin.trim().toLowerCase();
    const codSem = (s.codigo || buscarCodigoPorNombreYCatedra(s.nombre, s.docente) || '').toLowerCase();
    const matchTexto =
      !qSem ||
      (s.nombre || '').toLowerCase().includes(qSem) ||
      codSem.includes(qSem) ||
      (s.docente || '').toLowerCase().includes(qSem);
    return matchAnio && matchCuatri && matchTexto;
  });

  if (session.tipo === 'admin') {
    const materiasFiltradasAdmin = materiasCatalogo.filter((m) => {
      const matchPlan = filtroAdminPlan === 'todos' || (m.plan || '') === filtroAdminPlan;
      const matchBloque = filtroAdminBloque === 'todos' || (m.bloque || '') === filtroAdminBloque;
      const q = busquedaAdminMateria.trim().toLowerCase();
      const codigoItem =
        m.codigo ||
        ((m.plan || '') === '2023' ? buscarCodigoPorNombreYCatedra(m.nombre, m.etapa || '') : '');
      const catedraItem = normalizarEtiquetaCatedra(
        m.etapa ||
        ((m.plan || '') === '2023' ? buscarCatedraPorCodigoONombre(codigoItem, m.nombre) : '') ||
        ''
      );
      const matchTexto =
        !q ||
        (m.nombre || '').toLowerCase().includes(q) ||
        codigoItem.toLowerCase().includes(q) ||
        catedraItem.toLowerCase().includes(q);
      return matchPlan && matchBloque && matchTexto;
    });

  const renderPanelAdminContenido = () => {
    switch (vistaAdmin) {
      case 'materias':
        return (
<>
                <form onSubmit={handleGuardarMateriaAdmin} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div>
                      <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-sky-600" />
                        {editandoMateriaId ? 'Editar Materia' : 'Agregar Nueva Materia al Catálogo'}
                      </h2>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Cargá materias reales (incluidas las electivas del CBC con su nombre concreto, no como "Materia Electiva 1/2"). Si tiene varias cátedras, cargá cada una con su cátedra y el mismo código.
                      </p>
                    </div>
                    {editandoMateriaId && (
                      <button
                        type="button"
                        onClick={limpiarFormularioMateriaAdmin}
                        className="text-xs font-bold text-slate-600 hover:text-slate-900 underline"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Código Oficial (opcional)</label>
                      <input
                        type="text"
                        placeholder="Ej: 17001 o código de cátedra/seminario"
                        value={matFormCodigo}
                        onChange={(e) => {
                          const valCodigo = e.target.value;
                          setMatFormCodigo(valCodigo);
                          if (!matFormCatedra.trim() && (valCodigo.trim() || matFormNombre.trim())) {
                            const autoCat = buscarCatedraPorCodigoONombre(valCodigo, matFormNombre);
                            if (autoCat) setMatFormCatedra(autoCat);
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Plan *</label>
                      <select
                        required
                        value={matFormPlan}
                        onChange={(e) => setMatFormPlan(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="2023">Plan 2023</option>
                        <option value="1985">Plan 1985</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Orientación</label>
                      <select
                        value={matFormOrientacion}
                        onChange={(e) => setMatFormOrientacion(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="comun">Común</option>
                        <option value="sociocultural">Sociocultural</option>
                        <option value="arqueologia">Arqueología</option>
                        <option value="profesorado">Profesorado</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Bloque *</label>
                      <select
                        required
                        value={matFormBloque}
                        onChange={(e) => setMatFormBloque(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="cbc">CBC</option>
                        <option value="cfg">CFG</option>
                        <option value="cfo">CFO / CFE</option>
                        <option value="tesis">Tesis</option>
                        <option value="idiomas">Idiomas</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Nombre de la Materia *</label>
                      <input
                        type="text"
                        required
                        placeholder="Nombre real de la materia (ej: Sociología, Semiología...)"
                        value={matFormNombre}
                        onChange={(e) => {
                          const valNombre = e.target.value;
                          setMatFormNombre(valNombre);
                          if (!matFormCodigo.trim() && valNombre.trim()) {
                            const autoCod = buscarCodigoPorNombreYCatedra(valNombre, matFormCatedra);
                            if (autoCod) setMatFormCodigo(autoCod);
                          }
                          if (!matFormCatedra.trim() && valNombre.trim()) {
                            const autoCat = buscarCatedraPorCodigoONombre(matFormCodigo, valNombre);
                            if (autoCat) setMatFormCatedra(autoCat);
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                        Cátedra
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Cátedra Hernández"
                        value={matFormCatedra}
                        onChange={(e) => setMatFormCatedra(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                      Área temática
                    </label>
                    <input
                      type="text"
                      list="areas-tematicas-admin-lista"
                      placeholder="Seleccioná o escribí un área temática (opcional)"
                      value={matFormAreaTematica}
                      onChange={(e) => setMatFormAreaTematica(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                    />
                    <datalist id="areas-tematicas-admin-lista">
                      {Object.keys(AREAS_TEMATICAS_SOCIOCULTURAL).map((area) => (
                        <option key={area} value={area} />
                      ))}
                    </datalist>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Duración</label>
                      <select
                        value={matFormDuracion}
                        onChange={(e) => setMatFormDuracion(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="cuatrimestral">Cuatrimestral</option>
                        <option value="anual">Anual</option>
                        <option value="verano">Verano</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Horas</label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        placeholder="96"
                        value={matFormHoras}
                        onChange={(e) => setMatFormHoras(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Régimen Predeterminado</label>
                      <select
                        value={matFormRegimen}
                        onChange={(e) => setMatFormRegimen(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      >
                        <option value="promocion">Promocional</option>
                        <option value="final">Examen Final</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-5">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matFormObligatoria}
                          onChange={(e) => setMatFormObligatoria(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-400"
                        />
                        Obligatoria
                      </label>
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={matFormActiva}
                          onChange={(e) => setMatFormActiva(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-400"
                        />
                        Activa
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={guardandoMateria}
                      className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm transition"
                    >
                      {guardandoMateria ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 text-sky-400" />}
                      {editandoMateriaId ? 'Guardar Cambios' : 'Guardar Materia'}
                    </button>
                  </div>
                </form>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h2 className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-sky-400" /> Materias Registradas ({materiasFiltradasAdmin.length})
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="Buscar nombre, código o cátedra..."
                        value={busquedaAdminMateria}
                        onChange={(e) => setBusquedaAdminMateria(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-1.5 outline-none"
                      />
                      <select
                        value={filtroAdminPlan}
                        onChange={(e) => setFiltroAdminPlan(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white text-xs font-semibold rounded-xl px-2.5 py-1.5 outline-none"
                      >
                        <option value="todos">Todos los planes</option>
                        <option value="2023">Plan 2023</option>
                        <option value="1985">Plan 1985</option>
                      </select>
                      <select
                        value={filtroAdminBloque}
                        onChange={(e) => setFiltroAdminBloque(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white text-xs font-semibold rounded-xl px-2.5 py-1.5 outline-none"
                      >
                        <option value="todos">Todos los bloques</option>
                        <option value="cbc">CBC</option>
                        <option value="cfg">CFG</option>
                        <option value="cfo">CFO / CFE</option>
                        <option value="tesis">Tesis</option>
                        <option value="idiomas">Idiomas</option>
                      </select>
                    </div>
                  </div>

                  {loadingMaterias ? (
                    <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Cargando materias...
                    </div>
                  ) : materiasFiltradasAdmin.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No hay materias cargadas que coincidan con el filtro actual.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {materiasFiltradasAdmin.map((m) => {
                        const meta = m?.metadata && typeof m.metadata === 'object' ? m.metadata : {};
                        const codigoMostrado =
                          (m.codigo || '').trim() ||
                          ((m.plan || '') === '2023' ? buscarCodigoPorNombreYCatedra(m.nombre, meta.catedra || m.etapa || '') : '');
                        const catedraMostrada = normalizarEtiquetaCatedra(
                          meta.catedra ||
                          m.etapa ||
                          ((m.plan || '') === '2023' ? buscarCatedraPorCodigoONombre(codigoMostrado, m.nombre) : '') ||
                          ''
                        );
                        const esSeminarioAdmin = (m.nombre || '').toLowerCase().includes('seminario');
                        const tipoBadgeAdmin = esSeminarioAdmin ? 'seminario' : (m.bloque || '');

                        return (
                          <div key={m.id} className="p-4 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {codigoMostrado && (
                                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md border ${getBadgeCodigoStyle(tipoBadgeAdmin)}`}>
                                    CÓD. {codigoMostrado}
                                  </span>
                                )}
                                <span
                                  style={
                                    String(m.plan) === '1985'
                                      ? { backgroundColor: '#fde68a', color: '#78350f', borderColor: '#f59e0b' }
                                      : { backgroundColor: '#bae6fd', color: '#0c4a6e', borderColor: '#38bdf8' }
                                  }
                                  className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                                    String(m.plan) === '1985'
                                      ? 'bg-amber-200 text-amber-950 border-amber-400'
                                      : 'bg-sky-200 text-sky-950 border-sky-400'
                                  }`}
                                >
                                  Plan {m.plan}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 uppercase">{m.bloque}</span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{m.orientacion}</span>
                                {(meta.areaTematica || meta.area_tematica) && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                                    Área: {meta.areaTematica || meta.area_tematica}
                                  </span>
                                )}
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">{m.duracion}</span>
                                {m.horas !== null && m.horas !== undefined && (
                                  <span className="text-[10px] font-bold text-slate-600">{m.horas} hs</span>
                                )}
                                {esEtiquetaElectivaGenerica(m.nombre) && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                                    Slot / Cupo (editar para poner materia real)
                                  </span>
                                )}
                                {m.activa === false && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800">Inactiva</span>
                                )}
                              </div>
                              <p className="text-sm font-bold text-slate-800">{m.nombre}</p>
                              {catedraMostrada && <p className="text-[11px] font-semibold text-sky-800">{catedraMostrada}</p>}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleIniciarEdicionMateriaAdmin(m)}
                                title="Editar materia"
                                className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEliminarMateriaAdmin(m)}
                                title="Eliminar materia"
                                className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
        );
      case 'seminarios':
        return (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Bookmark className="w-5 h-5 text-sky-600" /> Administración del Catálogo de Seminarios
                  </h2>
                </div>

                <form onSubmit={handleAgregarSeminarioManualACatalogo} className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase text-sky-900">
                      {editandoSemId ? 'Editando seminario del catálogo' : 'Agregar seminario al catálogo'}
                    </p>
                    {editandoSemId && (
                      <button
                        type="button"
                        onClick={limpiarFormularioSeminario}
                        className="text-[11px] font-bold text-slate-600 hover:text-slate-900 underline"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Nombre del seminario *"
                      value={nuevoSemNombre}
                      onChange={(e) => setNuevoSemNombre(e.target.value)}
                      className="sm:col-span-2 bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Código (opcional)"
                      value={nuevoSemCodigo}
                      onChange={(e) => setNuevoSemCodigo(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                    />
                    <select
                      required
                      value={nuevoSemTipo}
                      onChange={(e) => setNuevoSemTipo(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value="sociocultural">Sociocultural</option>
                      <option value="arqueologia">Arqueología</option>
                      <option value="ambas">Ambas</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      required
                      value={nuevoSemAnio}
                      onChange={(e) => setNuevoSemAnio(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                    >
                      {ANIOS_OPCIONES.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                    <select
                      required
                      value={nuevoSemCuatrimestre}
                      onChange={(e) => setNuevoSemCuatrimestre(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value="1° Cuatrimestre">1° Cuatrimestre</option>
                      <option value="2° Cuatrimestre">2° Cuatrimestre</option>
                      <option value="Anual">Anual</option>
                      <option value="Verano">Verano</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Docente / Cátedra 1 *"
                      value={nuevoSemDocente1}
                      onChange={(e) => setNuevoSemDocente1(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Docente / Cátedra 2 (opcional)"
                      value={nuevoSemDocente2}
                      onChange={(e) => setNuevoSemDocente2(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Docente / Cátedra 3 (opcional)"
                      value={nuevoSemDocente3}
                      onChange={(e) => setNuevoSemDocente3(e.target.value)}
                      className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold text-sky-950 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={nuevoSemEsPst}
                        onChange={(e) => setNuevoSemEsPst(e.target.checked)}
                        className="w-4 h-4 rounded border-sky-400 text-sky-700 focus:ring-sky-500"
                      />
                      Es un PST (Práctica Socioeducativa Territorializada)
                    </label>
                    <div className="flex items-center gap-2">
                      {editandoSemId && (
                        <button
                          type="button"
                          onClick={limpiarFormularioSeminario}
                          className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-lg transition"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition shrink-0"
                      >
                        {editandoSemId ? <><Check className="w-4 h-4" /> Guardar Cambios</> : <><Plus className="w-4 h-4" /> Guardar en Catálogo</>}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-2.5 bg-slate-100 p-3 rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      placeholder="Buscar seminario por nombre, código o docente..."
                      value={busquedaSemAdmin}
                      onChange={(e) => setBusquedaSemAdmin(e.target.value)}
                      className="flex-1 min-w-[220px] bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    {busquedaSemAdmin && (
                      <button
                        type="button"
                        onClick={() => setBusquedaSemAdmin('')}
                        className="text-[11px] font-bold text-slate-600 hover:text-slate-900 px-2 py-1"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-slate-600">Año:</span>
                    {['2026', '2025', '2024'].map((yr) => {
                      const activo = !filtroSemAnioInput.trim() && filtroSemAnio === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => {
                            setFiltroSemAnioInput('');
                            setFiltroSemAnio(activo ? 'todos' : yr);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                            activo
                              ? 'bg-sky-700 text-white border-sky-800 shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setFiltroSemAnioInput('');
                        setFiltroSemAnio('todos');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                        !filtroSemAnioInput.trim() && filtroSemAnio === 'todos'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Todos
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Otro año..."
                      value={filtroSemAnioInput}
                      onChange={(e) => {
                        setFiltroSemAnioInput(e.target.value);
                        if (e.target.value.trim()) setFiltroSemAnio('todos');
                      }}
                      className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-slate-600 mr-1">Cuatrimestre:</span>
                    {[
                      { value: 'todos', label: 'Todos' },
                      { value: '1° Cuatrimestre', label: '1er cuatrimestre' },
                      { value: '2° Cuatrimestre', label: '2do cuatrimestre' },
                      { value: 'Anual', label: 'Anual' },
                      { value: 'Verano', label: 'Verano' }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFiltroSemCuatrimestre(opt.value)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                          filtroSemCuatrimestre === opt.value
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {seminariosFiltrados.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      No hay seminarios que coincidan con el filtro actual.
                    </div>
                  ) : (
                    seminariosFiltrados.map((s) => {
                      const codigoSemAdmin = s.codigo || buscarCodigoPorNombreYCatedra(s.nombre, s.docente) || '';
                      return (
                        <div key={s.id} className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border gap-3 ${editandoSemId === s.id ? 'bg-sky-50 border-sky-400' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${getClaseEtiquetaOrientacion(s.tipo)}`}>
                                {getEtiquetaOrientacion(s.tipo)}
                              </span>
                              {esSeminarioPst(s) && (
                                <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                                  PST
                                </span>
                              )}
                              {codigoSemAdmin && (
                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${getBadgeCodigoStyle('seminario')}`}>
                                  CÓD. {codigoSemAdmin}
                                </span>
                              )}
                              {(s.anio || s.cuatrimestre) && (
                                <span className="text-[9px] font-semibold text-slate-500">
                                  {[s.anio, s.cuatrimestre].filter(Boolean).join(' · ')}
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-slate-800 text-xs mt-1">{s.nombre}</p>
                            <p className="text-[11px] text-slate-500">{s.docente}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button type="button" onClick={() => handleIniciarEdicionSeminario(s)} title="Editar seminario" className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl transition">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => handleEliminarSeminarioCatalogo(s)} title="Eliminar del catálogo" className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
        );
      case 'reportes':
        const ahoraMs = Date.now();
              const msPorDia = 1000 * 60 * 60 * 24;

              const obtenerResumenEstudiante = (est) => {
                const datos = est?.datos_academicos && typeof est.datos_academicos === 'object' ? est.datos_academicos : {};
                const planKey = est?.plan_actual === '1985' ? '1985' : '2023';
                const orientKey = (est?.orientacion_actual || 'sociocultural').toLowerCase();
                const planMap = datos[planKey] && typeof datos[planKey] === 'object' ? datos[planKey] : {};

                let aprobadas = 0;
                let regularizadas = 0;
                let cursando = 0;
                let favoritas = 0;
                let tieneActividadTesis = false;
                let totalCargadas = 0;

                Object.entries(planMap).forEach(([k, v]) => {
                  if (k.startsWith('_') || !v || typeof v !== 'object') return;
                  totalCargadas++;
                  if (v.favorita) favoritas++;
                  if (v.estado === 'aprobada') aprobadas++;
                  else if (v.estado === 'regularizada') regularizadas++;
                  else if (v.estado === 'cursando') cursando++;
                  if (k.toLowerCase().includes('tesis') && (v.estado === 'cursando' || v.estado === 'regularizada' || v.estado === 'aprobada' || v.inscripcionAprobadaFecha)) {
                    tieneActividadTesis = true;
                  }
                });

                const denomMaterias = planKey === '1985' ? 30 : orientKey === 'profesorado' ? 28 : 30;
                const pctAvance = Math.min(100, Math.round((aprobadas / denomMaterias) * 100));

                const actDate = est?.actualizado_en ? new Date(est.actualizado_en).getTime() : null;
                const diasDesdeAct = actDate && !Number.isNaN(actDate) ? Math.floor((ahoraMs - actDate) / msPorDia) : null;

                return {
                  email: est?.email || '',
                  nombre: `${est?.nombre || ''} ${est?.apellido || ''}`.trim() || 'Sin nombre',
                  plan: planKey,
                  orientacion: orientKey,
                  aprobadas,
                  regularizadas,
                  cursando,
                  favoritas,
                  totalCargadas,
                  pctAvance,
                  tieneActividadTesis,
                  diasDesdeAct,
                  actualizadoEn: est?.actualizado_en || ''
                };
              };

              const resumenes = estudiantesAdmin.map(obtenerResumenEstudiante);
              const totalEst = resumenes.length;
              const activos7 = resumenes.filter((r) => r.diasDesdeAct !== null && r.diasDesdeAct <= 7).length;
              const activos30 = resumenes.filter((r) => r.diasDesdeAct !== null && r.diasDesdeAct <= 30).length;
              const sinActividad = resumenes.filter((r) => r.totalCargadas === 0).length;
              const promedioAvance = totalEst > 0 ? Math.round(resumenes.reduce((a, b) => a + b.pctAvance, 0) / totalEst) : 0;
              const enEtapaTesis = resumenes.filter((r) => r.tieneActividadTesis).length;

              const plan2023 = resumenes.filter((r) => r.plan === '2023').length;
              const plan1985 = resumenes.filter((r) => r.plan === '1985').length;

              const oriSocio = resumenes.filter((r) => r.orientacion === 'sociocultural').length;
              const oriArq = resumenes.filter((r) => r.orientacion === 'arqueologia').length;
              const oriProf = resumenes.filter((r) => r.orientacion === 'profesorado').length;

              const tramosAvance = [
                { label: '0% – 25%', count: resumenes.filter((r) => r.pctAvance <= 25).length, color: 'bg-slate-400' },
                { label: '26% – 50%', count: resumenes.filter((r) => r.pctAvance > 25 && r.pctAvance <= 50).length, color: 'bg-sky-500' },
                { label: '51% – 75%', count: resumenes.filter((r) => r.pctAvance > 50 && r.pctAvance <= 75).length, color: 'bg-indigo-500' },
                { label: '76% – 99%', count: resumenes.filter((r) => r.pctAvance > 75 && r.pctAvance < 100).length, color: 'bg-amber-500' },
                { label: '100% (Egresadx)', count: resumenes.filter((r) => r.pctAvance >= 100).length, color: 'bg-emerald-500' }
              ];

              const pctBar = (n) => (totalEst > 0 ? Math.round((n / totalEst) * 100) : 0);

              const exportarCSVReportes = () => {
                const headers = ['Nombre', 'Email', 'Plan', 'Orientacion', 'Aprobadas', 'Regularizadas', 'Cursando', 'Avance_Pct_Est', 'Tesis_Activa', 'Ultima_Actualizacion'];
                const rows = resumenes.map((r) => [
                  `"${r.nombre.replace(/"/g, '""')}"`,
                  `"${r.email.replace(/"/g, '""')}"`,
                  r.plan,
                  r.orientacion,
                  r.aprobadas,
                  r.regularizadas,
                  r.cursando,
                  r.pctAvance,
                  r.tieneActividadTesis ? 'Si' : 'No',
                  r.actualizadoEn ? new Date(r.actualizadoEn).toISOString() : ''
                ]);
                const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `reporte-estudiantes-antropologia-${new Date().toISOString().slice(0, 10)}.csv`;
                link.click();
                URL.revokeObjectURL(url);
              };

              return (
                <div className="space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div>
                      <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <Award className="w-5 h-5 text-sky-600" /> Reportes y Estadísticas (Solo Administrador)
                      </h2>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Resumen agregado sobre {totalEst} estudiantes registrados en la base de datos.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cargarEstudiantesAdmin}
                        className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-2 rounded-xl transition"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingEstudiantesAdmin ? 'animate-spin' : ''}`} /> Actualizar
                      </button>
                      <button
                        type="button"
                        onClick={exportarCSVReportes}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Exportar CSV
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-slate-500">Registrados</span>
                      <p className="text-2xl font-black text-slate-900 mt-1">{totalEst}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-emerald-700">Activos (7 días)</span>
                      <p className="text-2xl font-black text-emerald-900 mt-1">{activos7}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-sky-700">Activos (30 días)</span>
                      <p className="text-2xl font-black text-sky-900 mt-1">{activos30}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-indigo-700">Avance promedio</span>
                      <p className="text-2xl font-black text-indigo-900 mt-1">{promedioAvance}%</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-amber-700">En Tesis / Sin carga</span>
                      <p className="text-2xl font-black text-amber-900 mt-1">{enEtapaTesis} <span className="text-xs font-bold text-slate-400">/ {sinActividad}</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                      <h3 className="text-xs font-black uppercase text-slate-700">Distribución por Plan</h3>
                      {[
                        { label: 'Plan 2023', count: plan2023, color: 'bg-sky-600' },
                        { label: 'Plan 1985', count: plan1985, color: 'bg-amber-500' }
                      ].map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-slate-700">
                            <span>{item.label}</span>
                            <span>{item.count} ({pctBar(item.count)}%)</span>
                          </div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div style={{ width: `${pctBar(item.count)}%` }} className={`h-full ${item.color}`} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                      <h3 className="text-xs font-black uppercase text-slate-700">Distribución por Orientación</h3>
                      {[
                        { label: 'Sociocultural', count: oriSocio, color: 'bg-sky-600' },
                        { label: 'Arqueología', count: oriArq, color: 'bg-amber-500' },
                        { label: 'Profesorado', count: oriProf, color: 'bg-emerald-600' }
                      ].map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-slate-700">
                            <span>{item.label}</span>
                            <span>{item.count} ({pctBar(item.count)}%)</span>
                          </div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div style={{ width: `${pctBar(item.count)}%` }} className={`h-full ${item.color}`} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 shadow-2xs">
                      <h3 className="text-xs font-black uppercase text-slate-700">Tramos de Avance (Estimado)</h3>
                      {tramosAvance.map((t) => (
                        <div key={t.label} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold text-slate-700">
                            <span>{t.label}</span>
                            <span>{t.count} ({pctBar(t.count)}%)</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div style={{ width: `${pctBar(t.count)}%` }} className={`h-full ${t.color}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
      case 'estudiantes':
      default:
        const qEst = busquedaEstudianteAdmin.trim().toLowerCase();
              const filtradosEst = estudiantesAdmin.filter((est) => {
                if (!qEst) return true;
                const full = `${est.nombre || ''} ${est.apellido || ''} ${est.email || ''} ${est.plan_actual || ''} ${est.orientacion_actual || ''}`.toLowerCase();
                return full.includes(qEst);
              });

              const conPlan2023 = estudiantesAdmin.filter((e) => (e.plan_actual || '2023') === '2023').length;
              const conPlan1985 = estudiantesAdmin.filter((e) => e.plan_actual === '1985').length;

              const contarAprobadasEst = (est) => {
                const datos = est?.datos_academicos && typeof est.datos_academicos === 'object' ? est.datos_academicos : {};
                const planKey = est?.plan_actual || '2023';
                const planMap = datos[planKey] && typeof datos[planKey] === 'object' ? datos[planKey] : {};
                return Object.values(planMap).filter((m) => m && m.estado === 'aprobada').length;
              };

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-slate-500">Total Registrados</span>
                      <p className="text-2xl font-black text-slate-900 mt-1">{estudiantesAdmin.length}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-sky-700">Plan 2023</span>
                      <p className="text-2xl font-black text-sky-900 mt-1">{conPlan2023}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-amber-700">Plan 1985</span>
                      <p className="text-2xl font-black text-amber-900 mt-1">{conPlan1985}</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h2 className="text-sm font-bold uppercase tracking-wide flex items-center gap-2">
                        <Users className="w-4 h-4 text-sky-400" /> Estudiantes Registrados ({filtradosEst.length})
                      </h2>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Buscar nombre, correo, plan..."
                          value={busquedaEstudianteAdmin}
                          onChange={(e) => setBusquedaEstudianteAdmin(e.target.value)}
                          className="bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-1.5 outline-none"
                        />
                        <button
                          type="button"
                          onClick={cargarEstudiantesAdmin}
                          className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 text-xs font-bold px-3 py-1.5 rounded-xl transition"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingEstudiantesAdmin ? 'animate-spin' : ''}`} /> Actualizar
                        </button>
                      </div>
                    </div>

                    {loadingEstudiantesAdmin ? (
                      <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-sky-600" /> Cargando estudiantes...
                      </div>
                    ) : filtradosEst.length === 0 ? (
                      <div className="p-8 text-center text-xs text-slate-400">
                        No hay estudiantes que coincidan con la búsqueda.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {filtradosEst.map((est) => {
                          const aprobEst = contarAprobadasEst(est);
                          const fechaAct = est.actualizado_en
                            ? new Date(est.actualizado_en).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
                            : '—';
                          return (
                            <div key={est.email} className="p-4 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-bold text-slate-900">
                                    {est.nombre} {est.apellido}
                                  </span>
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200">
                                    Plan {est.plan_actual || '2023'}
                                  </span>
                                  {est.orientacion_actual && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                                      {est.orientacion_actual}
                                    </span>
                                  )}
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                    {aprobEst} aprobadas
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500">{est.email} · Última act.: {fechaAct}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEstudianteDetalleAdmin(est)}
                                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition"
                                >
                                  Ver detalle
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEliminarEstudianteAdmin(est)}
                                  title="Eliminar estudiante"
                                  className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {estudianteDetalleAdmin && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b pb-3">
                          <div>
                            <h3 className="text-base font-black text-slate-900">
                              {estudianteDetalleAdmin.nombre} {estudianteDetalleAdmin.apellido}
                            </h3>
                            <p className="text-xs text-slate-500">{estudianteDetalleAdmin.email}</p>
                          </div>
                          <button onClick={() => setEstudianteDetalleAdmin(null)} className="text-slate-400 font-bold text-xl">×</button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Plan</span>
                            <strong className="text-slate-900">{estudianteDetalleAdmin.plan_actual || '2023'}</strong>
                          </div>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Orientación</span>
                            <strong className="text-slate-900 capitalize">{estudianteDetalleAdmin.orientacion_actual || 'sociocultural'}</strong>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Materias registradas por plan</span>
                          {['2023', '1985'].map((pKey) => {
                            const mapa = estudianteDetalleAdmin?.datos_academicos?.[pKey] || {};
                            const entries = Object.entries(mapa).filter(([k]) => !k.startsWith('_'));
                            const aprob = entries.filter(([, v]) => v?.estado === 'aprobada').length;
                            const curs = entries.filter(([, v]) => v?.estado === 'cursando').length;
                            const reg = entries.filter(([, v]) => v?.estado === 'regularizada').length;
                            return (
                              <div key={pKey} className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                                <span className="font-bold text-slate-800">Plan {pKey}</span>
                                <span className="text-slate-600">{aprob} aprob. · {reg} reg. · {curs} curs.</span>
                              </div>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => setEstudianteDetalleAdmin(null)}
                          className="w-full bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl"
                        >
                          Cerrar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
    }
  };

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 flex flex-col justify-between">
        <div>
          {toastMessage && (
            <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-500 flex items-center gap-3 animate-bounce">
              <Sparkles className="w-5 h-5 text-sky-400 shrink-0" /><p className="text-xs font-bold">{toastMessage}</p>
            </div>
          )}

          <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <PinoIcon color="#ffffff" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-sky-400 font-bold">UBA · FFyL</span>
                    <span className="bg-emerald-900/70 text-emerald-200 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1 font-bold">
                      <ShieldCheck className="w-3 h-3" /> Panel Administrador
                    </span>
                  </div>
                  <h1 className="text-lg font-black tracking-tight">
                    {vistaAdmin === 'materias' ? 'Catálogo de Materias' : vistaAdmin === 'seminarios' ? 'Catálogo de Seminarios' : vistaAdmin === 'reportes' ? 'Reportes y Estadísticas' : 'Gestión de Estudiantes'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-300 font-semibold">Usuario: <strong>{session.usuario}</strong></span>
                <button
                  onClick={() => { limpiarFormularioMateriaAdmin(); limpiarFormularioSeminario(); setSession(null); }}
                  className="flex items-center gap-1 bg-red-700/80 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl transition shadow-sm"
                >
                  <LogOut className="w-3.5 h-3.5" /> Salir
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setVistaAdmin('materias')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  vistaAdmin === 'materias'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4 text-sky-400" /> Catálogo de Materias ({materiasCatalogo.length})
              </button>
              <button
                type="button"
                onClick={() => setVistaAdmin('seminarios')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  vistaAdmin === 'seminarios'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Bookmark className="w-4 h-4 text-sky-400" /> Catálogo de Seminarios ({seminariosOferta.length})
              </button>
              <button
                type="button"
                onClick={() => { setVistaAdmin('estudiantes'); cargarEstudiantesAdmin(); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  vistaAdmin === 'estudiantes'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Users className="w-4 h-4 text-sky-400" /> Estudiantes ({estudiantesAdmin.length})
              </button>
              <button
                type="button"
                onClick={() => { setVistaAdmin('reportes'); cargarEstudiantesAdmin(); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  vistaAdmin === 'reportes'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Award className="w-4 h-4 text-sky-400" /> Reportes
              </button>
            </div>

{renderPanelAdminContenido()}
          </main>
        </div>

        <footer className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-200 text-xs text-slate-500">
          Panel de administración de catálogos · Ciencias Antropológicas · FFyL UBA.
        </footer>
      </div>
    );
  }

  if (vistaEspiritu && session?.tipo !== 'admin') {
    const planObjEsp = PLANS_DATA[selectedPlan] || PLANS_DATA['2023'];
    const orientObjEsp = planObjEsp?.orientaciones?.[selectedOrientation] || planObjEsp?.orientaciones?.['sociocultural'];
    const planStateEsp = studentData[selectedPlan] || {};
    const materiasParaEspiritu = [
      ...(planObjEsp?.cbc || []),
      ...(planObjEsp?.cfg || []),
      ...(orientObjEsp?.cfo || [])
    ].map((m) => ({
      ...m,
      estado: planStateEsp[m.id]?.estado || 'pendiente'
    }));

    const sesionesGuardadas = Array.isArray(studentData?._sesionesEstudio)
      ? studentData._sesionesEstudio
      : undefined;

    const userKeyEsp =
      session?.tipo === 'registrado' && session?.email
        ? session.email.trim().toLowerCase()
        : 'invitado';

    return (
      <EspirituCientifico
        key={`${session?.tipo || 'guest'}-${userKeyEsp}`}
        userKey={userKeyEsp}
        materias={materiasParaEspiritu}
        sesionesIniciales={sesionesGuardadas || []}
        onGuardarSesiones={(nuevasSesiones) => {
          setStudentData((prev) => {
            const updated = {
              ...prev,
              _sesionesEstudio: nuevasSesiones
            };
            guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
            return updated;
          });
        }}
        onVolver={() => setVistaEspiritu(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 flex flex-col justify-between">
      <div>
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-sky-500 flex items-center gap-3 animate-bounce">
            <Sparkles className="w-5 h-5 text-sky-400 shrink-0" /><p className="text-xs font-bold">{toastMessage}</p>
          </div>
        )}

        <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <PinoIcon color="#ffffff" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-sky-400 font-bold">UBA · FFyL</span>
                  <span className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded-full border border-slate-700">
                    {session.tipo === 'registrado' ? 'Verificado en Nube' : 'Modo Invitado'}
                  </span>
                </div>
                <h1 className="text-lg font-black tracking-tight">Ciencias Antropológicas</h1>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap justify-center">
              <button onClick={() => setShowDonateModal(true)} className="flex items-center gap-1.5 bg-sky-500/25 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40 px-3 py-1.5 rounded-xl text-xs font-bold transition">
              Invitame un mate 🧉
              </button>

              {session.tipo === 'invitado' ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => setSession(null)} className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 px-3.5 py-1.5 rounded-xl text-xs font-extrabold shadow-sm transition animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" /> Registrate
                  </button>
                  <button onClick={() => setSession(null)} className="flex items-center gap-1 bg-red-700/80 hover:bg-red-700 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl transition shadow-sm">
                    <LogOut className="w-3.5 h-3.5" /> Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700">
                  <div onClick={() => setShowAvatarModal(true)} className="relative group cursor-pointer" title="Cambiar avatar">
                    {avatarActual?.img ? (
                      <img src={avatarActual.img} alt={avatarActual.nombre} className="w-8 h-8 rounded-full object-cover border-2 border-sky-400 shadow-sm" />
                    ) : (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-sky-950 bg-sky-300 border-2 border-sky-400">{session.nombre[0]}</div>
                    )}
                    <div className="absolute inset-0 bg-slate-900/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><Camera className="w-3.5 h-3.5 text-white" /></div>
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white leading-tight flex items-center gap-1.5">
                      {session.nombre} {session.apellido}
                      <span className="text-[10px] text-sky-300 font-normal">({avatarActual ? avatarActual.nombre.split(' ')[0] : ''})</span>
                    </p>
                    <p className="text-[10px] text-slate-400">{session.email}</p>
                  </div>
                  <button onClick={() => { setSession(null); }} className="flex items-center gap-1 bg-red-700/80 hover:bg-red-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition ml-2 shadow-sm">
                    <LogOut className="w-3.5 h-3.5" /> Salir
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Plan:</span>
                <select
                  value={selectedPlan}
                  onChange={(e) => {
                    const nuevoP = e.target.value;
                    setSelectedPlan(nuevoP);
                    if (nuevoP !== '1985' && activeBlock === 'cfe') {
                      setActiveBlock('cbc');
                    }
                    guardarDatosNube(studentData, avatarActual, nuevoP, selectedOrientation);
                  }}
                  className="bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none"
                >
                  {Object.entries(PLANS_DATA).map(([key, p]) => (<option key={key} value={key}>{p.name}</option>))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Orientación:</span>
                <select
                  value={selectedOrientation}
                  onChange={(e) => {
                    const nuevaO = e.target.value;
                    setSelectedOrientation(nuevaO);
                    if (nuevaO === 'profesorado' && activeBlock === 'tesis') {
                      setActiveBlock('cbc');
                    }
                    if (nuevaO !== 'profesorado' && activeBlock === 'cfe') {
                      setActiveBlock('cbc');
                    }
                    guardarDatosNube(studentData, avatarActual, selectedPlan, nuevaO);
                  }}
                  className="bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none"
                >
                  <option value="sociocultural">Licenciatura - Sociocultural</option>
                  <option value="arqueologia">Licenciatura - Arqueología</option>
                  {(selectedPlan === '2023' || selectedPlan === '1985') && <option value="profesorado">Profesorado en Cs. Antropológicas</option>}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => setShowShareModal(true)} className="flex items-center gap-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition">
                <Share2 className="w-3.5 h-3.5" /> Compartir Historia ({porcentajeAvance}%)
              </button>
              <button onClick={() => setShowSeminarioModal(true)} className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition">
                <Bookmark className="w-3.5 h-3.5" /> Catálogo Seminarios ({seminariosOferta.length})
              </button>
              <button onClick={() => setVistaEspiritu(true)} className="flex items-center gap-1.5 bg-gradient-to-r from-fuchsia-600 to-cyan-600 hover:from-fuchsia-500 hover:to-cyan-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-sm transition">
                <Sparkles className="w-3.5 h-3.5" /> Formación del espíritu científico
              </button>
            </div>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <DonutChart
                total={currentMateriasAll.length}
                aprobadas={aprobadasCount}
                regularizadas={regularizadasCount}
                cursando={cursandoCount}
                pendientes={pendientesCount}
                porcentaje={porcentajeAvance}
                horasAprobadas={horasAprobadas}
                horasTotales={denominadorHoras}
              />
            </div>

            <div className="lg:col-span-3 bg-gradient-to-br from-sky-900 to-slate-900 text-white p-5 rounded-2xl shadow-md flex flex-col justify-between border border-sky-950">
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] uppercase tracking-wider text-sky-300 font-bold flex items-center gap-1.5"><Award className="w-4 h-4 text-sky-400" /> Promedio UBA</span>
                  <span className="bg-sky-800/80 text-sky-200 text-[10px] px-2 py-0.5 rounded-full font-semibold">con aplazos</span>
                </div>
                
                <div className="flex items-baseline gap-1.5 my-0.5">
                  <span className="text-6xl font-black tracking-tight text-white">{promedioGeneralUBA}</span>
                  <span className="text-base font-bold text-sky-300">/ 10</span>
                </div>
                
                <div className="mt-1.5 bg-sky-950/80 border border-sky-400/30 rounded-xl p-2 text-[10px] text-sky-100 leading-snug flex items-start gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5 fill-rose-400" />
                  <span>El promedio no te define, tranquilx. Vos solo seguí esforzándote que tiempo para mejorar, siempre hay.</span>
                </div>
              </div>

              <button onClick={() => setShowShareModal(true)} className="w-full mt-2.5 bg-white/10 hover:bg-white/20 text-sky-100 border border-sky-400/30 text-[11px] font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-300" /> Tarjeta IG / WhatsApp
              </button>
            </div>

            <div className="lg:col-span-3 bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-black text-slate-700 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-500" /> Podio de Notas (Top 3)
                </span>
                <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> {favoritasCount} favs
                </span>
              </div>

              <div className="space-y-2">
                {podioTop3.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">Aún no hay notas cargadas</p>
                ) : (
                  podioTop3.map((item, idx) => {
                    const medallas = ['🥇', '🥈', '🥉'];
                    const coloresBorde = ['border-amber-300 bg-amber-50/50', 'border-slate-300 bg-slate-50', 'border-amber-700/30 bg-amber-950/5'];
                    return (
                      <div key={idx} className={`border rounded-xl p-2 flex items-center justify-between gap-2 ${coloresBorde[idx]}`}>
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-sm shrink-0">{medallas[idx]}</span>
                          <p className="text-[11px] font-bold text-slate-800 truncate" title={item.name}>{item.name}</p>
                        </div>
                        <span className="text-xs font-black px-2 py-0.5 bg-white rounded-md border shadow-2xs shrink-0 text-slate-900">
                          {item.nota}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cbc'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cbc' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> CBC</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cfg'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cfg' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> CFG</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cfo'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cfo' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> {etiquetaBloqueEspecifico}</button>
              {esProfesorado1985 && (
                <button onClick={() => { setOnlyFavorites(false); setActiveBlock('cfe'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'cfe' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> CFE</button>
              )}
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('electivas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'electivas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Electivas / Seminarios</button>
              {selectedOrientation !== 'profesorado' && (
                <button onClick={() => { setOnlyFavorites(false); setActiveBlock('tesis'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'tesis' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Tesis</button>
              )}
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('idiomas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'idiomas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Idiomas</button>
            </div>
            <button onClick={() => setOnlyFavorites(prev => !prev)} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border ${onlyFavorites ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-950' : 'fill-amber-400 text-amber-500'}`} /> Mis Favoritas ({favoritasCount})
            </button>
          </div>

{!onlyFavorites && activeBlock === 'tesis' && selectedOrientation !== 'profesorado' ? (() => {
              const nowTesis = new Date();
              const todayTesisISO = `${nowTesis.getFullYear()}-${String(nowTesis.getMonth() + 1).padStart(2, '0')}-${String(nowTesis.getDate()).padStart(2, '0')}`;

              const formatDateTesisAR = (dateStr) => {
                if (!dateStr) return '—';
                const [y, m, d] = dateStr.split('-').map(Number);
                if (!y || !m || !d) return '—';
                const date = new Date(y, m - 1, d);
                return date.toLocaleDateString('es-AR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                });
              };

              const addMonthsTesisISO = (dateStr, monthsToAdd) => {
                if (!dateStr) return '';
                const [y, m, d] = dateStr.split('-').map(Number);
                const date = new Date(y, m - 1 + monthsToAdd, d);
                return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              };

              const addDaysTesisISO = (dateStr, daysToAdd) => {
                if (!dateStr) return '';
                const [y, m, d] = dateStr.split('-').map(Number);
                const date = new Date(y, m - 1, d + daysToAdd);
                return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
              };

              const diffDaysTesis = (startStr, endStr) => {
                const [y1, m1, d1] = startStr.split('-').map(Number);
                const [y2, m2, d2] = endStr.split('-').map(Number);
                const t1 = new Date(y1, m1 - 1, d1).setHours(0, 0, 0, 0);
                const t2 = new Date(y2, m2 - 1, d2).setHours(0, 0, 0, 0);
                return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
              };

              const tesisMateriasBase = getTesisMaterias();
              const tesisMatRef = tesisMateriasBase[0] || { id: 'tesis-licenciatura' };
              const rawSt = studentData[selectedPlan]?.[tesisMatRef.id] || {};
              const defaultStartTesis = addMonthsTesisISO(todayTesisISO, -8);

              const tesisLimpiada = Boolean(rawSt.tesisLimpiada);

              const stTesis = {
                inscripcionAprobadaFecha:
                  rawSt.inscripcionAprobadaFecha !== undefined
                    ? rawSt.inscripcionAprobadaFecha
                    : (tesisLimpiada ? '' : defaultStartTesis),
                prorrogaActiva: Boolean(rawSt.prorrogaActiva),
                prorrogaMeses: rawSt.prorrogaMeses !== undefined ? Number(rawSt.prorrogaMeses) : (tesisLimpiada ? 0 : 6),
                tesisEntregada: Boolean(rawSt.tesisEntregada),
                fechaEntrega: rawSt.fechaEntrega || '',
                fechaDefensa: rawSt.fechaDefensa || '',
                notaFinal: rawSt.notaFinal || '',
                tituloPropuesto:
                  rawSt.tituloPropuesto !== undefined
                    ? rawSt.tituloPropuesto
                    : (tesisLimpiada ? '' : 'Memorias territoriales y prácticas comunitarias en el borde urbano'),
                orientacion: selectedOrientation === 'arqueologia' ? 'Arqueológica' : 'Sociocultural',
                directorNombre:
                  rawSt.directorNombre !== undefined
                    ? rawSt.directorNombre
                    : (tesisLimpiada ? '' : 'Dra. Mariana Salgado'),
                directorCategoria:
                  rawSt.directorCategoria || (tesisLimpiada ? '' : 'Investigadora CONICET / Prof. Adjunta'),
                codirectorNombre: rawSt.codirectorNombre || '',
                expedienteTAD:
                  rawSt.expedienteTAD !== undefined
                    ? rawSt.expedienteTAD
                    : (tesisLimpiada ? '' : 'EX-2026-01482910-UBA-DME#FFYL'),
                reqCBCy20Materias:
                  rawSt.reqCBCy20Materias !== undefined ? Boolean(rawSt.reqCBCy20Materias) : !tesisLimpiada,
                reqCertificadoCBC:
                  rawSt.reqCertificadoCBC !== undefined ? Boolean(rawSt.reqCertificadoCBC) : !tesisLimpiada,
                reqCensoActualizado:
                  rawSt.reqCensoActualizado !== undefined ? Boolean(rawSt.reqCensoActualizado) : !tesisLimpiada,
                reqNotaInscripcionTAD:
                  rawSt.reqNotaInscripcionTAD !== undefined ? Boolean(rawSt.reqNotaInscripcionTAD) : !tesisLimpiada,
                paginasEscritas:
                  rawSt.paginasEscritas !== undefined ? Number(rawSt.paginasEscritas) : (tesisLimpiada ? 0 : 34),
                paginasObjetivo:
                  rawSt.paginasObjetivo !== undefined ? Number(rawSt.paginasObjetivo) : (tesisLimpiada ? 0 : 60),
                fmtTimes12: rawSt.fmtTimes12 !== undefined ? Boolean(rawSt.fmtTimes12) : !tesisLimpiada,
                fmtInterlineado15:
                  rawSt.fmtInterlineado15 !== undefined ? Boolean(rawSt.fmtInterlineado15) : !tesisLimpiada,
                fmtMargenes3cm:
                  rawSt.fmtMargenes3cm !== undefined ? Boolean(rawSt.fmtMargenes3cm) : !tesisLimpiada,
                fmtEstructuraCompleta: Boolean(rawSt.fmtEstructuraCompleta),
                reqTotalidadPlanAprobado: Boolean(rawSt.reqTotalidadPlanAprobado),
                tadNota3Temas: Boolean(rawSt.tadNota3Temas),
                tadDDJJ: Boolean(rawSt.tadDDJJ),
                tadPdfFinal: Boolean(rawSt.tadPdfFinal),
                jurado1:
                  rawSt.jurado1 !== undefined
                    ? rawSt.jurado1
                    : (tesisLimpiada ? '' : 'Dra. Mariana Salgado (Directora)'),
                jurado2: rawSt.jurado2 || '',
                jurado3: rawSt.jurado3 || '',
              };

              const activeTesisTab = rawSt.activeTesisTab || 'etapa1';
              const setActiveTesisTab = (tabVal) => {
                handleUpdateMateria(tesisMatRef.id, 'activeTesisTab', tabVal);
              };

              const updateTesisField = (field, val) => {
                handleUpdateMateria(tesisMatRef.id, field, val);
                if (field === 'notaFinal' && val !== '' && !Number.isNaN(Number(val))) {
                  handleUpdateMateria(tesisMatRef.id, 'nota', val);
                  if (Number(val) >= 4) {
                    handleUpdateMateria(tesisMatRef.id, 'estado', 'aprobada');
                  }
                }
              };

              const toggleTesisField = (field) => {
                updateTesisField(field, !Boolean(stTesis[field]));
              };

              const applyTesisScenario = (monthsAgo, withProrroga = false, delivered = false) => {
                const newStart = addMonthsTesisISO(todayTesisISO, -monthsAgo);
                setStudentData((prev) => {
                  const planState = prev[selectedPlan] || {};
                  const prevMat = planState[tesisMatRef.id] || {};
                  const updated = {
                    ...prev,
                    [selectedPlan]: {
                      ...planState,
                      [tesisMatRef.id]: {
                        ...prevMat,
                        inscripcionAprobadaFecha: newStart,
                        prorrogaActiva: withProrroga,
                        tesisEntregada: delivered,
                        fechaEntrega: delivered ? addDaysTesisISO(todayTesisISO, -12) : '',
                        fechaDefensa: delivered ? addDaysTesisISO(todayTesisISO, 22) : '',
                      },
                    },
                  };
                  guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
                  return updated;
                });
              };

              const savedTesisToast = false;
              const handleSaveTesis = () => {
                guardarDatosNube(studentData, avatarActual, selectedPlan, selectedOrientation);
                setToastMessage('¡Libreta de Tesis guardada!');
                setTimeout(() => setToastMessage(null), 3000);
              };

              const handleResetTesis = () => {
                const confirmar = window.confirm(
                  '¿Limpiar todos los campos de la libreta de Tesis? Solo se reiniciará este bloque.'
                );
                if (!confirmar) return;

                setStudentData((prev) => {
                  const planState = prev[selectedPlan] || {};
                  const prevMat = planState[tesisMatRef.id] || {};
                  const updated = {
                    ...prev,
                    [selectedPlan]: {
                      ...planState,
                      [tesisMatRef.id]: {
                        favorita: Boolean(prevMat.favorita),
                        estado: 'pendiente',
                        nota: '',
                        tesisLimpiada: true,
                        activeTesisTab: 'etapa1',
                        inscripcionAprobadaFecha: '',
                        prorrogaActiva: false,
                        prorrogaMeses: 0,
                        tesisEntregada: false,
                        fechaEntrega: '',
                        fechaDefensa: '',
                        notaFinal: '',
                        tituloPropuesto: '',
                        directorNombre: '',
                        directorCategoria: '',
                        codirectorNombre: '',
                        expedienteTAD: '',
                        reqCBCy20Materias: false,
                        reqCertificadoCBC: false,
                        reqCensoActualizado: false,
                        reqNotaInscripcionTAD: false,
                        paginasEscritas: 0,
                        paginasObjetivo: 0,
                        fmtTimes12: false,
                        fmtInterlineado15: false,
                        fmtMargenes3cm: false,
                        fmtEstructuraCompleta: false,
                        reqTotalidadPlanAprobado: false,
                        tadNota3Temas: false,
                        tadDDJJ: false,
                        tadPdfFinal: false,
                        jurado1: '',
                        jurado2: '',
                        jurado3: '',
                      },
                    },
                  };
                  guardarDatosNube(updated, avatarActual, selectedPlan, selectedOrientation);
                  return updated;
                });

                setToastMessage('Libreta de Tesis reiniciada a 0.');
                setTimeout(() => setToastMessage(null), 3000);
              };

              const tesisMetrics = (() => {
                const start = stTesis.inscripcionAprobadaFecha;
                if (!start) {
                  return {
                    hasDate: false,
                    status: 'sin_fecha',
                    label: 'Sin fecha de inscripción',
                    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
                    progressPercent: 0,
                  };
                }

                const minDeliveryDate = addMonthsTesisISO(start, 6);
                const baseMaxMonths = 18;
                const totalMonths = stTesis.prorrogaActiva
                  ? baseMaxMonths + Number(stTesis.prorrogaMeses || 6)
                  : baseMaxMonths;
                const maxDeadlineDate = addMonthsTesisISO(start, totalMonths);
                const standard18Date = addMonthsTesisISO(start, 18);

                const totalSpanDays = Math.max(1, diffDaysTesis(start, maxDeadlineDate));
                const minSpanDays = Math.max(1, diffDaysTesis(start, minDeliveryDate));
                const standard18SpanDays = Math.max(1, diffDaysTesis(start, standard18Date));

                const referenceDate =
                  stTesis.tesisEntregada && stTesis.fechaEntrega
                    ? stTesis.fechaEntrega
                    : todayTesisISO;

                const elapsedDays = diffDaysTesis(start, referenceDate);
                const daysToMinDelivery = diffDaysTesis(todayTesisISO, minDeliveryDate);
                const daysToDeadline = diffDaysTesis(todayTesisISO, maxDeadlineDate);

                const minMarkerPct = Math.min(100, Math.max(0, (minSpanDays / totalSpanDays) * 100));
                const std18MarkerPct = Math.min(
                  100,
                  Math.max(0, (standard18SpanDays / totalSpanDays) * 100)
                );
                const currentPct = Math.min(100, Math.max(0, (elapsedDays / totalSpanDays) * 100));
                const elapsedMonths = (elapsedDays / 30.4375).toFixed(1);

                let status = 'optimo';
                let label = 'Ventana habilitada para entrega';
                let sublabel = `Te quedan ${daysToDeadline} días hasta el vencimiento reglamentario.`;
                let badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                let barColor = 'bg-emerald-500';

                if (stTesis.tesisEntregada) {
                  const earliestDefense = stTesis.fechaEntrega
                    ? addDaysTesisISO(stTesis.fechaEntrega, 30)
                    : '';
                  status = 'entregada';
                  label = 'Tesis presentada por TAD-UBA';
                  sublabel = earliestDefense
                    ? `Defensa oral habilitada a partir del ${formatDateTesisAR(earliestDefense)} (+30 días).`
                    : 'Esperando dictamen y designación de fecha de defensa.';
                  badgeColor = 'bg-indigo-50 text-indigo-800 border-indigo-200';
                  barColor = 'bg-indigo-600';
                } else if (elapsedDays < 0) {
                  status = 'futura';
                  label = 'Inscripción programada';
                  sublabel = `Faltan ${Math.abs(elapsedDays)} días para el inicio del cómputo.`;
                  badgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
                  barColor = 'bg-slate-400';
                } else if (daysToMinDelivery > 0) {
                  status = 'espera_minima';
                  label = 'Período mínimo de elaboración (< 6 meses)';
                  sublabel = `Faltan ${daysToMinDelivery} días (${formatDateTesisAR(
                    minDeliveryDate
                  )}) para poder presentar la tesis.`;
                  badgeColor = 'bg-sky-50 text-sky-800 border-sky-200';
                  barColor = 'bg-sky-500';
                } else if (daysToDeadline < 0) {
                  status = 'vencido';
                  label = 'Plazo reglamentario vencido';
                  sublabel = `Superado por ${Math.abs(
                    daysToDeadline
                  )} días. Requiere solicitar prórroga formal por TAD-UBA.`;
                  badgeColor = 'bg-rose-50 text-rose-800 border-rose-200';
                  barColor = 'bg-rose-500';
                } else if (daysToDeadline <= 60) {
                  status = 'alerta';
                  label = 'Tramo final · Menos de 60 días';
                  sublabel = `Quedan ${daysToDeadline} días antes del ${formatDateTesisAR(maxDeadlineDate)}.`;
                  badgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
                  barColor = 'bg-amber-500';
                }

                return {
                  hasDate: true,
                  start,
                  minDeliveryDate,
                  standard18Date,
                  maxDeadlineDate,
                  totalMonths,
                  elapsedDays,
                  elapsedMonths,
                  daysToMinDelivery,
                  daysToDeadline,
                  minMarkerPct,
                  std18MarkerPct,
                  currentPct,
                  status,
                  label,
                  sublabel,
                  badgeColor,
                  barColor,
                  earliestDefenseDate: stTesis.fechaEntrega
                    ? addDaysTesisISO(stTesis.fechaEntrega, 30)
                    : '',
                };
              })();

              const tesisChecklist = (() => {
                const items = [
                  stTesis.reqCBCy20Materias,
                  stTesis.reqCertificadoCBC,
                  stTesis.reqCensoActualizado,
                  stTesis.reqNotaInscripcionTAD,
                  Boolean(stTesis.directorNombre.trim()),
                  stTesis.paginasEscritas >= 50,
                  stTesis.fmtTimes12 &&
                    stTesis.fmtInterlineado15 &&
                    stTesis.fmtMargenes3cm &&
                    stTesis.fmtEstructuraCompleta,
                  stTesis.reqTotalidadPlanAprobado,
                  stTesis.tadNota3Temas && stTesis.tadDDJJ && stTesis.tadPdfFinal,
                  stTesis.tesisEntregada,
                ];
                const completed = items.filter(Boolean).length;
                return {
                  completed,
                  total: items.length,
                  pct: Math.round((completed / items.length) * 100),
                };
              })();

              return (
                <>
                  <div className="max-w-4xl mx-auto bg-white border border-stone-200 rounded-3xl shadow-xl overflow-hidden">
          {/* Header del Modal */}
          <div className="bg-slate-900 text-white px-5 py-4 sm:px-7 sm:py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15">
                <BookOpen className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    Libreta de Tesis de Licenciatura
                  </h2>
                  <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                    160 hs acreditables
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Seguimiento de plazos reglamentarios (6–18 meses) y etapas TAD-UBA
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl text-xs">
                <span className="text-slate-300">Avance integral:</span>
                <span className="font-bold text-amber-300">
                  {tesisChecklist.completed}/{tesisChecklist.total} hitos ({tesisChecklist.pct}%)
                </span>
              </div>
              <button
                onClick={() => setActiveBlock('cbc')}
                aria-label="Cerrar libreta"
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* SECCIÓN PROTAGONISTA: TRACKER VISUAL DE DEADLINE Y PLAZOS REGLAMENTARIOS */}
          <div className="p-5 sm:p-7 bg-gradient-to-b from-stone-50 to-white border-b border-stone-200">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    Cronograma y Deadlines Reglamentarios
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Una vez aprobada la inscripción, la entrega se habilita a los{' '}
                  <strong className="text-slate-700">6 meses</strong> y vence a los{' '}
                  <strong className="text-slate-700">18 meses</strong>.
                </p>
              </div>

              {/* Simulador rápido de escenarios para probar el gráfico */}
              <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
                <span className="text-[11px] font-medium text-slate-500 px-2">
                  Probar escenario:
                </span>
                <button
                  type="button"
                  onClick={() => applyTesisScenario(3, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 3 (Espera)
                </button>
                <button
                  type="button"
                  onClick={() => applyTesisScenario(8, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 8 (En ventana)
                </button>
                <button
                  type="button"
                  onClick={() => applyTesisScenario(17, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 17 (Alerta)
                </button>
                <button
                  type="button"
                  onClick={() => applyTesisScenario(19, true, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Con prórroga
                </button>
              </div>
            </div>

            {/* Controles de fechas clave */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs">
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  1. Inscripción aprobada (Día 0)
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="date"
                    value={stTesis.inscripcionAprobadaFecha}
                    onChange={(e) =>
                      updateTesisField('inscripcionAprobadaFecha', e.target.value)
                    }
                    className="w-full text-sm font-semibold text-slate-800 bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    2. Prórroga TAD-UBA
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleTesisField('prorrogaActiva')}
                    className={`w-10 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                      stTesis.prorrogaActiva ? 'bg-indigo-600' : 'bg-stone-300'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        stTesis.prorrogaActiva ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    {stTesis.prorrogaActiva
                      ? `Activa (+${stTesis.prorrogaMeses} meses extra)`
                      : 'Sin prórroga (plazo estándar 18m)'}
                  </span>
                  {stTesis.prorrogaActiva && (
                    <select
                      value={stTesis.prorrogaMeses}
                      onChange={(e) =>
                        updateTesisField('prorrogaMeses', Number(e.target.value))
                      }
                      className="text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-lg px-2 py-0.5 border border-indigo-200"
                    >
                      <option value={3}>+3m</option>
                      <option value={6}>+6m</option>
                      <option value={12}>+12m</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-stone-200 shadow-2xs flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    3. Entrega final PDF
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !stTesis.tesisEntregada;
                      updateTesisField('tesisEntregada', next);
                      if (next && !stTesis.fechaEntrega) {
                        updateTesisField('fechaEntrega', todayTesisISO);
                      }
                    }}
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                      stTesis.tesisEntregada
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-stone-100 text-slate-600 border-stone-200 hover:bg-stone-200'
                    }`}
                  >
                    {stTesis.tesisEntregada ? 'Entregada ✓' : 'Marcar entrega'}
                  </button>
                </div>
                <div className="mt-1.5">
                  {stTesis.tesisEntregada ? (
                    <input
                      type="date"
                      value={stTesis.fechaEntrega}
                      onChange={(e) => updateTesisField('fechaEntrega', e.target.value)}
                      className="w-full text-xs font-semibold text-indigo-700 bg-indigo-50/60 px-2 py-1 rounded-lg border border-indigo-100 focus:outline-none"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">
                      Pendiente de subida a TAD-UBA
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* BARRA GRÁFICA DE DEADLINE */}
            {tesisMetrics.hasDate ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                {/* Estado Semáforo + Contador Principal */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${tesisMetrics.badgeColor}`}
                    >
                      {tesisMetrics.status === 'vencido' ||
                      tesisMetrics.status === 'alerta' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {tesisMetrics.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 sm:text-right">
                    <span className="text-xs text-slate-500">Transcurrido:</span>
                    <span className="text-base font-extrabold text-slate-900">
                      {Math.max(0, tesisMetrics.elapsedDays)} días
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      (~{Math.max(0, tesisMetrics.elapsedMonths)} meses)
                    </span>
                  </div>
                </div>

                {/* Pista visual segmentada */}
                <div className="relative pt-7 pb-2">
                  {/* Etiqueta flotante de HOY / ENTREGA */}
                  <div
                    className="absolute top-0 -translate-x-1/2 transition-all duration-500 z-20"
                    style={{ left: `${tesisMetrics.currentPct}%` }}
                  >
                    <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm whitespace-nowrap flex items-center gap-1">
                      <span>{stTesis.tesisEntregada ? 'ENTREGA' : 'HOY'}</span>
                    </div>
                    <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-900 mx-auto" />
                  </div>

                  {/* Contenedor de la barra */}
                  <div className="relative h-5 w-full rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex">
                    {/* Zona 1: Primeros 6 meses (Período mínimo de investigación - bloqueado para entrega) */}
                    <div
                      style={{ width: `${tesisMetrics.minMarkerPct}%` }}
                      className="h-full bg-sky-100/80 border-r-2 border-dashed border-sky-400 flex items-center justify-center"
                      title="Primeros 6 meses: elaboración mínima obligatoria"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-sky-700 hidden sm:inline">
                        Mín. 6m
                      </span>
                    </div>

                    {/* Zona 2: Ventana habilitada (Mes 6 a Mes 18) */}
                    <div
                      style={{
                        width: `${Math.max(
                          0,
                          tesisMetrics.std18MarkerPct - tesisMetrics.minMarkerPct
                        )}%`,
                      }}
                      className="h-full bg-emerald-50/90 flex items-center justify-center"
                      title="Ventana reglamentaria habilitada para presentar la tesis"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 hidden sm:inline">
                        Ventana de entrega habilitada
                      </span>
                    </div>

                    {/* Zona 3 (si hay prórroga): Mes 18 a Mes 24 */}
                    {stTesis.prorrogaActiva && (
                      <div
                        style={{
                          width: `${Math.max(0, 100 - tesisMetrics.std18MarkerPct)}%`,
                        }}
                        className="h-full bg-indigo-50 border-l-2 border-dashed border-indigo-400 flex items-center justify-center"
                      >
                        <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-700 hidden sm:inline">
                          Prórroga
                        </span>
                      </div>
                    )}

                    {/* Barra de progreso superpuesta */}
                    <div
                      style={{ width: `${tesisMetrics.currentPct}%` }}
                      className={`absolute top-0 left-0 h-full opacity-35 transition-all duration-500 ${tesisMetrics.barColor}`}
                    />
                  </div>

                  {/* Línea vertical marcadora de posición actual */}
                  <div
                    style={{ left: `${tesisMetrics.currentPct}%` }}
                    className="absolute top-6 bottom-1 w-0.5 bg-slate-900 z-10 transition-all duration-500"
                  />

                  {/* Hitos inferiores debajo de la barra */}
                  <div className="relative mt-3 grid grid-cols-3 text-xs gap-2">
                    {/* Hito 0 */}
                    <div className="text-left">
                      <div className="font-bold text-slate-800">Inicio (Mes 0)</div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateTesisAR(tesisMetrics.start)}
                      </div>
                    </div>

                    {/* Hito Mes 6 */}
                    <div className="text-center">
                      <div className="font-bold text-sky-700">
                        Habilitación (Mes 6)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateTesisAR(tesisMetrics.minDeliveryDate)}
                      </div>
                    </div>

                    {/* Hito Deadline */}
                    <div className="text-right">
                      <div className="font-bold text-rose-700">
                        Deadline (Mes {tesisMetrics.totalMonths})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateTesisAR(tesisMetrics.maxDeadlineDate)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mensaje explicativo dinámico + Regla de 30 días para Defensa Oral */}
                <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <p className="text-slate-700 font-medium flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{tesisMetrics.sublabel}</span>
                  </p>
                  <span className="text-[11px] text-slate-500 bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200 shrink-0">
                    Defensa oral: mínimo <strong>+30 días</strong> post-entrega
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-6 text-center text-sm text-slate-500">
                Ingresá la fecha en que el Departamento aprobó tu inscripción para visualizar tu línea de tiempo y deadlines.
              </div>
            )}
          </div>

          {/* NAVEGACIÓN DE LAS 3 ETAPAS DE LA LIBRETA */}
          <div className="px-5 sm:px-7 pt-4 bg-white border-b border-stone-200">
            <div className="flex gap-2 overflow-x-auto pb-3">
              <button
                type="button"
                onClick={() => setActiveTesisTab('etapa1')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTesisTab === 'etapa1'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>1. Inscripción y Dirección</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTesisTab('etapa2')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTesisTab === 'etapa2'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>2. Desarrollo y Formato (50+ págs)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTesisTab('etapa3')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTesisTab === 'etapa3'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>3. Entrega TAD, Jurado y Defensa</span>
              </button>
            </div>
          </div>

          {/* CONTENIDO DE CADA ETAPA */}
          <div className="p-5 sm:p-7 bg-white">
            {/* ETAPA 1 */}
            {activeTesisTab === 'etapa1' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tema / Título propuesto del Proyecto de Tesis
                    </label>
                    <input
                      type="text"
                      value={stTesis.tituloPropuesto}
                      onChange={(e) =>
                        updateTesisField('tituloPropuesto', e.target.value)
                      }
                      placeholder="Ej. Etnografía de..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Orientación
                    </label>
                    <select
                      value={stTesis.orientacion}
                      onChange={(e) => updateTesisField('orientacion', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Sociocultural">Sociocultural</option>
                      <option value="Arqueológica">Arqueológica</option>
                    </select>
                  </div>
                </div>

                {/* Dirección y Codirección */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Director/a (Obligatorio)
                    </label>
                    <input
                      type="text"
                      value={stTesis.directorNombre}
                      onChange={(e) =>
                        updateTesisField('directorNombre', e.target.value)
                      }
                      placeholder="Nombre y apellido"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Categoría reglamentaria
                    </label>
                    <select
                      value={stTesis.directorCategoria}
                      onChange={(e) =>
                        updateTesisField('directorCategoria', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                    >
                      <option>Profesor/a Regular / Interino / Emérito</option>
                      <option>Investigador/a CONICET / Prof. Adjunta</option>
                      <option>JTP con Doctorado o Beca</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Codirector/a (Opcional)
                    </label>
                    <input
                      type="text"
                      value={stTesis.codirectorNombre}
                      onChange={(e) =>
                        updateTesisField('codirectorNombre', e.target.value)
                      }
                      placeholder="Opcional"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                    />
                  </div>
                </div>

                {/* Expediente + Checklist de requisitos académicos */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Requisitos académicos e inicio por TAD-UBA
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">N° Expediente:</span>
                      <input
                        type="text"
                        value={stTesis.expedienteTAD}
                        onChange={(e) =>
                          updateTesisField('expedienteTAD', e.target.value)
                        }
                        placeholder="EX-2026-..."
                        className="text-xs font-mono px-2.5 py-1 rounded-lg border border-stone-300 bg-stone-50 w-52"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        key: 'reqCBCy20Materias',
                        label: 'CBC + al menos 20 asignaturas aprobadas',
                        hint: 'Materias y seminarios (idiomas no computan)',
                      },
                      {
                        key: 'reqCertificadoCBC',
                        label: 'Certificado definitivo del CBC entregado',
                        hint: 'Presentado en Dirección Técnica de Alumnos',
                      },
                      {
                        key: 'reqCensoActualizado',
                        label: 'Último censo estudiantil actualizado',
                        hint: 'Requisito administrativo obligatorio',
                      },
                      {
                        key: 'reqNotaInscripcionTAD',
                        label: 'Nota modelo firmada subida a TAD-UBA',
                        hint: 'Con aval del director/a y grilla de materias',
                      },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleTesisField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          stTesis[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {stTesis[item.key] ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.hint}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA 2 */}
            {activeTesisTab === 'etapa2' && (
              <div className="space-y-5">
                {/* Medidor de páginas (mínimo 50) */}
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        Extensión del manuscrito (Mínimo reglamentario: 50 páginas)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Trabajo monográfico original con estructura académica completa.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={400}
                        value={stTesis.paginasEscritas}
                        onChange={(e) =>
                          updateTesisField(
                            'paginasEscritas',
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-20 px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-sm font-bold text-center"
                      />
                      <span className="text-xs text-slate-500">
                        / {stTesis.paginasObjetivo} págs meta
                      </span>
                    </div>
                  </div>

                  {/* Barra de páginas con marca de 50 págs */}
                  <div className="relative h-4 bg-white rounded-full border border-stone-200 overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (stTesis.paginasEscritas /
                            Math.max(50, stTesis.paginasObjetivo)) *
                            100
                        )}%`,
                      }}
                      className={`h-full transition-all duration-300 ${
                        stTesis.paginasEscritas >= 50
                          ? 'bg-emerald-500'
                          : 'bg-indigo-500'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                    <span>0 págs</span>
                    <span
                      className={
                        stTesis.paginasEscritas >= 50
                          ? 'text-emerald-700 font-bold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {stTesis.paginasEscritas >= 50
                        ? `✓ Mínimo de 50 páginas alcanzado (${stTesis.paginasEscritas} págs)`
                        : `Faltan ${50 - stTesis.paginasEscritas} páginas para el mínimo reglamentario`}
                    </span>
                  </div>
                </div>

                {/* Pautas editoriales FFyL */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                    Checklist de pautas editoriales FFyL-UBA
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        key: 'fmtTimes12',
                        label: 'Tipografía Times New Roman 12',
                        hint: 'Formato estándar de presentación monográfica',
                      },
                      {
                        key: 'fmtInterlineado15',
                        label: 'Interlineado 1,5',
                        hint: 'Aplicado en todo el cuerpo del texto',
                      },
                      {
                        key: 'fmtMargenes3cm',
                        label: 'Márgenes de 3 cm',
                        hint: 'Superior, inferior, izquierdo y derecho',
                      },
                      {
                        key: 'fmtEstructuraCompleta',
                        label: 'Estructura académica completa',
                        hint: 'Carátula, resumen, índice, intro, desarrollo, conclusiones y bibliografía',
                      },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleTesisField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          stTesis[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {stTesis[item.key] ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.hint}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA 3 */}
            {activeTesisTab === 'etapa3' && (
              <div className="space-y-5">
                {/* Requisito previo excluyente + 3 archivos TAD */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                    Documentación para presentación final por TAD-UBA
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        key: 'reqTotalidadPlanAprobado',
                        label: '100% del Plan de Estudios aprobado',
                        hint: 'Incluye todas las materias, seminarios e idiomas',
                      },
                      {
                        key: 'tadNota3Temas',
                        label: 'Archivo 1: Nota avalada con 3 temas propuestos',
                        hint: 'Firmada por director/a para la exposición oral',
                      },
                      {
                        key: 'tadDDJJ',
                        label: 'Archivo 2: Declaración Jurada (DDJJ)',
                        hint: 'Planilla de totalidad de asignaturas aprobadas',
                      },
                      {
                        key: 'tadPdfFinal',
                        label: 'Archivo 3: Ejemplar de Tesis en PDF',
                        hint: 'Versión definitiva subida al expediente',
                      },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => toggleTesisField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          stTesis[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {stTesis[item.key] ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-stone-300 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.hint}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tribunal Evaluador (3 profesores) + Defensa Oral */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Tribunal Evaluador (3 profesores) y Defensa Oral
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      depant@filo.uba.ar
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Jurado 1 (suele ser Director/a)
                      </label>
                      <input
                        type="text"
                        value={stTesis.jurado1}
                        onChange={(e) => updateTesisField('jurado1', e.target.value)}
                        placeholder="Prof. 1"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Jurado 2
                      </label>
                      <input
                        type="text"
                        value={stTesis.jurado2}
                        onChange={(e) => updateTesisField('jurado2', e.target.value)}
                        placeholder="Prof. 2"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Jurado 3
                      </label>
                      <input
                        type="text"
                        value={stTesis.jurado3}
                        onChange={(e) => updateTesisField('jurado3', e.target.value)}
                        placeholder="Prof. 3"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Fecha de Defensa Oral{' '}
                        {tesisMetrics.earliestDefenseDate && (
                          <span className="text-indigo-600 font-normal">
                            (desde {formatDateTesisAR(tesisMetrics.earliestDefenseDate)})
                          </span>
                        )}
                      </label>
                      <input
                        type="date"
                        value={stTesis.fechaDefensa}
                        onChange={(e) =>
                          updateTesisField('fechaDefensa', e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Calificación Acta Final (1 a 10)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        step="0.5"
                        value={stTesis.notaFinal}
                        onChange={(e) => updateTesisField('notaFinal', e.target.value)}
                        placeholder="Pendiente de defensa"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer del Modal */}
          <div className="px-5 py-4 sm:px-7 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Reglamento Tesis Ciencias Antropológicas · FFyL-UBA
              </span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {savedTesisToast && (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  ¡Cambios guardados en libreta!
                </span>
              )}
              <button
                type="button"
                onClick={handleResetTesis}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Limpiar campos
              </button>
              <button
                type="button"
                onClick={handleSaveTesis}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Guardar en Libreta
              </button>
            </div>
          </div>
        </div>
                </>
              );
            })() : (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold flex items-center gap-2 uppercase tracking-wide">
                  {onlyFavorites ? <><Star className="w-5 h-5 text-amber-400 fill-amber-400" /> Materias Favoritas</> : <><BookOpen className="w-5 h-5 text-sky-400" /> Bloque: {activeBlock === 'cfo' ? etiquetaBloqueEspecifico : activeBlock.toUpperCase()}</>}
                </h2>
                {!onlyFavorites && (
                  <div className="mt-1 text-[11px] text-sky-200 leading-tight">
                    {activeBlock !== 'tesis' && (
                      <>
                        <p>Carga horaria total del bloque: <strong>{horasTotalBloque} hs</strong></p>
                        <p className="text-emerald-300">Carga horaria avanzada: <strong>{horasAvanzadasBloque} hs</strong></p>
                      </>
                    )}
                    {activeBlock === 'cbc' && (
                      <p className="text-amber-300 mt-0.5">Promedio CBC (con aplazos): <strong>{promedioCBC}</strong></p>
                    )}
                    {activeBlock === 'cfg' && (
                      <p className="text-amber-300 mt-0.5">Promedio CFG (con aplazos): <strong>{promedioCFG}</strong></p>
                    )}
                    {activeBlock === 'cfo' && (
                      <p className="text-amber-300 mt-0.5">Promedio {etiquetaBloqueEspecifico} (con aplazos): <strong>{promedioCFO}</strong></p>
                    )}
                  </div>
                )}
              </div>
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700 shrink-0">{currentBlockMaterias.length} materias</span>
            </div>

            {!onlyFavorites && activeBlock === 'cfo' && esProfesorado1985 && (
              <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-2">
                <label className="text-xs font-bold uppercase text-slate-700 block">
                  Orientación del CFO (Plan 1985):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCfoSubOrientation1985('sociocultural')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      cfoSubOrientation1985 === 'sociocultural'
                        ? 'bg-sky-700 text-white border-sky-800 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    🧭 Orientación Sociocultural
                  </button>
                  <button
                    type="button"
                    onClick={() => setCfoSubOrientation1985('arqueologia')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      cfoSubOrientation1985 === 'arqueologia'
                        ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    🏺 Orientación Arqueología
                  </button>
                </div>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {currentBlockMaterias.map((m) => {
                const st = studentData[selectedPlan]?.[m.id] || studentData[selectedPlan]?.[m.slotId || ''] || { estado: 'pendiente', nota: '', favorita: false };
                const regimenActual = st.regimen || (m.regimen === 'final' ? 'final' : 'promocion');
                const esPromocional = regimenActual === 'promocion';
                const esFavorita = Boolean(st.favorita);
                const esMateriaCBC = cbcIdsSet.has(m.id);
                const esEleccionCBCCard = esMateriaCBC && esCasilleroElectivoCBC(m.name);
                const nombreEfectivoCBCCard = esEleccionCBCCard && st.materiaElectivaCBC ? st.materiaElectivaCBC : '';
                const matchCatalogoElectivaCBC = nombreEfectivoCBCCard
                  ? getMateriasCatalogoParaBloque('cbc').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(nombreEfectivoCBCCard)
                    )
                  : null;
                const nombreMatCardLower = (m.name || '').toLowerCase();
                const esSlotAreaTematicaCFO =
                  selectedOrientation === 'sociocultural' &&
                  ((m.bloque || '').toLowerCase() === 'cfo' || cfoIdsSet.has(m.id) || activeBlock === 'cfo') &&
                  (nombreMatCardLower.includes('área temática') || nombreMatCardLower.includes('area tematica'));
                const materiaElegidaAreaCFO = esSlotAreaTematicaCFO
                  ? (st.materiaAreaTematicaCFO || st.customName || '')
                  : '';
                const matchCatalogoAreaCFO = materiaElegidaAreaCFO
                  ? getMateriasCatalogoParaBloque('cfo').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(materiaElegidaAreaCFO)
                    )
                  : null;
                const catedraAreaCFO = esSlotAreaTematicaCFO
                  ? normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || '')
                  : '';

                const esElectivaLibreCard =
                  selectedOrientation === 'sociocultural' &&
                  ((m.bloque || '').toLowerCase() === 'cfo' || cfoIdsSet.has(m.id) || activeBlock === 'cfo') &&
                  (nombreMatCardLower.includes('cualquier orientación') ||
                    nombreMatCardLower.includes('cualquier orientacion') ||
                    nombreMatCardLower.includes('facultad') ||
                    nombreMatCardLower.includes('libre'));

                const origenElectivaLibreTexto = esElectivaLibreCard
                  ? formatearOrigenElectivaLibre(st.carreraElectiva || '', st.facultadElectiva || '')
                  : '';

                const esSemInvSocioculturalAnualCard =
                  normalizarTextoBusqueda(m.name || '').includes('seminario de investigacion en antropologia sociocultural') &&
                  normalizarTextoBusqueda(m.name || '').includes('anual');
                const esSlotPstCard = esSlotPstCFO(m.name || '');
                const esSlotSeminarioCard =
                  !esSemInvSocioculturalAnualCard &&
                  (esSlotPstCard || esSlotSeminarioOrientacionCFO(m.name || ''));
                const tieneSeminarioCargadoEnCursada =
                  esSlotSeminarioCard &&
                  (Boolean(st.desdeCatalogoSeminarios) ||
                    (Boolean((st.customName || '').trim()) &&
                      (Boolean(st.codigoOptativa) ||
                        Boolean(st.docenteResumen) ||
                        Boolean((st.docente1 || '').trim()) ||
                        Boolean((st.docente2 || '').trim()) ||
                        Boolean((st.docente3 || '').trim()) ||
                        st.estado === 'cursando' ||
                        st.estado === 'regularizada' ||
                        st.estado === 'aprobada')));
                const esSeminarioCatalogoCard = tieneSeminarioCargadoEnCursada;
                const docentesSeminarioCatalogoCard = esSeminarioCatalogoCard
                  ? ([st.docente1, st.docente2, st.docente3]
                      .map((d) => (d || '').trim())
                      .filter(Boolean)
                      .join(' / ') ||
                    (st.docenteResumen || '').trim() ||
                    (m.docenteAgregado || '').trim())
                  : '';

                const esElectivaProfCFGCard = Boolean(
                  esProfesorado2023 &&
                  ((m.bloque || '').toLowerCase() === 'cfg' || cfgIdsSet.has(m.id) || activeBlock === 'cfg') &&
                  m.esElectivaProfesoradoCFG
                );
                const esElectivaCsEducacionCFECard = Boolean(
                  esProfesorado2023 &&
                  ((m.bloque || '').toLowerCase() === 'cfo' || cfoIdsSet.has(m.id) || activeBlock === 'cfo') &&
                  (m.esElectivaCsEducacionCFE ||
                    m.id === 'cfe-ed-1' ||
                    m.id === 'cfe-ed-2' ||
                    nombreMatCardLower.includes('materia cs. de la educacion') ||
                    nombreMatCardLower.includes('materia cs. de la educación') ||
                    nombreMatCardLower.includes('electiva de cs. de la educacion') ||
                    nombreMatCardLower.includes('electiva de cs. de la educación'))
                );
                const esElectivaProfesoradoCard = esElectivaProfCFGCard || esElectivaCsEducacionCFECard;
                const seleccionElectivaProfCard = esElectivaProfesoradoCard ? (st.customName || '').trim() : '';
                const matchesDbProfCard = seleccionElectivaProfCard
                  ? (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                      (item) =>
                        item?.activa !== false &&
                        (item?.plan || '') === selectedPlan &&
                        normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(seleccionElectivaProfCard)
                    )
                  : [];
                const codigoElectivaProfCard = seleccionElectivaProfCard
                  ? ((st.codigoOptativa || '').trim() ||
                     matchesDbProfCard.map((x) => (x?.codigo || '').trim()).find(Boolean) ||
                     buscarCodigoPorNombreYCatedra(seleccionElectivaProfCard, '') ||
                     '')
                  : '';
                const catedraElectivaProfCard = seleccionElectivaProfCard
                  ? normalizarEtiquetaCatedra(
                      st.catedraAreaTematicaCFO ||
                      parsearListaCatedras(
                        matchesDbProfCard.map((x) => {
                          const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                          return mObj.catedra || x?.etapa || '';
                        })
                      ).join(' / ') ||
                      buscarCatedraPorCodigoONombre(codigoElectivaProfCard, seleccionElectivaProfCard) ||
                      ''
                    )
                  : '';

                const esElectivaArqueologiaCard =
                  ((m.bloque || '').toLowerCase() === 'cfo' || cfoIdsSet.has(m.id) || activeBlock === 'cfo') &&
                  (nombreMatCardLower.includes('materia electiva arqueología') ||
                    nombreMatCardLower.includes('materia electiva arqueologia') ||
                    nombreMatCardLower.includes('electiva arqueología') ||
                    nombreMatCardLower.includes('electiva arqueologia'));
                const seleccionElectivaArqCard = esElectivaArqueologiaCard ? (st.customName || '').trim() : '';
                const matchCatalogoElectivaArqCard = seleccionElectivaArqCard
                  ? (getMateriasCatalogoParaBloque('cfo').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(seleccionElectivaArqCard)
                    ) ||
                    (() => {
                      const dbRaw = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).find(
                        (item) =>
                          item?.activa !== false &&
                          (item?.plan || '') === selectedPlan &&
                          normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(seleccionElectivaArqCard)
                      );
                      return dbRaw ? adaptarMateriaCatalogoAUI(dbRaw) : null;
                    })())
                  : null;
                const catedraElectivaArqCard = esElectivaArqueologiaCard
                  ? (seleccionElectivaArqCard
                      ? normalizarEtiquetaCatedra(
                          matchCatalogoElectivaArqCard?.catedra ||
                          buscarCatedraPorCodigoONombre(
                            matchCatalogoElectivaArqCard?.codigo || buscarCodigoPorNombreYCatedra(seleccionElectivaArqCard, ''),
                            seleccionElectivaArqCard
                          ) ||
                          ''
                        )
                      : '')
                  : '';

                const esMateriaMetodologicaEjercicioCard =
                  nombreMatCardLower.includes('materia metodológica') ||
                  nombreMatCardLower.includes('materia metodologica') ||
                  nombreMatCardLower.includes('ejercicio profesional');
                const seleccionMetEjCard = esMateriaMetodologicaEjercicioCard ? (st.customName || '').trim() : '';
                const opcionMetEjCard = seleccionMetEjCard
                  ? OPCIONES_MATERIA_METODOLOGICA_EJERCICIO.find(
                      (op) => normalizarTextoBusqueda(op) === normalizarTextoBusqueda(seleccionMetEjCard)
                    )
                  : '';
                const matchCatalogoMetEjCard = seleccionMetEjCard
                  ? (getMateriasCatalogoParaBloque('cfo').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(seleccionMetEjCard)
                    ) ||
                    (() => {
                      const dbRaw = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).find(
                        (item) =>
                          item?.activa !== false &&
                          (item?.plan || '') === selectedPlan &&
                          normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(seleccionMetEjCard)
                      );
                      return dbRaw ? adaptarMateriaCatalogoAUI(dbRaw) : null;
                    })())
                  : null;
                const catedraMetEjCard = esMateriaMetodologicaEjercicioCard
                  ? (seleccionMetEjCard
                      ? normalizarEtiquetaCatedra(
                          st.catedraAreaTematicaCFO ||
                          matchCatalogoMetEjCard?.catedra ||
                          buscarCatedraPorCodigoONombre(
                            st.codigoOptativa || matchCatalogoMetEjCard?.codigo || buscarCodigoPorNombreYCatedra(seleccionMetEjCard, ''),
                            seleccionMetEjCard
                          ) ||
                          ''
                        )
                      : '')
                  : '';

                const esMateriaElegida1985Cfo = Boolean(
                  selectedPlan === '1985' &&
                  (((m.bloque || '').toLowerCase() === 'cfo') || cfoIdsSet.has(m.id) || activeBlock === 'cfo') &&
                  (st.customName || '').trim() &&
                  ['psicologia general', 'psicologia evolutiva', 'teoria sociologica', 'sociologia de la educacion'].includes(
                    normalizarTextoBusqueda(st.customName || '')
                  )
                );
                const matchesDbElegida1985Cfo = esMateriaElegida1985Cfo
                  ? (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                      (item) =>
                        item?.activa !== false &&
                        (item?.plan || '') === selectedPlan &&
                        normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(st.customName || '')
                    )
                  : [];
                const catedrasDbElegida1985Cfo = esMateriaElegida1985Cfo
                  ? parsearListaCatedras(
                      matchesDbElegida1985Cfo.map((x) => {
                        const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                        return mObj.catedra || x?.etapa || '';
                      })
                    )
                  : [];
                const codigoDbElegida1985Cfo = esMateriaElegida1985Cfo
                  ? ((st.codigoOptativa || '').trim() ||
                     matchesDbElegida1985Cfo.map((x) => String(x?.codigo ?? '').trim().replace(/\.0+$/, '')).find(Boolean) ||
                     '')
                  : '';

                const codigoMateria = (
                  esSlotSeminarioCard
                    ? (esSeminarioCatalogoCard
                        ? (st.codigoOptativa ||
                           st.codigoSeminario ||
                           buscarCodigoPorNombreYCatedra(st.customName || '', docentesSeminarioCatalogoCard) ||
                           (esSlotPstCard ? '17033' : (selectedOrientation === 'arqueologia' ? '17048' : '')))
                        : '')
                    : esEleccionCBCCard
                      ? (matchCatalogoElectivaCBC?.codigo ||
                         st.codigoOptativa ||
                         (selectedPlan === '2023' && nombreEfectivoCBCCard
                           ? buscarCodigoPorNombreYCatedra(nombreEfectivoCBCCard, st.customName || '')
                           : ''))
                      : esSlotAreaTematicaCFO
                        ? (matchCatalogoAreaCFO?.codigo ||
                           st.codigoOptativa ||
                           (selectedPlan === '2023' && materiaElegidaAreaCFO
                             ? buscarCodigoPorNombreYCatedra(materiaElegidaAreaCFO, catedraAreaCFO)
                             : ''))
                        : esElectivaProfesoradoCard
                          ? codigoElectivaProfCard
                        : esElectivaArqueologiaCard
                          ? (seleccionElectivaArqCard
                              ? (matchCatalogoElectivaArqCard?.codigo ||
                                 (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(seleccionElectivaArqCard, catedraElectivaArqCard) : '') ||
                                 '')
                              : '')
                          : esMateriaMetodologicaEjercicioCard
                            ? (seleccionMetEjCard
                                ? (st.codigoOptativa ||
                                   matchCatalogoMetEjCard?.codigo ||
                                   (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(seleccionMetEjCard, catedraMetEjCard) : '') ||
                                   '')
                                : '')
                            : esMateriaElegida1985Cfo
                              ? codigoDbElegida1985Cfo
                            : (m.codigo ||
                               st.codigoOptativa ||
                               (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(m.name || '', st.catedraAreaTematicaCFO || st.customName || m.catedra || '') : ''))
                ).trim();

                const esIdiomaCard =
                  (m.bloque || '').toLowerCase() === 'idiomas' ||
                  idiomasIds.has(m.id) ||
                  (m.etapa || '').toLowerCase().includes('idioma');
                const idiomaElegidoCard = esIdiomaCard ? (st.customName || '').trim() : '';


                const catedraSeleccionadaEstudiante = (esSeminarioCatalogoCard || esSlotSeminarioCard || esElectivaLibreCard || esIdiomaCard)
                  ? ''
                  : esSemInvSocioculturalAnualCard
                    ? normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || st.customName || '')
                    : esSlotAreaTematicaCFO
                      ? catedraAreaCFO
                      : esElectivaProfesoradoCard
                        ? catedraElectivaProfCard
                      : esElectivaArqueologiaCard
                        ? catedraElectivaArqCard
                        : esMateriaMetodologicaEjercicioCard
                          ? catedraMetEjCard
                          : esMateriaElegida1985Cfo
                            ? normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || '')
                            : normalizarEtiquetaCatedra(st.customName || '');
                const catedrasDisponiblesMateria = (esSeminarioCatalogoCard || esSlotSeminarioCard || esElectivaLibreCard || esIdiomaCard)
                  ? []
                  : esElectivaProfesoradoCard
                    ? (catedraElectivaProfCard ? [catedraElectivaProfCard] : [])
                  : esElectivaArqueologiaCard
                    ? (catedraElectivaArqCard ? [catedraElectivaArqCard] : [])
                    : esMateriaMetodologicaEjercicioCard
                      ? (catedraMetEjCard ? [catedraMetEjCard] : [])
                      : matchCatalogoAreaCFO?.catedras?.length > 0
                        ? matchCatalogoAreaCFO.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
                        : Array.isArray(m.catedras) && m.catedras.length > 0
                          ? m.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
                          : parsearListaCatedras(m.catedra || '');
                const catedraRespaldo = (esSeminarioCatalogoCard || esSlotSeminarioCard || esElectivaLibreCard || esIdiomaCard)
                  ? ''
                  : esSemInvSocioculturalAnualCard
                    ? catedraSeleccionadaEstudiante
                    : esElectivaProfesoradoCard
                      ? catedraElectivaProfCard
                    : esElectivaArqueologiaCard
                      ? catedraElectivaArqCard
                      : esMateriaMetodologicaEjercicioCard
                        ? catedraMetEjCard
                        : (catedraSeleccionadaEstudiante ||
                          (catedrasDisponiblesMateria.length === 1 ? catedrasDisponiblesMateria[0] : ''));
                const esSeminarioCard =
                  Boolean(m.esCustomSeminario) ||
                  Boolean(st.desdeCatalogoSeminarios) ||
                  nombreMatCardLower.includes('seminario');
                const esSeminarioCard64 =
                  getHorasMateria(m) === 64 &&
                  (esSlotPstCFO(nombreMatCardLower) || esSlotSeminarioOrientacionCFO(nombreMatCardLower));

                const bloqueInferidoCard =
                  (m.bloque || '').toLowerCase() ||
                  (esMateriaCBC ? 'cbc' : '') ||
                  (cfgIdsSet.has(m.id) ? 'cfg' : '') ||
                  (cfoIdsSet.has(m.id) ? 'cfo' : '') ||
                  (onlyFavorites ? activeBlock : '');

                const tipoBadgeCodigo = esSeminarioCard ? 'seminario' : bloqueInferidoCard;

                const etapaLimpia = String(m.etapa || '').trim();
                const etapaSinBloque =
                  bloqueInferidoCard &&
                  normalizarTextoBusqueda(etapaLimpia) === normalizarTextoBusqueda(bloqueInferidoCard)
                    ? ''
                    : etapaLimpia;
                const etapaParaMostrar = onlyFavorites ? '' : etapaSinBloque;

                const iconoModalidadCard =
                  st.modalidadCursada === '100% virtual'
                    ? '💻'
                    : st.modalidadCursada === '100% presencial'
                      ? '🏛️'
                      : st.modalidadCursada === 'Híbrido'
                        ? '🔄'
                        : '🧭';
                const tituloMateriaPrincipal =
                  esMateriaCBC && st.materiaElectivaCBC
                    ? st.materiaElectivaCBC
                    : esSlotAreaTematicaCFO && materiaElegidaAreaCFO
                      ? materiaElegidaAreaCFO
                      : esSeminarioCatalogoCard && (st.customName || '').trim()
                        ? limpiarTituloSeminarioCFO((st.customName || '').trim())
                        : (esElectivaLibreCard || esMateriaMetodologicaEjercicioCard || esElectivaArqueologiaCard || esElectivaProfesoradoCard || (selectedPlan === '1985' && (((m.bloque || '').toLowerCase() === 'cfo') || cfoIdsSet.has(m.id) || activeBlock === 'cfo') && (nombreMatCardLower.includes('psicología') || nombreMatCardLower.includes('psicologia') || nombreMatCardLower.includes('sociología') || nombreMatCardLower.includes('sociologia')))) && (st.customName || '').trim()
                          ? (st.customName || '').trim()
                          : m.name;
                const horasAreaPersonalizadas =
                  st.horasOptativa !== undefined && st.horasOptativa !== '' && !Number.isNaN(Number(st.horasOptativa))
                    ? Number(st.horasOptativa)
                    : null;
                const horasMateriaCard =
                  esSlotAreaTematicaCFO
                    ? (horasAreaPersonalizadas ?? matchCatalogoAreaCFO?.horasCatalogo ?? getHorasMateria(m))
                    : getHorasMateria(m);

                return (
                  <div key={m.id} className="p-4 sm:p-5 hover:bg-slate-50 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {esSlotPstCard && (
                          <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                            PST
                          </span>
                        )}
                        {codigoMateria && (
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md border ${getBadgeCodigoStyle(tipoBadgeCodigo)}`}>
                            CÓD. {codigoMateria}
                          </span>
                        )}
                        {etapaParaMostrar && <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{etapaParaMostrar}</span>}
                        {esIdiomaCard ? (
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${esPromocional ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                            {esPromocional ? '✨ Promoción directa' : '📝 Examen final obligatorio'}
                          </span>
                        ) : esSeminarioCard64 ? (
                          <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border bg-sky-50 text-sky-800 border-sky-200">
                            {st.modalidadCursada ? `${iconoModalidadCard} Modalidad: ${st.modalidadCursada}` : `${iconoModalidadCard} Modalidad sin elegir`}
                          </span>
                        ) : (
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${esPromocional ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
                            {esPromocional ? '✨ Promoción directa' : '📝 Examen final obligatorio'}
                          </span>
                        )}
                        <span
                          title={`Carga horaria: ${horasMateriaCard} hs`}
                          style={{
                            backgroundColor: esMateriaCBC ? '#86efac' : '#bae6fd',
                            color: esMateriaCBC ? '#052e16' : '#0c4a6e',
                            borderColor: esMateriaCBC ? '#22c55e' : '#38bdf8'
                          }}
                          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full border text-[10px] font-black shrink-0 leading-none ${
                            esMateriaCBC ? 'bg-emerald-300 text-emerald-950 border-emerald-500' : 'bg-sky-200 text-sky-950 border-sky-400'
                          }`}
                        >
                          {horasMateriaCard}h
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <button type="button" onClick={() => handleUpdateMateria(m.id, 'favorita', !esFavorita)} className="p-1 rounded-lg hover:bg-amber-50 transition mt-0.5">
                          <Star className={`w-5 h-5 transition ${esFavorita ? 'fill-amber-400 text-amber-500 scale-110' : 'text-slate-300'}`} />
                        </button>
                        <div>
                          <h3 className="font-bold text-slate-800 text-base">{tituloMateriaPrincipal}</h3>
                          {esElectivaLibreCard && origenElectivaLibreTexto && (
                            <p className="text-[11px] font-medium text-slate-500 mt-0.5">{origenElectivaLibreTexto}</p>
                          )}
                          {esIdiomaCard ? (
                            idiomaElegidoCard && (
                              <p className="text-xs font-semibold text-sky-700 mt-0.5">{idiomaElegidoCard}</p>
                            )
                          ) : esSeminarioCatalogoCard ? (
                            docentesSeminarioCatalogoCard && (
                              <p className="text-xs font-semibold text-sky-700 mt-0.5">{docentesSeminarioCatalogoCard}</p>
                            )
                          ) : (
                            <>
                              {catedraRespaldo && (
                                <p className="text-xs font-semibold text-sky-700 mt-0.5">{catedraRespaldo}</p>
                              )}
                              {m.docenteAgregado && (
                                <p className="text-xs text-slate-500 mt-0.5">{m.docenteAgregado}</p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                      {m.esCustomSeminario && (
                        <button onClick={() => handleEliminarSeminarioPersonalizado(m.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"><Trash2 className="w-4 h-4" /></button>
                      )}
                      <button onClick={() => setActiveDetailMateria(m)} className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition">
                        <FileText className="w-3.5 h-3.5 text-sky-600" /> Libreta
                      </button>
                      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'pendiente')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'pendiente' || !st.estado ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}>Pend.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'cursando')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'cursando' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500'}`}>Curs.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'regularizada')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'regularizada' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500'}`}>Reg.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'aprobada')} className={`px-2.5 py-1 text-xs font-bold rounded-lg ${st.estado === 'aprobada' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500'}`}>Aprob.</button>
                      </div>
                      {esIdiomaCard ? (
                        (() => {
                          const p1Id = parseFloat(st.parcial1);
                          const p2Id = parseFloat(st.parcial2);
                          const p3Id = parseFloat(st.parcial3);
                          const validasId = [p1Id, p2Id, p3Id].filter(n => !isNaN(n) && n >= 0);
                          const notaCalculadaId = validasId.length > 0
                            ? redondearFFyL(validasId.reduce((a, b) => a + b, 0) / validasId.length).toString()
                            : '';
                          const notaMostradaId = st.nota !== undefined && st.nota !== '' ? st.nota : notaCalculadaId;
                          return (st.estado === 'aprobada' || notaMostradaId !== '') ? (
                            <input
                              type="number"
                              min="0"
                              max="10"
                              placeholder="Nota"
                              title="Nota final (promedio de parciales 1, 2 y 3)"
                              value={notaMostradaId}
                              onChange={(e) => handleUpdateMateria(m.id, 'nota', e.target.value)}
                              className="w-12 text-center bg-white border border-emerald-300 text-emerald-900 text-xs font-bold rounded-md py-1"
                            />
                          ) : null;
                        })()
                      ) : (st.estado === 'aprobada' || ((esMateriaCBC || cfgIdsSet.has(m.id) || cfoIdsSet.has(m.id)) && st.nota !== '')) && (
                        <input type="number" min="0" max="10" placeholder="Nota" value={st.nota || ''} onChange={(e) => handleUpdateMateria(m.id, 'nota', e.target.value)} className="w-12 text-center bg-white border border-emerald-300 text-emerald-900 text-xs font-bold rounded-md py-1" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

            )}        </main>
      </div>

      <footer className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>Diseñado en estado de <strong>liminidad académica</strong> para Ciencias Antropológicas · FFyL UBA.</p>
        <button onClick={() => setShowDonateModal(true)} className="flex items-center gap-2 bg-white hover:bg-sky-50 text-slate-800 border border-slate-300 px-4 py-2 rounded-xl font-bold transition">
          Invitame un mate 🧉
        </button>
      </footer>

      {showAvatarModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Camera className="w-4 h-4 text-sky-600" /> Elegí tu Antropólogo/a Histórico/a</h3>
              <button onClick={() => setShowAvatarModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
              {AVATARES_ANTROPOLOGIA.map((av) => {
                const esSeleccionado = avatarActual?.id === av.id;
                return (
                  <div key={av.id} onClick={() => handleCambiarAvatar(av)} className={`cursor-pointer rounded-2xl p-3 border text-center transition flex flex-col items-center justify-between space-y-2 ${esSeleccionado ? 'bg-sky-50 border-sky-500 shadow-md ring-2 ring-sky-400' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="relative">
                      <img src={av.img} alt={av.nombre} className="w-16 h-16 rounded-full object-cover shadow-md border-2 border-white" />
                      <span className="absolute -bottom-1 -right-1 text-sm bg-white rounded-full px-1">{av.emoji}</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-xs">{av.nombre}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{av.rol}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showDonateModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 text-center">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">🧉 Reciprocidad puaner</h3>
              <button onClick={() => setShowDonateModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <p className="text-xs text-slate-600">
              En este ciclo constante de <strong>dar, recibir y devolver</strong>, si el gestor te resulta útil para gestionar tu carrera y querés apoyar el proyecto con un mate virtual, ¡muchas gracias!
            </p>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-900 block">Alias de Mercado Pago:</span>
              <div className="flex items-center justify-between bg-white border border-sky-300 rounded-xl px-3.5 py-2.5">
                <span className="text-sm font-black text-slate-800 select-all">{MP_ALIAS}</span>
                <button type="button" onClick={handleCopyAlias} className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg ${copiedAlias ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'}`}>
                  {copiedAlias ? <><Check className="w-3.5 h-3.5" /> ¡Copiado!</> : <><Copy className="w-3.5 h-3.5" /> Copiar</>}
                </button>
              </div>
            </div>
            <button onClick={() => setShowDonateModal(false)} className="w-full bg-slate-900 text-white text-xs font-bold py-2.5 rounded-xl">Cerrar</button>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Sparkles className="w-4 h-4 text-sky-600" /> Historia de Avance</h3>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 font-bold text-xl">×</button>
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Elegí un fondo de /fondos/:</span>
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                {STORY_BACKGROUNDS.map((bg) => {
                  const activo = shareBgId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setShareBgId(bg.id)}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-bold border transition text-left ${
                        activo
                          ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-sky-400 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <img
                        src={bg.src}
                        alt={bg.label}
                        className="w-6 h-8 rounded object-cover shrink-0 border border-slate-300 bg-slate-200"
                      />
                      <span className="truncate">{bg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-center bg-slate-100 p-3 rounded-2xl border border-slate-200 relative">
              <canvas ref={canvasRef} width={1080} height={1920} className="w-56 h-auto rounded-xl shadow-lg border border-slate-300" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button type="button" onClick={() => setQuoteIndex(prev => prev + 1)} className="flex items-center justify-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-bold py-3 px-3 rounded-xl transition border border-sky-300" title="Cambiar frase">
                <RefreshCw className="w-4 h-4 text-sky-700" /> Cambiar frase
              </button>
              <button type="button" onClick={handleDownloadStory} className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl transition">
                <Download className="w-4 h-4" /> Descargar PNG
              </button>
              <button type="button" onClick={handleNativeShare} className="flex-1 flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold py-3 rounded-xl transition">
                <Share2 className="w-4 h-4" /> Compartir
              </button>
            </div>
          </div>
        </div>
      )}

      {activeDetailMateria && (() => {
        const mat = activeDetailMateria;
        const st = studentData[selectedPlan]?.[mat.id] || {};
        const regimenActual = st.regimen || (mat.regimen === 'final' ? 'final' : 'promocion');
        const esPromocional = regimenActual === 'promocion';

        const esCBC = activeBlock === 'cbc' || cbcIdsSet.has(mat.id);
        const esCFG = activeBlock === 'cfg' || cfgIdsSet.has(mat.id);
        const esCFO = activeBlock === 'cfo' || cfoIdsSet.has(mat.id);
        const esIdioma = activeBlock === 'idiomas';
        const esElectiva = activeBlock === 'electivas';
        const horasMateriaDetalle = getHorasMateria(mat);

        const catedraMateriaBD = normalizarEtiquetaCatedra(mat.catedra || '');
        const opcionesCatedraBD = Array.isArray(mat.catedras) && mat.catedras.length > 0
          ? mat.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
          : (catedraMateriaBD ? [catedraMateriaBD] : []);

        const esElectivaProfCFG = Boolean(esProfesorado2023 && esCFG && mat.esElectivaProfesoradoCFG);
        const orientacionElectivaProfCFG = st.orientacionElectivaCFG || '';
        const opcionesMateriasElectivasProfCFG = ELECTIVAS_CFG_PROFESORADO_2023[orientacionElectivaProfCFG] || [];

        const esElectivaCsEducacionCFE = Boolean(
          esProfesorado2023 &&
          esCFO &&
          (mat.esElectivaCsEducacionCFE ||
            mat.id === 'cfe-ed-1' ||
            mat.id === 'cfe-ed-2' ||
            normalizarTextoBusqueda(mat.name || '').includes('materia cs. de la educacion') ||
            normalizarTextoBusqueda(mat.name || '').includes('electiva de cs. de la educacion'))
        );
        const opcionesElectivasEduOcupadasEnOtras = new Set();
        if (esElectivaCsEducacionCFE) {
          CFE_PROFESORADO_2023_MATERIAS.forEach(el => {
            if (el.esElectivaCsEducacionCFE && el.id !== mat.id) {
              const otraVal = studentData[selectedPlan]?.[el.id]?.customName;
              if (OPCIONES_ELECTIVAS_CS_EDUCACION_CFE.includes(otraVal)) {
                opcionesElectivasEduOcupadasEnOtras.add(otraVal);
              }
            }
          });
        }

        const nombreMatLower = (mat.name || '').toLowerCase();
        const esSeminarioCuatrimestral64 =
          horasMateriaDetalle === 64 &&
          (esSlotPstCFO(nombreMatLower) || esSlotSeminarioOrientacionCFO(nombreMatLower));
        const modalidadActual = st.modalidadCursada || '';
        const esSeminarioCargadoCatalogo = Boolean(st.desdeCatalogoSeminarios) || (esSeminarioCuatrimestral64 && Boolean(st.customName));

        const esMateriaMetodologicaEjercicio =
          nombreMatLower.includes('materia metodológica') ||
          nombreMatLower.includes('materia metodologica') ||
          nombreMatLower.includes('ejercicio profesional');

        const esPsicologia1985CFO =
          selectedPlan === '1985' &&
          esCFO &&
          (nombreMatLower.includes('psicología general o evolutiva') ||
            nombreMatLower.includes('psicologia general o evolutiva') ||
            nombreMatLower.includes('psicología general') ||
            nombreMatLower.includes('psicologia general') ||
            nombreMatLower.includes('psicología evolutiva') ||
            nombreMatLower.includes('psicologia evolutiva'));

        const esTeoriaSociologica1985CFO =
          selectedPlan === '1985' &&
          esCFO &&
          (nombreMatLower.includes('teoría sociológica o sociología de la educación') ||
            nombreMatLower.includes('teoria sociologica o sociologia de la educacion') ||
            nombreMatLower.includes('teoría sociológica') ||
            nombreMatLower.includes('teoria sociologica') ||
            nombreMatLower.includes('sociología de la educación') ||
            nombreMatLower.includes('sociologia de la educacion'));

        const esElectivaArqueologiaCFO =
          esCFO &&
          (nombreMatLower.includes('materia electiva arqueología') ||
            nombreMatLower.includes('materia electiva arqueologia') ||
            nombreMatLower.includes('electiva arqueología') ||
            nombreMatLower.includes('electiva arqueologia'));

        const materiasElectivasArqCFO = (orientationObj.cfo || []).filter(m => {
          const n = (m.name || '').toLowerCase();
          return (
            n.includes('materia electiva arqueología') ||
            n.includes('materia electiva arqueologia') ||
            n.includes('electiva arqueología') ||
            n.includes('electiva arqueologia')
          );
        });

        const opcionesElectivasOcupadasEnOtras = new Set();
        if (esElectivaArqueologiaCFO) {
          materiasElectivasArqCFO.forEach(el => {
            if (el.id !== mat.id) {
              const otraVal = studentData[selectedPlan]?.[el.id]?.customName;
              if (OPCIONES_ELECTIVAS_ARQUEOLOGIA.includes(otraVal)) {
                opcionesElectivasOcupadasEnOtras.add(otraVal);
              }
            }
          });
        }

        const esElectivaSociocultural =
          selectedOrientation === 'sociocultural' &&
          (esElectiva || nombreMatLower.includes('electiva') || nombreMatLower.includes('área temática') || nombreMatLower.includes('area tematica'));

        const esElectivaLibreUBA =
          esElectivaSociocultural &&
          (nombreMatLower.includes('cualquier orientación') ||
            nombreMatLower.includes('cualquier orientacion') ||
            nombreMatLower.includes('facultad') ||
            nombreMatLower.includes('libre'));

        const esElectivaAreaTematica =
          esElectivaSociocultural && !esElectivaLibreUBA;

        const areaSeleccionada = st.areaTematicaElectiva || '';
        const materiasAreaSeleccionada = AREAS_TEMATICAS_SOCIOCULTURAL[areaSeleccionada] || [];

        const p1 = parseFloat(st.parcial1);
        const p2 = parseFloat(st.parcial2);
        const p3 = parseFloat(st.parcial3);

        const f1 = parseFloat(st.final1);
        const f2 = parseFloat(st.final2);
        const f3 = parseFloat(st.final3);

        const instanciasCBC = [p1, p2].filter(n => !isNaN(n) && n >= 0);
        const promedioExactoCBC = instanciasCBC.length === 2 ? (instanciasCBC[0] + instanciasCBC[1]) / 2 : null;
        const notaFinalCBC = promedioExactoCBC !== null ? redondearUBAXXI(promedioExactoCBC) : null;

        const instanciasCFG = (esPromocional ? [p1, p2, p3] : [p1, p2]).filter(n => !isNaN(n) && n >= 0);
        const promedioExactoCFG = instanciasCFG.length > 0
          ? (instanciasCFG.reduce((a, b) => a + b, 0) / instanciasCFG.length)
          : null;
        const notaParcialesCFG = promedioExactoCFG !== null ? redondearFFyL(promedioExactoCFG) : null;

        const intentosFinalesCFG = [f1, f2, f3].filter(n => !isNaN(n) && n >= 0);
        const promedioFinalesCFG = intentosFinalesCFG.length > 0
          ? (intentosFinalesCFG.reduce((a, b) => a + b, 0) / intentosFinalesCFG.length)
          : null;
        const notaFinalAprobadaCFG = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);
        const notaDefinitivaCFG = (notaFinalAprobadaCFG !== undefined && promedioFinalesCFG !== null && promedioExactoCFG !== null)
          ? redondearFFyL((promedioExactoCFG + promedioFinalesCFG) / 2)
          : null;

        const validasParciales = [p1, p2, p3].filter(n => !isNaN(n) && n >= 1);
        const promedioParcialesCalc = validasParciales.length > 0 ? (validasParciales.reduce((a, b) => a + b, 0) / validasParciales.length) : 0;

        const logroPromocion = esCBC
          ? (notaFinalCBC !== null && notaFinalCBC >= 7)
          : esCFG
            ? (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG >= 7)
            : (esPromocional && validasParciales.length >= 2 && promedioParcialesCalc >= 7);

        const vaAFinalIndirectoCBC = esCBC && notaFinalCBC !== null && notaFinalCBC >= 4 && notaFinalCBC < 7;
        const reprobadoParcialesCBC = esCBC && notaFinalCBC !== null && notaFinalCBC < 4;

        const vaAFinalCFG = esCFG && !logroPromocion && (
          (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG >= 4 && notaParcialesCFG < 7) ||
          (!esPromocional && instanciasCFG.length === 2 && notaParcialesCFG !== null && notaParcialesCFG >= 4)
        );
        const reprobadoParcialesCFG = esCFG && (
          (esPromocional && instanciasCFG.length === 3 && notaParcialesCFG !== null && notaParcialesCFG < 4) ||
          (!esPromocional && instanciasCFG.length === 2 && notaParcialesCFG !== null && notaParcialesCFG < 4)
        );

        const ocultarTercerParcial = !esIdioma && (esCBC || (esCFG && !esPromocional));
        const aplazosCBCList = Array.isArray(st.aplazosCBC) ? st.aplazosCBC : [];
        const aplazosCFGList = Array.isArray(st.aplazosCFG) ? st.aplazosCFG : [];
        const aplazosCFOList = Array.isArray(st.aplazosCFO) ? st.aplazosCFO : [];

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {esCBC && st.materiaElectivaCBC
                      ? st.materiaElectivaCBC
                      : (esSlotPstCFO(mat.name || '') && (Boolean(st.desdeCatalogoSeminarios) || Boolean((st.customName || '').trim())))
                        ? limpiarTituloSeminarioCFO((st.customName || '').trim())
                        : (esElectivaLibreUBA || esMateriaMetodologicaEjercicio || esElectivaArqueologiaCFO || esElectivaProfCFG || esElectivaCsEducacionCFE || esPsicologia1985CFO || esTeoriaSociologica1985CFO) && (st.customName || '').trim()
                          ? (st.customName || '').trim()
                          : (st.materiaAreaTematicaCFO || mat.name)}
                  </h3>
                  {!(esCFO && esSlotPstCFO(mat.name || '') && esSeminarioCargadoCatalogo) && !esElectivaLibreUBA && (() => {
                    if (esIdioma) {
                      const idiomaElegidoModal = (st.customName || '').trim();
                      return idiomaElegidoModal ? <p className="text-xs font-bold text-sky-700 mt-0.5">{idiomaElegidoModal}</p> : null;
                    }
                    if (esElectivaProfCFG || esElectivaCsEducacionCFE) {
                      const selProf = (st.customName || '').trim();
                      if (!selProf) return null;
                      const catProf = normalizarEtiquetaCatedra(
                        st.catedraAreaTematicaCFO ||
                        buscarCatedraPorCodigoONombre(st.codigoOptativa || buscarCodigoPorNombreYCatedra(selProf, ''), selProf) ||
                        ''
                      );
                      return catProf ? <p className="text-xs font-bold text-sky-700 mt-0.5">{catProf}</p> : null;
                    }
                    if (esElectivaArqueologiaCFO) {
                      const selArq = (st.customName || '').trim();
                      if (!selArq) return null;
                      const dbMatchArq = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).find(
                        (item) =>
                          item?.activa !== false &&
                          (item?.plan || '') === selectedPlan &&
                          normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(selArq)
                      );
                      const metaDbArq = dbMatchArq?.metadata && typeof dbMatchArq.metadata === 'object' ? dbMatchArq.metadata : {};
                      const catArq = normalizarEtiquetaCatedra(
                        metaDbArq.catedra ||
                        dbMatchArq?.etapa ||
                        buscarCatedraPorCodigoONombre(
                          dbMatchArq?.codigo || buscarCodigoPorNombreYCatedra(selArq, ''),
                          selArq
                        ) ||
                        ''
                      );
                      return catArq ? <p className="text-xs font-bold text-sky-700 mt-0.5">{catArq}</p> : null;
                    }
                    if (esMateriaMetodologicaEjercicio) {
                      const selMet = (st.customName || '').trim();
                      if (!selMet) return null;
                      const dbMatchMet = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).find(
                        (item) =>
                          item?.activa !== false &&
                          (item?.plan || '') === selectedPlan &&
                          normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(selMet)
                      );
                      const metaDbMet = dbMatchMet?.metadata && typeof dbMatchMet.metadata === 'object' ? dbMatchMet.metadata : {};
                      const catMet = normalizarEtiquetaCatedra(
                        st.catedraAreaTematicaCFO ||
                        metaDbMet.catedra ||
                        dbMatchMet?.etapa ||
                        buscarCatedraPorCodigoONombre(
                          st.codigoOptativa || dbMatchMet?.codigo || buscarCodigoPorNombreYCatedra(selMet, ''),
                          selMet
                        ) ||
                        ''
                      );
                      return catMet ? <p className="text-xs font-bold text-sky-700 mt-0.5">{catMet}</p> : null;
                    }
                    if (esSeminarioCuatrimestral64) {
                      const tituloSemDirecto = limpiarTituloSeminarioCFO(st.customName || '') || (st.customName || '').trim();
                      return tituloSemDirecto ? <p className="text-xs font-bold text-sky-700 mt-0.5">{tituloSemDirecto}</p> : null;
                    }
                    const catLabel = normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || st.customName || '') || (opcionesCatedraBD.length === 1 ? opcionesCatedraBD[0] : '');
                    return catLabel ? <p className="text-xs font-bold text-sky-700 mt-0.5">{catLabel}</p> : null;
                  })()}
                  <p className="text-[10px] text-slate-500">Configuración, selección de cátedra y notas</p>
                  <p className="text-[11px] font-bold text-sky-800 mt-0.5">
                    Carga horaria asignada: {(st.horasOptativa !== undefined && st.horasOptativa !== '' && !Number.isNaN(Number(st.horasOptativa))) ? Number(st.horasOptativa) : horasMateriaDetalle} hs
                  </p>
                </div>
                <button onClick={() => setActiveDetailMateria(null)} className="text-slate-400 font-bold text-xl">×</button>
              </div>

              {esSeminarioCargadoCatalogo && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-red-900">
                    ¿Cargaste un seminario que no correspondía? Podés eliminarlo para dejar este espacio vacío.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleVaciarSeminarioEnLibreta(mat.id)}
                    className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Eliminar seminario
                  </button>
                </div>
              )}

              {(() => {
                const textoMateria = `${mat.id || ''} ${mat.name || ''} ${mat.etapa || ''}`.toLowerCase();
                const esOptativa = textoMateria.includes('optativa') && !mat.esCustomSeminario && !esElectivaSociocultural && !esElectivaProfCFG && !esElectivaCsEducacionCFE;

                if (!esOptativa) return null;

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Facultad:</label>
                      <select
                        value={st.facultadElectiva || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar facultad --</option>
                        {FACULTADES_UBA.map((fac) => (
                          <option key={fac} value={fac}>{fac}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Carrera:</label>
                      <input
                        type="text"
                        placeholder="Escribí la carrera..."
                        value={st.carreraElectiva || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Nombre de la materia:</label>
                      <input
                        type="text"
                        placeholder="Escribí el nombre de la materia optativa..."
                        value={st.customName || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Código de materia:</label>
                      <input
                        type="text"
                        placeholder="Ej: 17001"
                        value={st.codigoOptativa || ''}
                        onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                      />
                    </div>
                  </div>
                );
              })()}

              {esIdioma && (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione el Idioma:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => {
                      const selNombre = e.target.value;
                      handleUpdateMateria(mat.id, 'customName', selNombre);
                      if (!selNombre) {
                        handleUpdateMateria(mat.id, 'codigoOptativa', '');
                        handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', '');
                        return;
                      }
                      const matchesDb = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                        (item) =>
                          item?.activa !== false &&
                          (item?.plan || '') === selectedPlan &&
                          normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(selNombre)
                      );
                      const codDb =
                        matchesDb.map((x) => (x?.codigo || '').trim()).find(Boolean) ||
                        buscarCodigoPorNombreYCatedra(selNombre, '') ||
                        '';
                      const catsDb = parsearListaCatedras(
                        matchesDb.map((x) => {
                          const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                          return mObj.catedra || x?.etapa || '';
                        })
                      );
                      const catRes = catsDb.join(' / ') || buscarCatedraPorCodigoONombre(codDb, selNombre) || '';
                      handleUpdateMateria(mat.id, 'codigoOptativa', codDb);
                      handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', catRes);
                    }}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Elija el idioma --</option>
                    <option value="Inglés">Inglés</option>
                    <option value="Portugués">Portugués</option>
                    <option value="Francés">Francés</option>
                    <option value="Italiano">Italiano</option>
                    <option value="Alemán">Alemán</option>
                    <option value="Quechua">Quechua</option>
                    <option value="Guaraní">Guaraní</option>
                  </select>
                </div>
              )}

              {esCBC && (() => {
                const esEleccionCBC = esCasilleroElectivoCBC(mat.name);
                const nombreMat = (esEleccionCBC && st.materiaElectivaCBC ? st.materiaElectivaCBC : mat.name).toLowerCase();
                let opcionesCatedras = [];

                if (nombreMat.includes('antropología')) {
                  opcionesCatedras = ['Cátedra Vargas'];
                } else if (nombreMat.includes('filosofía')) {
                  opcionesCatedras = ['Cátedra Beraldi'];
                } else if (nombreMat.includes('sociedad y estado')) {
                  opcionesCatedras = ['Cátedra Denkberg', 'Cátedra Pedrosa'];
                } else if (nombreMat.includes('pensamiento científico')) {
                  opcionesCatedras = ['Cátedra Buacar', 'Cátedra Gimeno', 'Cátedra Perot'];
                } else if (nombreMat.includes('economía')) {
                  opcionesCatedras = ['Cátedra Di Pelino', 'Cátedra Miliá'];
                } else if (nombreMat.includes('psicología')) {
                  opcionesCatedras = ['Cátedra Quattrocchi', 'Cátedra Fiotti'];
                } else if (nombreMat.includes('semiología')) {
                  opcionesCatedras = ['Cátedra Verzero'];
                } else if (nombreMat.includes('sociología')) {
                  opcionesCatedras = ['Cátedra Bustos'];
                } else {
                  opcionesCatedras = ['Cátedra Denkberg', 'Cátedra Pedrosa'];
                }

                const materiaElectivaBdSeleccionada = esEleccionCBC && st.materiaElectivaCBC
                  ? getMateriasCatalogoParaBloque('cbc').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(st.materiaElectivaCBC)
                    )
                  : null;
                const opcionesCatedraElectivaBD =
                  materiaElectivaBdSeleccionada && Array.isArray(materiaElectivaBdSeleccionada.catedras)
                    ? materiaElectivaBdSeleccionada.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
                    : [];
                const opcionesCbcFinales = esEleccionCBC
                  ? (opcionesCatedraElectivaBD.length > 0 ? opcionesCatedraElectivaBD : opcionesCatedras)
                  : (opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedras);
                const opcionesElectivasCbcDisponibles = getOpcionesElectivasCBC();

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    {esEleccionCBC && (
                      <div>
                        <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia Electiva del CBC:</label>
                        <select
                          value={st.materiaElectivaCBC || ''}
                          onChange={(e) => {
                            handleUpdateMateria(mat.id, 'materiaElectivaCBC', e.target.value);
                            handleUpdateMateria(mat.id, 'customName', '');
                          }}
                          className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                        >
                          <option value="">-- Seleccionar materia --</option>
                          {opcionesElectivasCbcDisponibles.map((opMat) => (
                            <option key={opMat} value={opMat}>{opMat}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Cátedra del CBC:</label>
                      <select
                        value={normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '')}
                        onChange={(e) => handleUpdateMateria(mat.id, 'customName', normalizarEtiquetaCatedra(e.target.value))}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar cátedra --</option>
                        {opcionesCbcFinales.map((cat, idx) => {
                          const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                          return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                );
              })()}

              {esElectivaProfCFG && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Orientación:</label>
                    <select
                      value={orientacionElectivaProfCFG}
                      onChange={(e) => {
                        handleUpdateMateria(mat.id, 'orientacionElectivaCFG', e.target.value);
                        handleUpdateMateria(mat.id, 'customName', '');
                      }}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar orientación --</option>
                      {Object.keys(ELECTIVAS_CFG_PROFESORADO_2023).map((ori) => (
                        <option key={ori} value={ori}>{ori}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la Materia:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => {
                        const selNombre = e.target.value;
                        handleUpdateMateria(mat.id, 'customName', selNombre);
                        if (!selNombre) {
                          handleUpdateMateria(mat.id, 'codigoOptativa', '');
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', '');
                          return;
                        }
                        const matchesDb = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                          (item) =>
                            item?.activa !== false &&
                            (item?.plan || '') === selectedPlan &&
                            normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(selNombre)
                        );
                        const codDb =
                          matchesDb.map((x) => (x?.codigo || '').trim()).find(Boolean) ||
                          buscarCodigoPorNombreYCatedra(selNombre, '') ||
                          '';
                        const catsDb = parsearListaCatedras(
                          matchesDb.map((x) => {
                            const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                            return mObj.catedra || x?.etapa || '';
                          })
                        );
                        const catRes = catsDb.join(' / ') || buscarCatedraPorCodigoONombre(codDb, selNombre) || '';
                        handleUpdateMateria(mat.id, 'codigoOptativa', codDb);
                        handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', catRes);
                      }}
                      disabled={!orientacionElectivaProfCFG}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">
                        {orientacionElectivaProfCFG ? '-- Seleccionar materia --' : '-- Primero elegí una orientación --'}
                      </option>
                      {opcionesMateriasElectivasProfCFG.map((opcionMat) => (
                        <option key={opcionMat} value={opcionMat}>{opcionMat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {esCFG && !esElectivaProfCFG && (() => {
                const nombreMat = mat.name.toLowerCase();
                const idMat = mat.id.toLowerCase();
                let opcionesCatedrasCFG = [];

                if (nombreMat.includes('epistemología') || idMat.includes('epistemologia')) {
                  opcionesCatedrasCFG = ['Cátedra Glavich', 'Cátedra Hernández'];
                } else if (nombreMat.includes('historia y teoría de la antropología 1') || nombreMat.includes('historia y teoria de la antropología 1') || idMat.includes('antropologia-1') || idMat.includes('historia-1')) {
                  opcionesCatedrasCFG = ['Cátedra Roca'];
                } else if (nombreMat.includes('historia y teoría de la antropología 2') || nombreMat.includes('historia y teoria de la antropología 2') || idMat.includes('antropologia-2') || idMat.includes('historia-2')) {
                  opcionesCatedrasCFG = ['Cátedra Brac', 'Cátedra Garaño'];
                } else if (nombreMat.includes('problemas de antropología económica') || idMat.includes('economica')) {
                  opcionesCatedrasCFG = ['Cátedra Petz - Scaglia'];
                } else if (nombreMat.includes('problemas de antropología simbólica') || idMat.includes('simbolica')) {
                  opcionesCatedrasCFG = ['Cátedra Wright'];
                } else if (nombreMat.includes('antropología biológica') || idMat.includes('biologica')) {
                  opcionesCatedrasCFG = ['Cátedra Avena'];
                } else if (nombreMat.includes('introducción a la arqueología') || idMat.includes('arqueologia')) {
                  opcionesCatedrasCFG = ['Cátedra Lanza'];
                } else if (nombreMat.includes('arqueología, legislación y comunidad') || idMat.includes('legislacion')) {
                  opcionesCatedrasCFG = ['Cátedra Salerno'];
                } else if (nombreMat.includes('problemas de antropología social y política') || idMat.includes('social-y-politica')) {
                  opcionesCatedrasCFG = ['Cátedra Novaro - Manzano', 'Cátedra Balbi', 'Cátedra Pita'];
                } else {
                  opcionesCatedrasCFG = ['Cátedra por confirmar'];
                }

                const opcionesCfgFinales = opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedrasCFG;

                return (
                  <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la Cátedra del CFG:</label>
                    <select
                      value={normalizarEtiquetaCatedra(st.customName || '') || (st.customName || '')}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', normalizarEtiquetaCatedra(e.target.value))}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar cátedra --</option>
                      {opcionesCfgFinales.map((cat, idx) => {
                        const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                        return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                      })}
                    </select>
                  </div>
                );
              })()}

              {esElectivaCsEducacionCFE && (
                <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la Materia Electiva de Cs. de la Educación:</label>
                  <select
                    value={st.customName || ''}
                    onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                    className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                  >
                    <option value="">-- Seleccionar materia --</option>
                    {OPCIONES_ELECTIVAS_CS_EDUCACION_CFE.map((opcionMat) => (
                      <option
                        key={opcionMat}
                        value={opcionMat}
                        disabled={opcionesElectivasEduOcupadasEnOtras.has(opcionMat)}
                      >
                        {opcionMat}{opcionesElectivasEduOcupadasEnOtras.has(opcionMat) ? ' (Ya elegida en la otra electiva)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {esCFO && !esElectivaLibreUBA && !esElectivaCsEducacionCFE && !(esSlotPstCFO(mat.name || '') && esSeminarioCargadoCatalogo) && ((esPsicologia1985CFO || esTeoriaSociologica1985CFO) ? (() => {
                const opcionesMateria1985 = esPsicologia1985CFO ? OPCIONES_PSICOLOGIA_1985 : OPCIONES_TEORIA_SOCIOLOGICA_1985;
                const materiaElegida1985 = st.customName || '';
                const matchesDb1985 = materiaElegida1985
                  ? (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                      (item) =>
                        item?.activa !== false &&
                        (item?.plan || '') === selectedPlan &&
                        normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(materiaElegida1985)
                    )
                  : [];
                const opcionesCatedra1985 = parsearListaCatedras(
                  matchesDb1985.map((x) => {
                    const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                    return mObj.catedra || x?.etapa || '';
                  })
                );
                const catedraActual1985 = normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || '');

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la materia:</label>
                      <select
                        value={materiaElegida1985}
                        onChange={(e) => {
                          const selNombre = e.target.value;
                          handleUpdateMateria(mat.id, 'customName', selNombre);
                          if (!selNombre) {
                            handleUpdateMateria(mat.id, 'codigoOptativa', '');
                            handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', '');
                            return;
                          }
                          const matchesDb = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter(
                            (item) =>
                              item?.activa !== false &&
                              (item?.plan || '') === selectedPlan &&
                              normalizarTextoBusqueda(item?.nombre || '') === normalizarTextoBusqueda(selNombre)
                          );
                          const codDb = matchesDb.map((x) => String(x?.codigo ?? '').trim().replace(/\.0+$/, '')).find(Boolean) || '';
                          const catsDb = parsearListaCatedras(
                            matchesDb.map((x) => {
                              const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                              return mObj.catedra || x?.etapa || '';
                            })
                          );
                          handleUpdateMateria(mat.id, 'codigoOptativa', codDb);
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', catsDb.length === 1 ? catsDb[0] : '');
                        }}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar opción --</option>
                        {opcionesMateria1985.map((opcion) => (
                          <option key={opcion} value={opcion}>{opcion}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Seleccione la cátedra:</label>
                      <select
                        value={catedraActual1985}
                        onChange={(e) => {
                          const selCat = normalizarEtiquetaCatedra(e.target.value);
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', selCat);
                          if (materiaElegida1985) {
                            const matchConCat = matchesDb1985.find((x) => {
                              const mObj = x?.metadata && typeof x.metadata === 'object' ? x.metadata : {};
                              const catsItem = parsearListaCatedras(mObj.catedra || x?.etapa || '');
                              return catsItem.includes(selCat);
                            });
                            const codRes =
                              (matchConCat?.codigo !== undefined && matchConCat?.codigo !== null
                                ? String(matchConCat.codigo).trim().replace(/\.0+$/, '')
                                : '') ||
                              matchesDb1985.map((x) => String(x?.codigo ?? '').trim().replace(/\.0+$/, '')).find(Boolean) ||
                              '';
                            handleUpdateMateria(mat.id, 'codigoOptativa', codRes);
                          }
                        }}
                        disabled={!materiaElegida1985}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        <option value="">
                          {materiaElegida1985
                            ? (opcionesCatedra1985.length > 0 ? '-- Seleccionar cátedra --' : '-- Sin cátedras cargadas en BD para esta materia --')
                            : '-- Primero elegí una materia --'}
                        </option>
                        {catedraActual1985 && !opcionesCatedra1985.includes(catedraActual1985) && (
                          <option value={catedraActual1985}>{catedraActual1985}</option>
                        )}
                        {opcionesCatedra1985.map((catOp) => (
                          <option key={catOp} value={catOp}>{catOp}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })() : esMateriaMetodologicaEjercicio ? (() => {
                const planActual = selectedPlan || '2023';
                const candidatasBD = (Array.isArray(materiasCatalogo) ? materiasCatalogo : []).filter((m) => {
                  if (m?.activa === false) return false;
                  if ((m?.plan || '') !== planActual) return false;
                  const bloqueMat = (m?.bloque || '').toLowerCase();
                  if (bloqueMat && bloqueMat !== 'cfo') return false;
                  const oriMat = (m?.orientacion || 'sociocultural').toLowerCase();
                  if (oriMat && oriMat !== 'sociocultural' && oriMat !== 'comun' && oriMat !== 'todas') {
                    return false;
                  }
                  const nomLower = (m?.nombre || '').toLowerCase();
                  if (
                    nomLower.includes('materia metodológica') ||
                    nomLower.includes('materia metodologica')
                  ) {
                    return false;
                  }
                  return (
                    nomLower.includes('enfoque cuantitativo') ||
                    nomLower.includes('ejercicio profesional') ||
                    OPCIONES_MATERIA_METODOLOGICA_EJERCICIO.some(
                      (op) => op.toLowerCase() === nomLower
                    )
                  );
                });

                const opcionesDesdeBD = candidatasBD.map((m, idx) => {
                  const meta = m?.metadata && typeof m.metadata === 'object' ? m.metadata : {};
                  const codigoResuelto =
                    (m?.codigo || '').trim() ||
                    (planActual === '2023' ? buscarCodigoPorNombreYCatedra(m?.nombre || '', meta.catedra || m?.etapa || '') : '') ||
                    '';
                  const catedraResuelta = normalizarEtiquetaCatedra(
                    meta.catedra ||
                    m?.etapa ||
                    (planActual === '2023' ? buscarCatedraPorCodigoONombre(codigoResuelto, m?.nombre || '') : '') ||
                    ''
                  );
                  const horasResueltas =
                    m?.horas !== null && m?.horas !== undefined && !Number.isNaN(Number(m.horas))
                      ? String(m.horas)
                      : '';
                  const regimenResuelto = (m?.regimen_default || '').trim();

                  return {
                    key: m?.id || `${m?.nombre || 'mat'}-${idx}`,
                    nombre: (m?.nombre || '').trim(),
                    codigo: codigoResuelto,
                    catedra: catedraResuelta,
                    horas: horasResueltas,
                    regimen: regimenResuelto
                  };
                });

                const opcionesDesdeBDUnicas = [];
                const nombresVistosBD = new Set();
                opcionesDesdeBD.forEach((op) => {
                  const normNom = normalizarTextoBusqueda(op.nombre);
                  if (normNom && !nombresVistosBD.has(normNom)) {
                    nombresVistosBD.add(normNom);
                    opcionesDesdeBDUnicas.push(op);
                  }
                });

                const opcionesDisponibles = opcionesDesdeBDUnicas.length > 0
                  ? opcionesDesdeBDUnicas
                  : OPCIONES_MATERIA_METODOLOGICA_EJERCICIO.map((nombreOp, idx) => {
                      const codFallback = buscarCodigoPorNombreYCatedra(nombreOp, '') || '';
                      return {
                        key: `opcion-met-${idx}`,
                        nombre: nombreOp,
                        codigo: codFallback,
                        catedra: buscarCatedraPorCodigoONombre(codFallback, nombreOp) || '',
                        horas: '',
                        regimen: ''
                      };
                    });

                return (
                  <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la materia:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => {
                        const elegidaNombre = e.target.value;
                        const match = opcionesDisponibles.find((op) => op.nombre === elegidaNombre);
                        handleUpdateMateria(mat.id, 'customName', elegidaNombre);
                        if (!elegidaNombre) {
                          handleUpdateMateria(mat.id, 'codigoOptativa', '');
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', '');
                          handleUpdateMateria(mat.id, 'horasOptativa', '');
                        } else if (match) {
                          if (match.codigo) {
                            handleUpdateMateria(mat.id, 'codigoOptativa', match.codigo);
                          }
                          if (match.catedra) {
                            handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', match.catedra);
                          }
                          if (match.horas) {
                            handleUpdateMateria(mat.id, 'horasOptativa', match.horas);
                          }
                          if (match.regimen) {
                            handleUpdateMateria(mat.id, 'regimen', match.regimen);
                          }
                        }
                      }}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar opción --</option>
                      {opcionesDisponibles.map((op) => (
                        <option key={op.key} value={op.nombre}>
                          {op.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })() : esElectivaArqueologiaCFO ? (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <div>
                    <label className="text-xs font-bold uppercase text-sky-900 block mb-1">Nombre de la materia electiva:</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar opción --</option>
                      {OPCIONES_ELECTIVAS_ARQUEOLOGIA.map((opcion) => (
                        <option
                          key={opcion}
                          value={opcion}
                          disabled={opcionesElectivasOcupadasEnOtras.has(opcion)}
                        >
                          {opcion}{opcionesElectivasOcupadasEnOtras.has(opcion) ? ' (Ya elegida en la otra electiva)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (() => {
                const nombreMat = (mat.name || '').toLowerCase();
                const idMat = (mat.id || '').toLowerCase();
                let opcionesCatedrasCFO = [];

                if (nombreMat.includes('sociedades, culturas y estados') || idMat.includes('soc-1')) {
                  opcionesCatedrasCFO = ['Cátedra Estruch - Rodríguez', 'Cátedra Zanolli'];
                } else if (nombreMat.includes('pueblos indígenas americanos') || idMat.includes('soc-2') || idMat.includes('arq-2')) {
                  opcionesCatedrasCFO = ['Cátedra Lenton'];
                } else if (nombreMat.includes('procesos culturales, folklore') || idMat.includes('soc-3')) {
                  opcionesCatedrasCFO = ['Cátedra Fischman', 'Cátedra Crespo'];
                } else if (nombreMat.includes('antropología lingüística') || idMat.includes('soc-4')) {
                  opcionesCatedrasCFO = ['Cátedra Skura - Hecht'];
                } else if (nombreMat.includes('teoría social') || idMat.includes('soc-5')) {
                  opcionesCatedrasCFO = ['Cátedra Cabrera - Murgida'];
                } else if (nombreMat.includes('teorías de la subjetividad') || idMat.includes('soc-6')) {
                  opcionesCatedrasCFO = ['Cátedra Varela - Orellano'];
                } 
                else if (nombreMat.includes('arqueología de áfrica') || idMat.includes('arq-1')) {
                  opcionesCatedrasCFO = ['Cátedra Franco'];
                } else if (nombreMat.includes('arqueología americana y argentina i') || idMat.includes('arq-2')) {
                  opcionesCatedrasCFO = ['Cátedra Mondini'];
                } else if (nombreMat.includes('arqueología americana y argentina ii') || idMat.includes('arq-3')) {
                  opcionesCatedrasCFO = ['Cátedra Williams'];
                } else if (nombreMat.includes('arqueología argentina') || idMat.includes('arq-4')) {
                  opcionesCatedrasCFO = ['Cátedra Scheinsohn'];
                } else if (nombreMat.includes('materiales arqueológicos') || idMat.includes('arq-5')) {
                  opcionesCatedrasCFO = ['Cátedra Sacchi - Borrazo'];
                } else if (nombreMat.includes('geología para arqueólogos') || idMat.includes('arq-6')) {
                  opcionesCatedrasCFO = ['Cátedra Favier Dubois'];
                } else if (nombreMat.includes('teorías arqueológicas contemporáneas') || idMat.includes('arq-7')) {
                  opcionesCatedrasCFO = ['Cátedra Goñi'];
                } else if (nombreMat.includes('modelos y métodos de análisis en arqueología') || idMat.includes('arq-8')) {
                  opcionesCatedrasCFO = ['Cátedra Franco - Manzi'];
                } else if (nombreMat.includes('metodología y técnicas de investigación arqueológica') || idMat.includes('arq-9')) {
                  opcionesCatedrasCFO = ['Cátedra Carballido'];
                } else if (nombreMat.includes('métodos cuantitativos en arqueología') || idMat.includes('arq-10')) {
                  opcionesCatedrasCFO = ['Cátedra Cassiodoro'];
                }

                const opcionesCfoFinales = opcionesCatedraBD.length > 0 ? opcionesCatedraBD : opcionesCatedrasCFO;

                if (opcionesCfoFinales.length > 0 && !esSlotPstCFO(mat.name || '')) {
                  const esSemInvSocioculturalAnualModal =
                    normalizarTextoBusqueda(mat.name || '').includes('seminario de investigacion en antropologia sociocultural') &&
                    normalizarTextoBusqueda(mat.name || '').includes('anual');

                  return (
                    <div className="space-y-2 bg-sky-50 p-4 rounded-xl border border-sky-200">
                      <label className="text-xs font-bold uppercase text-sky-900 block">Seleccione la Cátedra del {etiquetaBloqueEspecifico}:</label>
                      <select
                        value={
                          esSemInvSocioculturalAnualModal
                            ? (normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || st.customName || '') || '')
                            : (normalizarEtiquetaCatedra(st.customName || '') || (st.customName || ''))
                        }
                        onChange={(e) => {
                          const etiquetaCat = normalizarEtiquetaCatedra(e.target.value);
                          if (esSemInvSocioculturalAnualModal) {
                            handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', etiquetaCat);
                            if (st.customName) {
                              handleUpdateMateria(mat.id, 'customName', '');
                            }
                            if (selectedPlan === '2023') {
                              const codSem = etiquetaCat
                                ? (mat.codigo || buscarCodigoPorNombreYCatedra(mat.name || '', etiquetaCat) || '17033')
                                : '';
                              handleUpdateMateria(mat.id, 'codigoOptativa', codSem);
                            }
                          } else {
                            handleUpdateMateria(mat.id, 'customName', etiquetaCat);
                          }
                        }}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar cátedra --</option>
                        {opcionesCfoFinales.map((cat, idx) => {
                          const etiqueta = normalizarEtiquetaCatedra(cat) || cat;
                          return <option key={idx} value={etiqueta}>{etiqueta}</option>;
                        })}
                      </select>
                    </div>
                  );
                }
                return null;
              })())}

              {esElectivaLibreUBA && (
                <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                  <label className="text-xs font-bold uppercase text-sky-900 block">Materia Electiva Libre (UBA):</label>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Facultad de la UBA:</span>
                    <select
                      value={st.facultadElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'facultadElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                    >
                      <option value="">-- Seleccionar facultad --</option>
                      {FACULTADES_UBA.map((fac) => (
                        <option key={fac} value={fac}>{fac}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Carrera:</span>
                    <input
                      type="text"
                      placeholder="Escribí la carrera..."
                      value={st.carreraElectiva || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'carreraElectiva', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Nombre de la materia:</span>
                    <input
                      type="text"
                      placeholder="Escribí el nombre de la materia..."
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-900 block mb-1">Código de la materia:</span>
                    <input
                      type="text"
                      placeholder="Escribí el código de la materia..."
                      value={st.codigoOptativa || ''}
                      onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                      className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                </div>
              )}

              {esElectivaAreaTematica && (() => {
                const materiaElegidaActual = st.materiaAreaTematicaCFO || st.customName || '';
                const matchCatalogoActual = materiaElegidaActual
                  ? getMateriasCatalogoParaBloque('cfo').find(
                      (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(materiaElegidaActual)
                    )
                  : null;
                const catedrasDesdeCatalogo = matchCatalogoActual?.catedras?.length > 0
                  ? matchCatalogoActual.catedras.map(normalizarEtiquetaCatedra).filter(Boolean)
                  : [];
                const codigoSugerido =
                  matchCatalogoActual?.codigo ||
                  (selectedPlan === '2023' && materiaElegidaActual
                    ? buscarCodigoPorNombreYCatedra(materiaElegidaActual, st.catedraAreaTematicaCFO || '')
                    : '');
                const horasSugeridas =
                  matchCatalogoActual?.horasCatalogo ?? horasMateriaDetalle;

                return (
                  <div className="space-y-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">1. Área Temática:</label>
                      <select
                        value={areaSeleccionada}
                        onChange={(e) => {
                          handleUpdateMateria(mat.id, 'areaTematicaElectiva', e.target.value);
                          handleUpdateMateria(mat.id, 'materiaAreaTematicaCFO', '');
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', '');
                          handleUpdateMateria(mat.id, 'customName', '');
                          handleUpdateMateria(mat.id, 'codigoOptativa', '');
                        }}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                      >
                        <option value="">-- Seleccionar área temática --</option>
                        {Object.keys(AREAS_TEMATICAS_SOCIOCULTURAL).map((area) => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-sky-900 block mb-1">2. Materia del Área Temática:</label>
                      <select
                        value={materiaElegidaActual}
                        onChange={(e) => {
                          const matSel = e.target.value;
                          const matchCat = matSel
                            ? getMateriasCatalogoParaBloque('cfo').find(
                                (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(matSel)
                              )
                            : null;
                          const codAuto =
                            matchCat?.codigo ||
                            (selectedPlan === '2023' && matSel ? buscarCodigoPorNombreYCatedra(matSel, '') : '');
                          const catAuto =
                            matchCat?.catedras?.length === 1
                              ? matchCat.catedras[0]
                              : (matchCat?.catedra || '');
                          const hsAuto = matchCat?.horasCatalogo ?? horasMateriaDetalle;

                          handleUpdateMateria(mat.id, 'materiaAreaTematicaCFO', matSel);
                          handleUpdateMateria(mat.id, 'customName', matSel);
                          handleUpdateMateria(mat.id, 'codigoOptativa', codAuto);
                          handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', catAuto);
                          handleUpdateMateria(mat.id, 'horasOptativa', String(hsAuto));
                        }}
                        disabled={!areaSeleccionada}
                        className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        <option value="">
                          {areaSeleccionada ? '-- Seleccionar materia --' : '-- Primero elegí un área temática --'}
                        </option>
                        {materiasAreaSeleccionada.map((opcionMat) => (
                          <option key={opcionMat} value={opcionMat}>{opcionMat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-sky-900 block mb-1">Código:</label>
                        <input
                          type="text"
                          placeholder={codigoSugerido || 'Ej: 17020'}
                          value={st.codigoOptativa || codigoSugerido}
                          onChange={(e) => handleUpdateMateria(mat.id, 'codigoOptativa', e.target.value)}
                          className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-sky-900 block mb-1">Cátedra:</label>
                        {catedrasDesdeCatalogo.length > 0 ? (
                          <select
                            value={normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || '')}
                            onChange={(e) => handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', normalizarEtiquetaCatedra(e.target.value))}
                            className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                          >
                            <option value="">-- Cátedra --</option>
                            {catedrasDesdeCatalogo.map((catItem) => (
                              <option key={catItem} value={catItem}>{catItem}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder="Ej: Cátedra Rodríguez"
                            value={st.catedraAreaTematicaCFO || ''}
                            onChange={(e) => handleUpdateMateria(mat.id, 'catedraAreaTematicaCFO', normalizarEtiquetaCatedra(e.target.value))}
                            className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                          />
                        )}
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-sky-900 block mb-1">Carga horaria (hs):</label>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          placeholder={String(horasSugeridas)}
                          value={st.horasOptativa !== undefined && st.horasOptativa !== '' ? st.horasOptativa : horasSugeridas}
                          onChange={(e) => handleUpdateMateria(mat.id, 'horasOptativa', e.target.value)}
                          className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {esSeminarioCuatrimestral64 && (
                <div className="space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <label className="text-xs font-bold uppercase text-slate-700 block">Modalidad de cursada:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: '100% virtual', emoji: '💻' },
                      { label: '100% presencial', emoji: '🏛️' },
                      { label: 'Híbrido', emoji: '🔄' }
                    ].map((op) => {
                      const seleccionada = modalidadActual === op.label;
                      return (
                        <button
                          key={op.label}
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'modalidadCursada', op.label)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                            seleccionada
                              ? 'bg-sky-700 text-white border-sky-800 shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          <span>{op.emoji}</span>
                          <span>{op.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!esSeminarioCuatrimestral64 && !(mat.isTesis || mat.id.toLowerCase().includes('tesis') || mat.name.toLowerCase().includes('tesis')) && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-700 block">Régimen de aprobación:</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => handleUpdateMateria(mat.id, 'regimen', 'promocion')} className={`py-2 rounded-xl text-xs font-bold border ${esPromocional ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-300'}`}>✨ Promoción directa</button>
                    <button type="button" onClick={() => handleUpdateMateria(mat.id, 'regimen', 'final')} className={`py-2 rounded-xl text-xs font-bold border ${!esPromocional ? 'bg-amber-500 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'}`}>📝 Examen final obligatorio</button>
                  </div>
                </div>
              )}

              {(() => {
                const esTesisMat = mat.isTesis || mat.id.toLowerCase().includes('tesis') || mat.name.toLowerCase().includes('tesis');
                if (esTesisMat) {
                  const etapaTesisTab = st.tesisEtapaTab || 'etapa1';
                  const fechaInscripcion = st.tesisFechaInscripcion || '';
                  const tieneProrroga = Boolean(st.tesisProrroga);
                  const mesesLimite = tieneProrroga ? 24 : 18;

                  const calcularEstadoPlazos = () => {
                    if (!fechaInscripcion) return null;
                    const inicio = new Date(`${fechaInscripcion}T00:00:00`);
                    if (Number.isNaN(inicio.getTime())) return null;
                    const hoy = new Date();
                    const diffDias = Math.floor((hoy - inicio) / (1000 * 60 * 60 * 24));
                    const mesesTranscurridos = Math.max(0, Number((diffDias / 30.4375).toFixed(1)));
                    const fechaMin6m = new Date(inicio);
                    fechaMin6m.setMonth(fechaMin6m.getMonth() + 6);
                    const fechaMax18m = new Date(inicio);
                    fechaMax18m.setMonth(fechaMax18m.getMonth() + 18);
                    const fechaMaxProrroga = new Date(inicio);
                    fechaMaxProrroga.setMonth(fechaMaxProrroga.getMonth() + 24);
                    const fechaLimiteActiva = tieneProrroga ? fechaMaxProrroga : fechaMax18m;
                    const diasRestantes = Math.ceil((fechaLimiteActiva - hoy) / (1000 * 60 * 60 * 24));
                    const pctProgreso = Math.min(100, Math.max(0, (mesesTranscurridos / mesesLimite) * 100));

                    let badge = 'Ventana de entrega habilitada (Mes 6 a 18)';
                    let colorClass = 'bg-emerald-100 text-emerald-900 border-emerald-300';

                    if (diffDias < 0) {
                      badge = 'Inscripción programada a futuro';
                      colorClass = 'bg-slate-100 text-slate-700 border-slate-300';
                    } else if (mesesTranscurridos < 6) {
                      badge = `Período mínimo de elaboración (${(6 - mesesTranscurridos).toFixed(1)} meses para habilitar entrega)`;
                      colorClass = 'bg-sky-100 text-sky-900 border-sky-300';
                    } else if (diasRestantes < 0) {
                      badge = tieneProrroga ? 'Plazo con prórroga vencido' : 'Plazo de 18 meses vencido · Requiere prórroga TAD-UBA';
                      colorClass = 'bg-rose-100 text-rose-900 border-rose-300';
                    } else if (diasRestantes <= 60) {
                      badge = `¡Atención! Quedan ${diasRestantes} días para el vencimiento`;
                      colorClass = 'bg-amber-100 text-amber-950 border-amber-300';
                    }

                    const fmt = (d) => d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                    return {
                      mesesTranscurridos,
                      diasRestantes,
                      pctProgreso,
                      badge,
                      colorClass,
                      fechaMin6mStr: fmt(fechaMin6m),
                      fechaLimiteStr: fmt(fechaLimiteActiva)
                    };
                  };

                  const timeline = calcularEstadoPlazos();
                  const paginasActuales = Number(st.tesisPaginas || 0);
                  const pctPaginas = Math.min(100, Math.round((paginasActuales / 50) * 100));

                  const fechaEntregaFinal = st.tesisFechaEntregaFinal || '';
                  let fechaMinDefensaStr = '';
                  if (fechaEntregaFinal) {
                    const dEnt = new Date(`${fechaEntregaFinal}T00:00:00`);
                    if (!Number.isNaN(dEnt.getTime())) {
                      dEnt.setDate(dEnt.getDate() + 30);
                      fechaMinDefensaStr = dEnt.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                    }
                  }

                  return (
                    <div className="space-y-4">
                      <div className="bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 rounded-xl border border-indigo-200 space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-black uppercase text-indigo-950 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-indigo-600" /> Línea de Tiempo y Plazos Reglamentarios
                          </span>
                          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                            TAD-UBA · 160 hs
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-indigo-900 block mb-1">
                              Fecha de aprobación de inscripción (Mes 0)
                            </label>
                            <input
                              type="date"
                              value={fechaInscripcion}
                              onChange={(e) => handleUpdateMateria(mat.id, 'tesisFechaInscripcion', e.target.value)}
                              className="w-full bg-white border border-indigo-300 rounded-lg p-1.5 text-xs font-semibold text-slate-800"
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="w-full flex items-center gap-2 bg-white border border-indigo-200 rounded-lg px-2.5 py-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={tieneProrroga}
                                onChange={(e) => handleUpdateMateria(mat.id, 'tesisProrroga', e.target.checked)}
                                className="rounded text-indigo-600 focus:ring-indigo-500"
                              />
                              <span className="text-[11px] font-bold text-slate-700 leading-tight">
                                Prórroga formal TAD-UBA (+6 meses)
                              </span>
                            </label>
                          </div>
                        </div>

                        {timeline ? (
                          <div className="space-y-2 pt-1">
                            <div className={`text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${timeline.colorClass}`}>
                              {timeline.badge}
                            </div>

                            <div className="space-y-1">
                              <div className="relative h-4 bg-slate-200 rounded-full overflow-hidden flex border border-slate-300">
                                <div
                                  style={{ width: `${(6 / mesesLimite) * 100}%` }}
                                  className="h-full bg-sky-200/90 border-r-2 border-dashed border-sky-600"
                                  title="Mes 0 a 6: Período mínimo de elaboración"
                                />
                                <div
                                  style={{ width: `${(12 / mesesLimite) * 100}%` }}
                                  className="h-full bg-emerald-200/90"
                                  title="Mes 6 a 18: Ventana habilitada para entrega"
                                />
                                {tieneProrroga && (
                                  <div
                                    style={{ width: `${(6 / mesesLimite) * 100}%` }}
                                    className="h-full bg-amber-200/90 border-l-2 border-dashed border-amber-600"
                                    title="Mes 18 a 24: Extensión por prórroga"
                                  />
                                )}
                                <div
                                  style={{ left: `calc(${timeline.pctProgreso}% - 3px)` }}
                                  className="absolute top-0 bottom-0 w-1.5 bg-indigo-950 shadow"
                                  title={`Hoy: ${timeline.mesesTranscurridos} meses`}
                                />
                              </div>

                              <div className="flex justify-between text-[9px] font-bold text-slate-600">
                                <span>Mes 0</span>
                                <span className="text-sky-800">Mín. 6m ({timeline.fechaMin6mStr})</span>
                                <span className="text-emerald-800">
                                  Límite {mesesLimite}m ({timeline.fechaLimiteStr})
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 text-center pt-1">
                              <div className="bg-white rounded-lg p-1.5 border border-slate-200">
                                <span className="text-[9px] text-slate-500 block">Transcurrido</span>
                                <span className="text-xs font-black text-indigo-950">{timeline.mesesTranscurridos} meses</span>
                              </div>
                              <div className="bg-white rounded-lg p-1.5 border border-slate-200">
                                <span className="text-[9px] text-slate-500 block">Habilita entrega</span>
                                <span className="text-[11px] font-bold text-sky-800">{timeline.fechaMin6mStr}</span>
                              </div>
                              <div className="bg-white rounded-lg p-1.5 border border-slate-200">
                                <span className="text-[9px] text-slate-500 block">Vencimiento</span>
                                <span className={`text-[11px] font-bold ${timeline.diasRestantes < 0 ? 'text-rose-700' : 'text-emerald-800'}`}>
                                  {timeline.fechaLimiteStr}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-600 bg-white/80 p-2.5 rounded-lg border border-dashed border-indigo-200">
                            Cargá la fecha en que el Departamento aprobó tu inscripción para visualizar automáticamente la ventana mínima de <b>6 meses</b> y el límite máximo de <b>18 meses</b>.
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'tesisEtapaTab', 'etapa1')}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${etapaTesisTab === 'etapa1' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          1. Inscripción
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'tesisEtapaTab', 'etapa2')}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${etapaTesisTab === 'etapa2' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          2. Desarrollo
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateMateria(mat.id, 'tesisEtapaTab', 'etapa3')}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${etapaTesisTab === 'etapa3' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        >
                          3. Defensa
                        </button>
                      </div>

                      {etapaTesisTab === 'etapa1' && (
                        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold uppercase text-indigo-950 block">
                            1. Inscripción del Proyecto y Dirección
                          </span>
                          <div>
                            <label className="text-[10px] font-bold text-slate-600 block mb-1">Título / Tema propuesto de Tesis</label>
                            <input
                              type="text"
                              placeholder="Ej: Etnografía de las prácticas..."
                              value={st.tesisTitulo || ''}
                              onChange={(e) => handleUpdateMateria(mat.id, 'tesisTitulo', e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block mb-1">Director/a *</label>
                              <input
                                type="text"
                                placeholder="Nombre y categoría (Prof./CONICET/JTP)"
                                value={st.tesisDirector || ''}
                                onChange={(e) => handleUpdateMateria(mat.id, 'tesisDirector', e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block mb-1">Codirector/a (Opcional)</label>
                              <input
                                type="text"
                                placeholder="Nombre del codirector/a"
                                value={st.tesisCodirector || ''}
                                onChange={(e) => handleUpdateMateria(mat.id, 'tesisCodirector', e.target.value)}
                                className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-600 block mb-1">N° Expediente TAD-UBA / Ficha de seguimiento</label>
                            <input
                              type="text"
                              placeholder="Ej: EX-2026-01234567- -UBA-DME#FFYL"
                              value={st.tesisExpedienteTAD || ''}
                              onChange={(e) => handleUpdateMateria(mat.id, 'tesisExpedienteTAD', e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-mono"
                            />
                          </div>
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Checklist de requisitos previos</span>
                            {[
                              { key: 'tesisReq20Mat', label: 'CBC + al menos 20 asignaturas aprobadas (sin contar idiomas)' },
                              { key: 'tesisReqCensoCBC', label: 'Censo actualizado y certificado definitivo CBC en DTA' },
                              { key: 'tesisReqNotaTAD', label: 'Nota modelo firmada por director/a + grilla enviada por TAD-UBA' }
                            ].map((item) => (
                              <label key={item.key} className="flex items-start gap-2 text-xs text-slate-700 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(st[item.key])}
                                  onChange={(e) => handleUpdateMateria(mat.id, item.key, e.target.checked)}
                                  className="mt-0.5 rounded text-indigo-600"
                                />
                                <span>{item.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {etapaTesisTab === 'etapa2' && (
                        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold uppercase text-indigo-950 block">
                            2. Avance de Redacción y Pautas FFyL
                          </span>
                          <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-[11px] font-bold text-slate-700">Páginas redactadas (mínimo 50 págs.)</label>
                              <span className="text-xs font-black text-indigo-700">{paginasActuales} / 50 págs. ({pctPaginas}%)</span>
                            </div>
                            <input
                              type="number"
                              min="0"
                              max="500"
                              placeholder="Cantidad de páginas actuales"
                              value={st.tesisPaginas || ''}
                              onChange={(e) => handleUpdateMateria(mat.id, 'tesisPaginas', e.target.value)}
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-xs font-bold"
                            />
                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${pctPaginas}%` }}
                                className={`h-full transition-all ${paginasActuales >= 50 ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Pautas editoriales estándar FFyL</span>
                            {[
                              { key: 'tesisFormatoTipografia', label: 'Times New Roman 12, interlineado 1,5 y márgenes de 3 cm' },
                              { key: 'tesisFormatoEstructura', label: 'Carátula, resumen, índice, introducción, desarrollo, conclusiones y bibliografía' }
                            ].map((item) => (
                              <label key={item.key} className="flex items-start gap-2 text-xs text-slate-700 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(st[item.key])}
                                  onChange={(e) => handleUpdateMateria(mat.id, item.key, e.target.checked)}
                                  className="mt-0.5 rounded text-indigo-600"
                                />
                                <span>{item.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {etapaTesisTab === 'etapa3' && (
                        <div className="space-y-3 bg-indigo-50/70 p-4 rounded-xl border border-indigo-200">
                          <span className="text-[11px] font-bold uppercase text-indigo-950 block">
                            3. Entrega Final, Jurado y Defensa Oral
                          </span>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold uppercase text-indigo-900 block">Documentación TAD-UBA (100% plan aprobado)</span>
                            {[
                              { key: 'tesisFinalPlanCompleto', label: 'Totalidad de materias, seminarios e idiomas aprobados' },
                              { key: 'tesisFinal3Archivos', label: '3 archivos subidos: Nota avalada (con 3 temas orales), DDJJ y PDF final' }
                            ].map((item) => (
                              <label key={item.key} className="flex items-start gap-2 text-xs text-slate-700 bg-white p-2 rounded-lg border border-indigo-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(st[item.key])}
                                  onChange={(e) => handleUpdateMateria(mat.id, item.key, e.target.checked)}
                                  className="mt-0.5 rounded text-indigo-600"
                                />
                                <span>{item.label}</span>
                              </label>
                            ))}
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-indigo-900 block mb-1">Tribunal evaluador (3 profesores designados)</label>
                            <input
                              type="text"
                              placeholder="Ej: Prof. A, Prof. B, Prof. C"
                              value={st.tesisJurado || ''}
                              onChange={(e) => handleUpdateMateria(mat.id, 'tesisJurado', e.target.value)}
                              className="w-full bg-white border border-indigo-300 rounded-lg p-1.5 text-xs"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-bold text-indigo-900 block mb-1">Fecha entrega ejemplar PDF</label>
                              <input
                                type="date"
                                value={fechaEntregaFinal}
                                onChange={(e) => handleUpdateMateria(mat.id, 'tesisFechaEntregaFinal', e.target.value)}
                                className="w-full bg-white border border-indigo-300 rounded-lg p-1.5 text-xs font-semibold"
                              />
                              {fechaMinDefensaStr && (
                                <span className="text-[10px] font-bold text-indigo-700 block mt-1">
                                  Defensa habilitada desde: {fechaMinDefensaStr} (+30 días)
                                </span>
                              )}
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-indigo-900 block mb-1">Fecha / Año Defensa Oral</label>
                              <input
                                type="text"
                                placeholder="Ej: 15/11/2026 o 2026"
                                value={st.anioCursada || ''}
                                onChange={(e) => handleUpdateMateria(mat.id, 'anioCursada', e.target.value)}
                                className="w-full bg-white border border-indigo-300 rounded-lg p-1.5 text-xs font-semibold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <div>
                              <label className="text-[10px] font-bold text-indigo-900 block mb-1">Nota Defensa Final (0 a 10)</label>
                              <input
                                type="number"
                                min="0"
                                max="10"
                                placeholder="Nota"
                                value={st.trabajoFinal || ''}
                                onChange={(e) => handleUpdateMateria(mat.id, 'trabajoFinal', e.target.value)}
                                className="w-full bg-white border border-indigo-300 rounded-lg p-2 text-xs font-bold text-indigo-950"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-indigo-900 block mb-1">Dictamen / Mención</label>
                              <input
                                type="text"
                                placeholder="Ej: Aprobada, Sobresaliente"
                                value={st.trabajoPractico || ''}
                                onChange={(e) => handleUpdateMateria(mat.id, 'trabajoPractico', e.target.value)}
                                className="w-full bg-white border border-indigo-300 rounded-lg p-2 text-xs font-semibold"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                if (esSeminarioCuatrimestral64) {
                  return (
                    <div className="space-y-3 bg-sky-50/70 p-4 rounded-xl border border-sky-200">
                      <span className="text-[11px] font-bold uppercase text-sky-900 block">Evaluación de Seminario:</span>
                      <div className="grid grid-cols-1 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-sky-800 block mb-1">Trabajo práctico / Examen domiciliario</label>
                          <input type="text" placeholder="Ej: Aprobado, Entregado, En revisión" value={st.trabajoPractico || ''} onChange={(e) => handleUpdateMateria(mat.id, 'trabajoPractico', e.target.value)} className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-semibold" />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-sky-800 block mb-1">Trabajo final / Monografía (Nota 0 a 10)</label>
                          <input type="number" min="0" max="10" placeholder="Nota" value={st.trabajoFinal || ''} onChange={(e) => handleUpdateMateria(mat.id, 'trabajoFinal', e.target.value)} className="w-full bg-white border border-sky-300 rounded-lg p-2 text-xs font-bold text-sky-950" />
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-bold uppercase text-slate-600 block">Parciales y Finales:</span>
                    <div className={`grid ${ocultarTercerParcial ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">1er Parcial</label><input type="number" min="0" max="10" placeholder="Nota" value={st.parcial1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial1', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                      <div><label className="text-[10px] font-bold text-slate-500 block mb-1">2do Parcial</label><input type="number" min="0" max="10" placeholder="Nota" value={st.parcial2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial2', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                      {!ocultarTercerParcial && (
                        <div><label className="text-[10px] font-bold text-slate-500 block mb-1">3er Parcial</label><input type="number" min="0" max="10" placeholder="Nota" value={st.parcial3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'parcial3', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                      )}
                    </div>

                    {esCBC && promedioExactoCBC !== null && (
                      <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${logroPromocion ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' : reprobadoParcialesCBC ? 'bg-red-100 text-red-950 border border-red-300' : 'bg-sky-100 text-sky-950 border border-sky-300'}`}>
                        <Award className="w-4 h-4 shrink-0" />
                        <div className="space-y-0.5">
                          <div>· Promedio parciales: {promedioExactoCBC.toFixed(2)}</div>
                          <div>· Nota redondeada CBC (UBA XXI): <strong>{notaFinalCBC}</strong></div>
                          <div>
                            {logroPromocion && '· ¡Promocionaste crack! 🎉🥳✨ (Nota ≥ 7)'}
                            {vaAFinalIndirectoCBC && '· Va a Final obligatorio (Nota 4 a 6).'}
                            {reprobadoParcialesCBC && '· Reprobada en parciales (Nota < 4).'}
                          </div>
                        </div>
                      </div>
                    )}

                    {esCFG && promedioExactoCFG !== null && (
                      <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${logroPromocion ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' : reprobadoParcialesCFG ? 'bg-red-100 text-red-950 border border-red-300' : 'bg-sky-100 text-sky-950 border border-sky-300'}`}>
                        <Award className="w-4 h-4 shrink-0" />
                        <div className="space-y-0.5">
                          <div>· Promedio parciales: {promedioExactoCFG.toFixed(2)}</div>
                          <div>· Nota redondeada: <strong>{notaParcialesCFG}</strong></div>
                          <div>
                            {logroPromocion && '· ¡Promocionaste crack  🎉🥳✨ (3 parciales, ≥ 7)!'}
                            {vaAFinalCFG && '· Vas a examen final 💪'}
                            {reprobadoParcialesCFG && '· Promedio de parciales < 4.'}
                          </div>
                        </div>
                      </div>
                    )}

                    {esIdioma && [p1, p2, p3].some(n => !isNaN(n) && n >= 0) && (() => {
                      const validasIdModal = [p1, p2, p3].filter(n => !isNaN(n) && n >= 0);
                      const promExactoId = validasIdModal.reduce((a, b) => a + b, 0) / validasIdModal.length;
                      const notaRedondeadaId = redondearFFyL(promExactoId);
                      return (
                        <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${notaRedondeadaId >= 4 ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' : 'bg-red-100 text-red-950 border border-red-300'}`}>
                          <Award className="w-4 h-4 shrink-0" />
                          <span>
                            Promedio parciales ({validasIdModal.length}/3): {promExactoId.toFixed(2)} · Nota final redondeada: <strong>{notaRedondeadaId}</strong>.
                          </span>
                        </div>
                      );
                    })()}

                    {!esCBC && !esCFG && !esIdioma && logroPromocion && (
                      <div className="p-3 rounded-xl text-xs font-bold flex items-center gap-2 bg-emerald-100 text-emerald-950 border border-emerald-300">
                        <Award className="w-4 h-4 shrink-0" />
                        <div className="space-y-0.5">
                          <div>· Promedio parciales: {promedioParcialesCalc.toFixed(1)}</div>
                          <div>· Nota redondeada: <strong>{Math.round(promedioParcialesCalc)}</strong></div>
                          <div>· ¡Promocionaste crack  🎉🥳✨!</div>
                        </div>
                      </div>
                    )}

                    {(!logroPromocion || esCFG) && (
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-[11px] font-bold uppercase text-amber-800 block">Instancias de Final:</span>
                        <div className="grid grid-cols-3 gap-2">
                          <div><label className="text-[10px] font-bold text-slate-500 block mb-1">1er Final</label><input type="number" min="0" max="10" placeholder="Nota" value={st.final1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final1', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                          <div><label className="text-[10px] font-bold text-slate-500 block mb-1">2do Final</label><input type="number" min="0" max="10" placeholder="Nota" value={st.final2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final2', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                          <div><label className="text-[10px] font-bold text-slate-500 block mb-1">3er Final</label><input type="number" min="0" max="10" placeholder="Nota" value={st.final3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'final3', e.target.value)} className="w-full bg-white border border-amber-300 rounded-lg p-1.5 text-xs text-center font-bold" /></div>
                        </div>
                        {(() => {
                          const notasFinales = [f1, f2, f3].filter((n) => !isNaN(n) && n >= 0);
                          if (notasFinales.length === 0) return null;
                          const notaAprobadaFinal = [f1, f2, f3].find((n) => !isNaN(n) && n >= 4);
                          const ultimaNota = notasFinales[notasFinales.length - 1];
                          const aprobadoFinal = notaAprobadaFinal !== undefined;
                          const promFinales = (notasFinales.reduce((a, b) => a + b, 0) / notasFinales.length).toFixed(2);
                          const parcialesCargados = [p1, p2, p3].filter((n) => !isNaN(n) && n >= 0);
                          const promParcialesNum = parcialesCargados.length > 0
                            ? parcialesCargados.reduce((a, b) => a + b, 0) / parcialesCargados.length
                            : null;
                          const promedioFinalCombinado = (!esPromocional && aprobadoFinal && promParcialesNum !== null)
                            ? ((promParcialesNum + notaAprobadaFinal) / 2).toFixed(2)
                            : null;
                          return (
                            <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${aprobadoFinal ? 'bg-emerald-100 text-emerald-950 border-emerald-300' : 'bg-red-100 text-red-950 border-red-300'}`}>
                              <Award className="w-4 h-4 shrink-0" />
                              <div className="space-y-0.5">
                                {aprobadoFinal ? (
                                  <>
                                    <div>· Final aprobado con: <strong>{notaAprobadaFinal}</strong></div>
                                    <div>· Promedio finales: {promFinales}</div>
                                    {promedioFinalCombinado !== null && (
                                      <div>· Promedio final: <strong>{promedioFinalCombinado}</strong></div>
                                    )}
                                    <div>· ¡Aprobaste la materia capx, crack, genix, ídolx, artista, master, campeónx, máquina! 🎉🥳✨</div>
                                  </>
                                ) : (
                                  <>
                                    <div>· Última nota de final: <strong>{ultimaNota}</strong></div>
                                    <div>· Aplazo / No aprobado (Nota &lt; 4)</div>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {esCBC && (
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase text-red-700 block">Aplazos del CBC (opcional):</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateMateria(mat.id, 'aplazosCBC', [...aplazosCBCList, ''])}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Agregar aplazo
                          </button>
                        </div>
                        {aplazosCBCList.length > 0 && (
                          <div className="space-y-1.5">
                            {aplazosCBCList.map((apNota, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-600 w-20">Aplazo #{idx + 1}:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="3.99"
                                  step="0.01"
                                  placeholder="Ej: 2"
                                  value={apNota}
                                  onChange={(e) => {
                                    const next = [...aplazosCBCList];
                                    next[idx] = e.target.value;
                                    handleUpdateMateria(mat.id, 'aplazosCBC', next);
                                  }}
                                  className="w-24 bg-white border border-red-300 rounded-lg p-1.5 text-xs text-center font-bold text-red-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = aplazosCBCList.filter((_, i) => i !== idx);
                                    handleUpdateMateria(mat.id, 'aplazosCBC', next);
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                  title="Quitar aplazo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {esCFG && (
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase text-red-700 block">Aplazos del CFG (opcional):</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateMateria(mat.id, 'aplazosCFG', [...aplazosCFGList, ''])}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Agregar aplazo
                          </button>
                        </div>
                        {aplazosCFGList.length > 0 && (
                          <div className="space-y-1.5">
                            {aplazosCFGList.map((apNota, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-600 w-20">Aplazo #{idx + 1}:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="3.99"
                                  step="0.01"
                                  placeholder="Ej: 2"
                                  value={apNota}
                                  onChange={(e) => {
                                    const next = [...aplazosCFGList];
                                    next[idx] = e.target.value;
                                    handleUpdateMateria(mat.id, 'aplazosCFG', next);
                                  }}
                                  className="w-24 bg-white border border-red-300 rounded-lg p-1.5 text-xs text-center font-bold text-red-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = aplazosCFGList.filter((_, i) => i !== idx);
                                    handleUpdateMateria(mat.id, 'aplazosCFG', next);
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                  title="Quitar aplazo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {(esCFO || esIdioma) && !esTesisMat && (
                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase text-red-700 block">Aplazos de {esIdioma ? 'Idiomas' : etiquetaBloqueEspecifico} (opcional):</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateMateria(mat.id, 'aplazosCFO', [...aplazosCFOList, ''])}
                            className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Agregar aplazo
                          </button>
                        </div>
                        {aplazosCFOList.length > 0 && (
                          <div className="space-y-1.5">
                            {aplazosCFOList.map((apNota, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-slate-600 w-20">Aplazo #{idx + 1}:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="3.99"
                                  step="0.01"
                                  placeholder="Ej: 2"
                                  value={apNota}
                                  onChange={(e) => {
                                    const next = [...aplazosCFOList];
                                    next[idx] = e.target.value;
                                    handleUpdateMateria(mat.id, 'aplazosCFO', next);
                                  }}
                                  className="w-24 bg-white border border-red-300 rounded-lg p-1.5 text-xs text-center font-bold text-red-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = aplazosCFOList.filter((_, i) => i !== idx);
                                    handleUpdateMateria(mat.id, 'aplazosCFO', next);
                                  }}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                  title="Quitar aplazo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {!esSeminarioCuatrimestral64 && !(mat.isTesis || mat.id.toLowerCase().includes('tesis') || mat.name.toLowerCase().includes('tesis')) && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold uppercase text-slate-600 flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-sky-600" /> Cursada</span>
                  <div className={`grid ${esIdioma ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                    {!esIdioma && (
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 block mb-1">Comisión</span>
                        <input type="text" placeholder="Ej: Com. 2" value={st.comision || ''} onChange={(e) => handleUpdateMateria(mat.id, 'comision', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-semibold" />
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">Año</span>
                      <select value={st.anioCursada || ''} onChange={(e) => handleUpdateMateria(mat.id, 'anioCursada', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-semibold">
                        <option value="">-- Elegir año --</option>
                        {ANIOS_OPCIONES.map((yr) => (
                          <option key={yr} value={yr}>{yr}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">{esIdioma ? 'Período' : 'Cuatrimestre'}</span>
                      <select value={st.cuatrimestreCursada || ''} onChange={(e) => handleUpdateMateria(mat.id, 'cuatrimestreCursada', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-semibold">
                        <option value="">-- Elegir --</option>
                        <option value="1° Cuatrimestre">1° Cuatrimestre</option>
                        <option value="2° Cuatrimestre">2° Cuatrimestre</option>
                        <option value="Anual">Anual</option>
                        <option value="Verano">Verano</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {!(mat.isTesis || mat.id.toLowerCase().includes('tesis') || mat.name.toLowerCase().includes('tesis')) && (
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-[11px] font-bold uppercase text-slate-600 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-sky-600" /> {esIdioma ? 'Profesor y Correo' : 'Docentes y Contactos'}</span>
                <div className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">{esIdioma ? 'Profesor' : 'Docente / Cátedra 1'}</span>
                      <input type="text" placeholder={esIdioma ? 'Nombre del profesor' : 'Nombre del docente'} value={st.docente1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'docente1', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">{esIdioma ? 'Correo' : 'Correo Docente 1'}</span>
                      <input type="email" placeholder="correo@filo.uba.ar" value={st.emailDocente1 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'emailDocente1', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                    </div>
                  </div>
                  {!esIdioma && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block mb-1">Docente / Cátedra 2</span>
                          <input type="text" placeholder="Nombre del docente" value={st.docente2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'docente2', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block mb-1">Correo Docente 2</span>
                          <input type="email" placeholder="correo2@filo.uba.ar" value={st.emailDocente2 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'emailDocente2', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block mb-1">Docente / Cátedra 3</span>
                          <input type="text" placeholder="Nombre del docente" value={st.docente3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'docente3', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 block mb-1">Correo Docente 3</span>
                          <input type="email" placeholder="correo3@filo.uba.ar" value={st.emailDocente3 || ''} onChange={(e) => handleUpdateMateria(mat.id, 'emailDocente3', e.target.value)} className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs" />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
              )}

              <button onClick={() => setActiveDetailMateria(null)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl transition">Guardar y Cerrar</button>
            </div>
          </div>
        );
      })()}

      {showSeminarioModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2"><Bookmark className="w-4 h-4 text-sky-600" /> Catálogo de Seminarios</h3>
              <button onClick={() => { limpiarFormularioSeminario(); setShowSeminarioModal(false); }} className="text-slate-400 font-bold text-xl">×</button>
            </div>

            <form onSubmit={handleAgregarSeminarioManualACatalogo} className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase text-sky-900">
                  {editandoSemId ? 'Editando seminario' : 'Agregar seminario'}
                </p>
                {editandoSemId && (
                  <button
                    type="button"
                    onClick={limpiarFormularioSeminario}
                    className="text-[11px] font-bold text-slate-600 hover:text-slate-900 underline"
                  >
                    Cancelar edición
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Nombre del seminario *"
                  value={nuevoSemNombre}
                  onChange={(e) => setNuevoSemNombre(e.target.value)}
                  className="sm:col-span-2 bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs font-semibold"
                />
                <input
                  type="text"
                  placeholder="Código (opcional)"
                  value={nuevoSemCodigo}
                  onChange={(e) => setNuevoSemCodigo(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                />
                <select
                  required
                  value={nuevoSemTipo}
                  onChange={(e) => setNuevoSemTipo(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="sociocultural">Sociocultural</option>
                  <option value="arqueologia">Arqueología</option>
                  <option value="ambas">Ambas</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  required
                  value={nuevoSemAnio}
                  onChange={(e) => setNuevoSemAnio(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                >
                  {ANIOS_OPCIONES.map((yr) => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
                <select
                  required
                  value={nuevoSemCuatrimestre}
                  onChange={(e) => setNuevoSemCuatrimestre(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="1° Cuatrimestre">1° Cuatrimestre</option>
                  <option value="2° Cuatrimestre">2° Cuatrimestre</option>
                  <option value="Anual">Anual</option>
                  <option value="Verano">Verano</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Docente / Cátedra 1 *"
                  value={nuevoSemDocente1}
                  onChange={(e) => setNuevoSemDocente1(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Docente / Cátedra 2 (opcional)"
                  value={nuevoSemDocente2}
                  onChange={(e) => setNuevoSemDocente2(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Docente / Cátedra 3 (opcional)"
                  value={nuevoSemDocente3}
                  onChange={(e) => setNuevoSemDocente3(e.target.value)}
                  className="bg-white border border-sky-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-sky-950 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={nuevoSemEsPst}
                    onChange={(e) => setNuevoSemEsPst(e.target.checked)}
                    className="w-4 h-4 rounded border-sky-400 text-sky-700 focus:ring-sky-500"
                  />
                  Es un PST (Práctica Socioeducativa Territorializada)
                </label>
                <div className="flex items-center gap-2">
                  {editandoSemId && (
                    <button
                      type="button"
                      onClick={limpiarFormularioSeminario}
                      className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-lg transition"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition shrink-0"
                  >
                    {editandoSemId ? <><Check className="w-4 h-4" /> Guardar Cambios</> : <><Plus className="w-4 h-4" /> Agregar seminario</>}
                  </button>
                </div>
              </div>
            </form>

            <div className="space-y-2.5 bg-slate-100 p-3 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-slate-600">Año:</span>
                {['2026', '2025', '2024'].map((yr) => {
                  const activo = !filtroSemAnioInput.trim() && filtroSemAnio === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setFiltroSemAnioInput('');
                        setFiltroSemAnio(activo ? 'todos' : yr);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                        activo
                          ? 'bg-sky-700 text-white border-sky-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {yr}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setFiltroSemAnioInput('');
                    setFiltroSemAnio('todos');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    !filtroSemAnioInput.trim() && filtroSemAnio === 'todos'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Todos
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Otro año..."
                  value={filtroSemAnioInput}
                  onChange={(e) => {
                    setFiltroSemAnioInput(e.target.value);
                    if (e.target.value.trim()) setFiltroSemAnio('todos');
                  }}
                  className="w-28 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-600 mr-1">Cuatrimestre:</span>
                {[
                  { value: 'todos', label: 'Todos' },
                  { value: '1° Cuatrimestre', label: '1er cuatrimestre' },
                  { value: '2° Cuatrimestre', label: '2do cuatrimestre' },
                  { value: 'Anual', label: 'Anual' },
                  { value: 'Verano', label: 'Verano' }
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFiltroSemCuatrimestre(opt.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      filtroSemCuatrimestre === opt.value
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {seminariosFiltrados.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No hay seminarios que coincidan con el filtro actual.
                </div>
              ) : (
                seminariosFiltrados.map((s) => {
                  const codigoSemModal = s.codigo || buscarCodigoPorNombreYCatedra(s.nombre, s.docente) || '';
                  return (
                    <div key={s.id} className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border gap-3 ${editandoSemId === s.id ? 'bg-sky-50 border-sky-400' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${getClaseEtiquetaOrientacion(s.tipo)}`}>
                            {getEtiquetaOrientacion(s.tipo)}
                          </span>
                          {esSeminarioPst(s) && (
                            <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                              PST
                            </span>
                          )}
                          {codigoSemModal && (
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${getBadgeCodigoStyle('seminario')}`}>
                              CÓD. {codigoSemModal}
                            </span>
                          )}
                          {(s.anio || s.cuatrimestre) && (
                            <span className="text-[9px] font-semibold text-slate-500">
                              {[s.anio, s.cuatrimestre].filter(Boolean).join(' · ')}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-slate-800 text-xs mt-1">{s.nombre}</p>
                        <p className="text-[11px] text-slate-500">{s.docente}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button type="button" onClick={() => handleAgregarSeminarioACursada(s)} className="bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition">
                          Agregar a mi cursada
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
