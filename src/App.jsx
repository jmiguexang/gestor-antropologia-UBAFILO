import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PLANS_DATA } from './data/plans';
import { DonutChart } from './components/DonutChart';
import { supabase } from './supabaseClient';
import { 
  BookOpen, Award, AlertCircle, 
  Bookmark, User, LogOut, Trash2, 
  Mail, Users, FileText, CheckSquare, Layers, Loader2,
  Share2, Download, RefreshCw, Sparkles,
  Star, Trophy, Coffee, Copy, Check, Plus, Camera, Heart, Pencil, ShieldCheck,
  Clock, Calendar, CheckCircle2, Circle, AlertTriangle, Info, GraduationCap
} from 'lucide-react';

const MP_ALIAS = 'juan.miguel.ch';

// Utilidades para la Libreta de Tesis de Licenciatura (FFyL - UBA)
const formatDateAR = (dateStr) => {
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

const addMonthsISO = (dateStr, monthsToAdd) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1 + monthsToAdd, d);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const addDaysISO = (dateStr, daysToAdd) => {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d + daysToAdd);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const diffDays = (startStr, endStr) => {
  if (!startStr || !endStr) return 0;
  const [y1, m1, d1] = startStr.split('-').map(Number);
  const [y2, m2, d2] = endStr.split('-').map(Number);
  const t1 = new Date(y1, m1 - 1, d1).setHours(0, 0, 0, 0);
  const t2 = new Date(y2, m2 - 1, d2).setHours(0, 0, 0, 0);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
};

const getTodayISO = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const crearEstadoInicialTesis = (todayISO, orientacionActual = 'Sociocultural') => ({
  inscripcionAprobadaFecha: addMonthsISO(todayISO, -8),
  prorrogaActiva: false,
  prorrogaMeses: 6,
  tesisEntregada: false,
  fechaEntrega: '',
  fechaDefensa: '',
  notaFinal: '',

  tituloPropuesto: 'Memorias territoriales y prácticas comunitarias en el borde urbano',
  orientacion: orientacionActual === 'arqueologia' ? 'Arqueológica' : 'Sociocultural',
  directorNombre: 'Dra. Mariana Salgado',
  directorCategoria: 'Investigadora CONICET / Prof. Adjunta',
  codirectorNombre: '',
  expedienteTAD: 'EX-2026-01482910-UBA-DME#FFYL',
  reqCBCy20Materias: true,
  reqCertificadoCBC: true,
  reqCensoActualizado: true,
  reqNotaInscripcionTAD: true,

  paginasEscritas: 34,
  paginasObjetivo: 60,
  fmtTimes12: true,
  fmtInterlineado15: true,
  fmtMargenes3cm: true,
  fmtEstructuraCompleta: false,

  reqTotalidadPlanAprobado: false,
  tadNota3Temas: false,
  tadDDJJ: false,
  tadPdfFinal: false,
  jurado1: 'Dra. Mariana Salgado (Directora)',
  jurado2: '',
  jurado3: '',
});

function LibretaTesisModal({
  mat,
  st,
  selectedPlan,
  selectedOrientation,
  todayISO,
  onUpdateMateria,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('etapa1');
  const [savedToast, setSavedToast] = useState(false);

  const thesisData = useMemo(() => {
    const base = crearEstadoInicialTesis(todayISO, selectedOrientation);
    const guardado = st?.tesisLibreta && typeof st.tesisLibreta === 'object' ? st.tesisLibreta : {};
    const merged = {
      ...base,
      ...guardado,
      notaFinal: st?.nota !== undefined && st?.nota !== '' ? st.nota : (guardado.notaFinal || ''),
      tesisEntregada:
        guardado.tesisEntregada !== undefined
          ? Boolean(guardado.tesisEntregada)
          : st?.estado === 'aprobada',
    };
    return merged;
  }, [st, todayISO, selectedOrientation]);

  const persistThesisData = (nextThesisData, syncEstadoMateria = true) => {
    onUpdateMateria(mat.id, 'tesisLibreta', nextThesisData);

    if (nextThesisData.notaFinal !== undefined && String(nextThesisData.notaFinal) !== String(st?.nota || '')) {
      onUpdateMateria(mat.id, 'nota', nextThesisData.notaFinal);
    }

    if (syncEstadoMateria) {
      if (nextThesisData.tesisEntregada && nextThesisData.notaFinal && parseFloat(nextThesisData.notaFinal) >= 4) {
        if (st?.estado !== 'aprobada') onUpdateMateria(mat.id, 'estado', 'aprobada');
      } else if (nextThesisData.tesisEntregada && (!st?.estado || st?.estado === 'pendiente')) {
        onUpdateMateria(mat.id, 'estado', 'regularizada');
      }
    }
  };

  const toggleField = (field) => {
    const next = { ...thesisData, [field]: !thesisData[field] };
    persistThesisData(next, false);
  };

  const updateField = (field, value) => {
    const next = { ...thesisData, [field]: value };
    persistThesisData(next, field === 'tesisEntregada' || field === 'notaFinal');
  };

  const applyScenario = (monthsAgo, withProrroga = false, delivered = false) => {
    const newStart = addMonthsISO(todayISO, -monthsAgo);
    const next = {
      ...thesisData,
      inscripcionAprobadaFecha: newStart,
      prorrogaActiva: withProrroga,
      tesisEntregada: delivered,
      fechaEntrega: delivered ? addDaysISO(todayISO, -12) : '',
      fechaDefensa: delivered ? addDaysISO(todayISO, 22) : '',
    };
    persistThesisData(next, false);
  };

  const handleSave = () => {
    persistThesisData(thesisData, true);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const timelineMetrics = useMemo(() => {
    const start = thesisData.inscripcionAprobadaFecha;
    if (!start) {
      return {
        hasDate: false,
        status: 'sin_fecha',
        label: 'Sin fecha de inscripción',
        badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
        progressPercent: 0,
      };
    }

    const minDeliveryDate = addMonthsISO(start, 6);
    const baseMaxMonths = 18;
    const totalMonths = thesisData.prorrogaActiva
      ? baseMaxMonths + Number(thesisData.prorrogaMeses || 6)
      : baseMaxMonths;
    const maxDeadlineDate = addMonthsISO(start, totalMonths);
    const standard18Date = addMonthsISO(start, 18);

    const totalSpanDays = Math.max(1, diffDays(start, maxDeadlineDate));
    const minSpanDays = Math.max(1, diffDays(start, minDeliveryDate));
    const standard18SpanDays = Math.max(1, diffDays(start, standard18Date));

    const referenceDate =
      thesisData.tesisEntregada && thesisData.fechaEntrega
        ? thesisData.fechaEntrega
        : todayISO;

    const elapsedDays = diffDays(start, referenceDate);
    const daysToMinDelivery = diffDays(todayISO, minDeliveryDate);
    const daysToDeadline = diffDays(todayISO, maxDeadlineDate);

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

    if (thesisData.tesisEntregada) {
      const earliestDefense = thesisData.fechaEntrega
        ? addDaysISO(thesisData.fechaEntrega, 30)
        : '';
      status = 'entregada';
      label = 'Tesis presentada por TAD-UBA';
      sublabel = earliestDefense
        ? `Defensa oral habilitada a partir del ${formatDateAR(earliestDefense)} (+30 días).`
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
      sublabel = `Faltan ${daysToMinDelivery} días (${formatDateAR(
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
      sublabel = `Quedan ${daysToDeadline} días antes del ${formatDateAR(maxDeadlineDate)}.`;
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
      earliestDefenseDate: thesisData.fechaEntrega
        ? addDaysISO(thesisData.fechaEntrega, 30)
        : '',
    };
  }, [thesisData, todayISO]);

  const checklistSummary = useMemo(() => {
    const items = [
      thesisData.reqCBCy20Materias,
      thesisData.reqCertificadoCBC,
      thesisData.reqCensoActualizado,
      thesisData.reqNotaInscripcionTAD,
      Boolean(thesisData.directorNombre.trim()),
      thesisData.paginasEscritas >= 50,
      thesisData.fmtTimes12 &&
        thesisData.fmtInterlineado15 &&
        thesisData.fmtMargenes3cm &&
        thesisData.fmtEstructuraCompleta,
      thesisData.reqTotalidadPlanAprobado,
      thesisData.tadNota3Temas && thesisData.tadDDJJ && thesisData.tadPdfFinal,
      thesisData.tesisEntregada,
    ];
    const completed = items.filter(Boolean).length;
    return {
      completed,
      total: items.length,
      pct: Math.round((completed / items.length) * 100),
    };
  }, [thesisData]);

  return (
    <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white border border-stone-200 rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header del Modal */}
        <div className="bg-slate-900 text-white px-5 py-4 sm:px-7 sm:py-5 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15">
              <BookOpen className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  Libreta de Tesis de Licenciatura
                </h2>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-200">
                  Plan {selectedPlan} · 160 hs acreditables
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {mat?.name || 'Tesis de Licenciatura'} · Plazos reglamentarios (6–18 meses) y etapas TAD-UBA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-slate-300">Avance integral:</span>
              <span className="font-bold text-amber-300">
                {checklistSummary.completed}/{checklistSummary.total} hitos ({checklistSummary.pct}%)
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar libreta"
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="overflow-y-auto flex-1">
          {/* TRACKER VISUAL DE DEADLINE Y PLAZOS REGLAMENTARIOS */}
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

              {/* Simulador rápido de escenarios */}
              <div className="flex flex-wrap items-center gap-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
                <span className="text-[11px] font-medium text-slate-500 px-2">
                  Probar escenario:
                </span>
                <button
                  type="button"
                  onClick={() => applyScenario(3, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 3 (Espera)
                </button>
                <button
                  type="button"
                  onClick={() => applyScenario(8, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 8 (En ventana)
                </button>
                <button
                  type="button"
                  onClick={() => applyScenario(17, false, false)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-700 border border-stone-200 transition cursor-pointer"
                >
                  Mes 17 (Alerta)
                </button>
                <button
                  type="button"
                  onClick={() => applyScenario(19, true, false)}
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
                    value={thesisData.inscripcionAprobadaFecha}
                    onChange={(e) =>
                      updateField('inscripcionAprobadaFecha', e.target.value)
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
                    onClick={() => toggleField('prorrogaActiva')}
                    className={`w-10 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                      thesisData.prorrogaActiva ? 'bg-indigo-600' : 'bg-stone-300'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        thesisData.prorrogaActiva ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    {thesisData.prorrogaActiva
                      ? `Activa (+${thesisData.prorrogaMeses} meses extra)`
                      : 'Sin prórroga (plazo estándar 18m)'}
                  </span>
                  {thesisData.prorrogaActiva && (
                    <select
                      value={thesisData.prorrogaMeses}
                      onChange={(e) =>
                        updateField('prorrogaMeses', Number(e.target.value))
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
                      const nextEntregada = !thesisData.tesisEntregada;
                      const next = {
                        ...thesisData,
                        tesisEntregada: nextEntregada,
                        fechaEntrega:
                          nextEntregada && !thesisData.fechaEntrega ? todayISO : thesisData.fechaEntrega,
                      };
                      persistThesisData(next, false);
                    }}
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                      thesisData.tesisEntregada
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-stone-100 text-slate-600 border-stone-200 hover:bg-stone-200'
                    }`}
                  >
                    {thesisData.tesisEntregada ? 'Entregada ✓' : 'Marcar entrega'}
                  </button>
                </div>
                <div className="mt-1.5">
                  {thesisData.tesisEntregada ? (
                    <input
                      type="date"
                      value={thesisData.fechaEntrega}
                      onChange={(e) => updateField('fechaEntrega', e.target.value)}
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
            {timelineMetrics.hasDate ? (
              <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${timelineMetrics.badgeColor}`}
                    >
                      {timelineMetrics.status === 'vencido' ||
                      timelineMetrics.status === 'alerta' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {timelineMetrics.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 sm:text-right">
                    <span className="text-xs text-slate-500">Transcurrido:</span>
                    <span className="text-base font-extrabold text-slate-900">
                      {Math.max(0, timelineMetrics.elapsedDays)} días
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      (~{Math.max(0, timelineMetrics.elapsedMonths)} meses)
                    </span>
                  </div>
                </div>

                <div className="relative pt-7 pb-2">
                  <div
                    className="absolute top-0 -translate-x-1/2 transition-all duration-500 z-20"
                    style={{ left: `${timelineMetrics.currentPct}%` }}
                  >
                    <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm whitespace-nowrap flex items-center gap-1">
                      <span>{thesisData.tesisEntregada ? 'ENTREGA' : 'HOY'}</span>
                    </div>
                    <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-900 mx-auto" />
                  </div>

                  <div className="relative h-5 w-full rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex">
                    <div
                      style={{ width: `${timelineMetrics.minMarkerPct}%` }}
                      className="h-full bg-sky-100/80 border-r-2 border-dashed border-sky-400 flex items-center justify-center"
                      title="Primeros 6 meses: elaboración mínima obligatoria"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-sky-700 hidden sm:inline">
                        Mín. 6m
                      </span>
                    </div>

                    <div
                      style={{
                        width: `${Math.max(
                          0,
                          timelineMetrics.std18MarkerPct - timelineMetrics.minMarkerPct
                        )}%`,
                      }}
                      className="h-full bg-emerald-50/90 flex items-center justify-center"
                      title="Ventana reglamentaria habilitada para presentar la tesis"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 hidden sm:inline">
                        Ventana de entrega habilitada
                      </span>
                    </div>

                    {thesisData.prorrogaActiva && (
                      <div
                        style={{
                          width: `${Math.max(0, 100 - timelineMetrics.std18MarkerPct)}%`,
                        }}
                        className="h-full bg-indigo-50 border-l-2 border-dashed border-indigo-400 flex items-center justify-center"
                      >
                        <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-700 hidden sm:inline">
                          Prórroga
                        </span>
                      </div>
                    )}

                    <div
                      style={{ width: `${timelineMetrics.currentPct}%` }}
                      className={`absolute top-0 left-0 h-full opacity-35 transition-all duration-500 ${timelineMetrics.barColor}`}
                    />
                  </div>

                  <div
                    style={{ left: `${timelineMetrics.currentPct}%` }}
                    className="absolute top-6 bottom-1 w-0.5 bg-slate-900 z-10 transition-all duration-500"
                  />

                  <div className="relative mt-3 grid grid-cols-3 text-xs gap-2">
                    <div className="text-left">
                      <div className="font-bold text-slate-800">Inicio (Mes 0)</div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateAR(timelineMetrics.start)}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="font-bold text-sky-700">
                        Habilitación (Mes 6)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateAR(timelineMetrics.minDeliveryDate)}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-rose-700">
                        Deadline (Mes {timelineMetrics.totalMonths})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDateAR(timelineMetrics.maxDeadlineDate)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <p className="text-slate-700 font-medium flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{timelineMetrics.sublabel}</span>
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
                onClick={() => setActiveTab('etapa1')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'etapa1'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>1. Inscripción y Dirección</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('etapa2')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'etapa2'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>2. Desarrollo y Formato (50+ págs)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('etapa3')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'etapa3'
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
            {activeTab === 'etapa1' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tema / Título propuesto del Proyecto de Tesis
                    </label>
                    <input
                      type="text"
                      value={thesisData.tituloPropuesto}
                      onChange={(e) =>
                        updateField('tituloPropuesto', e.target.value)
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
                      value={thesisData.orientacion}
                      onChange={(e) => updateField('orientacion', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Sociocultural">Sociocultural</option>
                      <option value="Arqueológica">Arqueológica</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Director/a (Obligatorio)
                    </label>
                    <input
                      type="text"
                      value={thesisData.directorNombre}
                      onChange={(e) =>
                        updateField('directorNombre', e.target.value)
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
                      value={thesisData.directorCategoria}
                      onChange={(e) =>
                        updateField('directorCategoria', e.target.value)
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
                      value={thesisData.codirectorNombre}
                      onChange={(e) =>
                        updateField('codirectorNombre', e.target.value)
                      }
                      placeholder="Opcional"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Requisitos académicos e inicio por TAD-UBA
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">N° Expediente:</span>
                      <input
                        type="text"
                        value={thesisData.expedienteTAD}
                        onChange={(e) =>
                          updateField('expedienteTAD', e.target.value)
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
                        onClick={() => toggleField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          thesisData[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {thesisData[item.key] ? (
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

            {activeTab === 'etapa2' && (
              <div className="space-y-5">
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
                        value={thesisData.paginasEscritas}
                        onChange={(e) =>
                          updateField(
                            'paginasEscritas',
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-20 px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-sm font-bold text-center"
                      />
                      <span className="text-xs text-slate-500">
                        / {thesisData.paginasObjetivo} págs meta
                      </span>
                    </div>
                  </div>

                  <div className="relative h-4 bg-white rounded-full border border-stone-200 overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (thesisData.paginasEscritas /
                            Math.max(50, thesisData.paginasObjetivo)) *
                            100
                        )}%`,
                      }}
                      className={`h-full transition-all duration-300 ${
                        thesisData.paginasEscritas >= 50
                          ? 'bg-emerald-500'
                          : 'bg-indigo-500'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                    <span>0 págs</span>
                    <span
                      className={
                        thesisData.paginasEscritas >= 50
                          ? 'text-emerald-700 font-bold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {thesisData.paginasEscritas >= 50
                        ? `✓ Mínimo de 50 páginas alcanzado (${thesisData.paginasEscritas} págs)`
                        : `Faltan ${50 - thesisData.paginasEscritas} páginas para el mínimo reglamentario`}
                    </span>
                  </div>
                </div>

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
                        onClick={() => toggleField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          thesisData[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {thesisData[item.key] ? (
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

            {activeTab === 'etapa3' && (
              <div className="space-y-5">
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
                        onClick={() => toggleField(item.key)}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                          thesisData[item.key]
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-white border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {thesisData[item.key] ? (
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
                        value={thesisData.jurado1}
                        onChange={(e) => updateField('jurado1', e.target.value)}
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
                        value={thesisData.jurado2}
                        onChange={(e) => updateField('jurado2', e.target.value)}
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
                        value={thesisData.jurado3}
                        onChange={(e) => updateField('jurado3', e.target.value)}
                        placeholder="Prof. 3"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Fecha de Defensa Oral{' '}
                        {timelineMetrics.earliestDefenseDate && (
                          <span className="text-indigo-600 font-normal">
                            (desde {formatDateAR(timelineMetrics.earliestDefenseDate)})
                          </span>
                        )}
                      </label>
                      <input
                        type="date"
                        value={thesisData.fechaDefensa}
                        onChange={(e) =>
                          updateField('fechaDefensa', e.target.value)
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
                        value={thesisData.notaFinal}
                        onChange={(e) => updateField('notaFinal', e.target.value)}
                        placeholder="Pendiente de defensa"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer del Modal */}
        <div className="px-5 py-4 sm:px-7 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Reglamento Tesis Ciencias Antropológicas · FFyL-UBA
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {savedToast && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                ¡Cambios guardados en libreta!
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Guardar en Libreta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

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
  if (/^(cbc|cfg|cfo|cfe|tesis|idiomas?)$/i.test(limpio)) return '';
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
  'Sociología Sistémica'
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
  { id: 'prof-2023-cfe-esi', name: 'Seminario de Educación Sexual Integral', etapa: 'CFE · Seminario', regimen: 'promocion' },
  { id: 'prof-2023-cfe-did-gral', name: 'Didáctica General', etapa: 'CFE · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfe-did-esp', name: 'Didáctica Especial y Prácticas de la Enseñanza', etapa: 'CFE · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfe-exp-sit', name: 'Experiencias Socioeducativas Situadas', etapa: 'CFE · Obligatoria', regimen: 'promocion' },
  { id: 'prof-2023-cfe-el-edu-1', name: 'Materia Electiva de Cs. de la Educación 1', etapa: 'CFE · Electiva Cs. de la Educación', regimen: 'promocion', esElectivaCsEducacionCFE: true },
  { id: 'prof-2023-cfe-el-edu-2', name: 'Materia Electiva de Cs. de la Educación 2', etapa: 'CFE · Electiva Cs. de la Educación', regimen: 'promocion', esElectivaCsEducacionCFE: true }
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

export default function App() {
  const todayISO = useMemo(() => getTodayISO(), []);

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
  const [includeProfesorado, setIncludeProfesorado] = useState(false);
  const [activeBlock, setActiveBlock] = useState('cbc');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [activeDetailMateria, setActiveDetailMateria] = useState(null);

  const [showShareModal, setShowShareModal] = useState(false);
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

    if (session.tipo === 'registrado') {
      cargarDatosNube(session.email);
    } else if (session.tipo === 'invitado') {
      const savedGuest = localStorage.getItem('antropologia_guest_data');
      if (savedGuest) {
        try { setStudentData(JSON.parse(savedGuest)); } catch (e) { setStudentData({ '2023': {}, '1985': {} }); }
      }
    }
  }, [session]);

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
    const codigoSem = sem.codigo || buscarCodigoPorNombreYCatedra(sem.nombre, sem.docente) || '';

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
  const etiquetaBloqueEspecifico = esProfesorado2023 ? 'CFE' : 'CFO';

  const adaptarMateriaCatalogoAUI = (matDb) => {
    const meta = matDb?.metadata && typeof matDb.metadata === 'object' ? matDb.metadata : {};
    const horasNum = matDb?.horas !== null && matDb?.horas !== undefined ? Number(matDb.horas) : null;
    const duracionLower = (matDb?.duracion || '').toLowerCase();
    const bloqueLower = (matDb?.bloque || '').toLowerCase();
    const bloqueUpper = (matDb?.bloque || '').toUpperCase();
    const codigoResuelto =
      (matDb?.codigo || '').trim() ||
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
        if ((matDb?.bloque || '').toLowerCase() !== block.toLowerCase()) return false;

        const oriDb = (matDb?.orientacion || 'comun').toLowerCase();
        const oriSel = (selectedOrientation || '').toLowerCase();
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

      const slotNomNorm = normalizarTextoBusqueda(slot.name || '');
      const esSlotMetEj =
        selectedPlan === '2023' &&
        block === 'cfo' &&
        (slotNomNorm.includes('materia metodologica') || slotNomNorm.includes('ejercicio profesional'));

      const matchDb = coincidenciaExacta || coincidenciaNombre;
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

      const catedrasCombinadas = parsearListaCatedras([
        ...(slot.catedras || []),
        ...(matchDb.catedras || [])
      ]);

      return {
        ...slot,
        codigo: matchDb.codigo || slot.codigo,
        catedra: catedrasCombinadas.join(' / ') || matchDb.catedra || slot.catedra,
        catedras: catedrasCombinadas.length > 0 ? catedrasCombinadas : slot.catedras,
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

    if (block === 'cfg' && selectedPlan === '2023' && !esProfesorado2023) {
      return slotsActualizados;
    }

    if (block === 'cfo' && selectedPlan === '2023' && !esProfesorado2023) {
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
    const baseCfg = esProfesorado2023 ? CFG_PROFESORADO_2023_MATERIAS : (planObj.cfg || []);
    return resolverFuenteBloque(baseCfg, 'cfg');
  };

  const getCfoArqueologia1985Ajustado = () => {
    if (esProfesorado2023) {
      return resolverFuenteBloque(CFE_PROFESORADO_2023_MATERIAS, 'cfo');
    }
    const baseCfo = (orientationObj.cfo || []).filter(m => !esMateriaTesis(m));
    let respaldoFormateado = baseCfo;

    if (selectedPlan === '1985' && selectedOrientation === 'arqueologia') {
      const resultado = [];
      let optativaProcesada = false;
      let seminariosProcesados = false;

      baseCfo.forEach((m, idx) => {
        const n = (m.name || '').toLowerCase();
        const esOpt = n.includes('optativa');
        const esSem = n.includes('seminario');

        if (esOpt) {
          if (!optativaProcesada) {
            optativaProcesada = true;
            resultado.push({ ...m, id: `${m.id}-1`, name: 'Materia Optativa 1' });
            resultado.push({ ...m, id: `${m.id}-2`, name: 'Materia Optativa 2' });
          }
          return;
        }

        if (esSem) {
          if (!seminariosProcesados) {
            seminariosProcesados = true;
            resultado.push({ ...m, id: `${m.id}-arq-1`, name: 'Seminario de Investigación en Arqueología I' });
            resultado.push({ ...m, id: `${m.id}-arq-2`, name: 'Seminario de Investigación en Arqueología II' });
          }
          return;
        }

        resultado.push({ ...m, id: m.id || `cfo-1985-arq-${idx}` });
      });

      respaldoFormateado = resultado;
    }

    return resolverFuenteBloque(respaldoFormateado, 'cfo');
  };

  const getTesisMaterias = () => {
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
        favorita: false, materiaElectivaCBC: '', tesisLibreta: null
      };

      let updatedMat = { ...matState, [field]: value };

      if (field === 'estado' && value === 'aprobada') {
        const libPrev = updatedMat.tesisLibreta || crearEstadoInicialTesis(todayISO, selectedOrientation);
        updatedMat.tesisLibreta = {
          ...libPrev,
          tesisEntregada: true,
          fechaEntrega: libPrev.fechaEntrega || todayISO,
        };
      }

      if (field === 'nota' && value !== '' && !isNaN(parseFloat(value))) {
        const libPrev = updatedMat.tesisLibreta || crearEstadoInicialTesis(todayISO, selectedOrientation);
        updatedMat.tesisLibreta = {
          ...libPrev,
          notaFinal: value,
        };
      }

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
            updatedMat.nota = notaAprobadaFinal.toString();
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
              const notaDefinitiva = redondearFFyL((promParcialesExacto + promFinales) / 2);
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
            updatedMat.nota = notaAprobadaFinal.toString();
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
      ...currentCfoList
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
  
  const getBlockMateriasExtended = (block) => {
    let base = getBlockMaterias(block);
    if (block === 'electivas') {
      return [...base, ...getSeminariosAgregadosAlBloqueElectivas()];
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
  const cfoIdsSet = new Set(currentCfoList.map(c => c.id));

  currentMateriasAll.forEach(m => {
    const st = studentData[selectedPlan]?.[m.id] || {};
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

    if (estado === 'aprobada') {
      aprobadasCount++;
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
      regularizadasCount++;
    } else if (estado === 'cursando') {
      cursandoCount++;
    } else {
      pendientesCount++;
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
    const st = studentData[selectedPlan]?.[m.id] || {};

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
    const st = studentData[selectedPlan]?.[m.id] || {};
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

    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.5, '#0c4a6e');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(179, 235, 242, 0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 60, W - 120, H - 120);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UBA · FFyL · VIDA PUANER', W / 2, 180);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px sans-serif';
    ctx.fillText('Ciencias Antropológicas', W / 2, 265);

    const orientLabel = selectedOrientation === 'sociocultural' ? 'Orientación Sociocultural' : selectedOrientation === 'arqueologia' ? 'Orientación Arqueología' : 'Profesorado';
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 36px sans-serif';
    ctx.fillText(`Plan ${selectedPlan} · ${orientLabel}`, W / 2, 330);

    const cx = W / 2;
    const cy = 760;
    const radius = 270;
    const lineWidth = 75;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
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

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 130px sans-serif';
    ctx.fillText(`${porcentajeAvance}%`, cx, cy + 35);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('COMPLETADO', cx, cy + 90);

    const legendY = 1130;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#10b981';
    ctx.fillText(`● Aprobadas: ${aprobadasCount}`, W / 2 - 230, legendY);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`● Regulares: ${regularizadasCount}`, W / 2 + 230, legendY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(120, 1200, W - 240, 190, 32);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('MATERIAS APROBADAS', W / 2 - 210, 1265);
    ctx.fillText('PROMEDIO UBA', W / 2 + 210, 1265);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px sans-serif';
    ctx.fillText(`${aprobadasCount} / ${totalMaterias}`, W / 2 - 210, 1345);
    ctx.fillText(`${promedioGeneralUBA}`, W / 2 + 210, 1345);

    ctx.fillStyle = '#B3EBF2';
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

    ctx.fillStyle = '#64748b';
    ctx.font = '600 28px sans-serif';
    const userDisplay = session?.nombre && session.nombre !== 'Invitado' ? `${session.nombre} ${session.apellido}` : 'Estudiante de Antropología';
    ctx.fillText(`${userDisplay} · gestorantropologia.uba`, W / 2, 1800);

  }, [showShareModal, quoteIndex, porcentajeAvance, aprobadasCount, regularizadasCount, cursandoCount, totalMaterias, promedioGeneralUBA, selectedPlan, selectedOrientation, session, currentQuote]);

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
    return matchAnio && matchCuatri;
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
                    {vistaAdmin === 'materias' ? 'Catálogo de Materias' : 'Catálogo de Seminarios'}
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
            </div>

            {vistaAdmin === 'materias' ? (
              <>
                <form onSubmit={handleGuardarMateriaAdmin} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4 border-b border-[#e7e2d8] pb-4 bg-white -mx-6 -mt-6 px-6 pt-6 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7 rounded-t-3xl">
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
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-[#e7e2d8] pb-4 bg-white -mx-6 -mt-6 px-6 pt-6 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7 rounded-t-3xl">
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
            )}
          </main>
        </div>

        <footer className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-200 text-xs text-slate-500">
          Panel de administración de catálogos · Ciencias Antropológicas · FFyL UBA.
        </footer>
      </div>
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
                    guardarDatosNube(studentData, avatarActual, selectedPlan, nuevaO);
                  }}
                  className="bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none"
                >
                  <option value="sociocultural">Licenciatura - Sociocultural</option>
                  <option value="arqueologia">Licenciatura - Arqueología</option>
                  {selectedPlan === '2023' && <option value="profesorado">Profesorado en Cs. Antropológicas</option>}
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
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('electivas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'electivas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Electivas / Seminarios</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('tesis'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'tesis' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Tesis</button>
              <button onClick={() => { setOnlyFavorites(false); setActiveBlock('idiomas'); }} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${!onlyFavorites && activeBlock === 'idiomas' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'}`}><Layers className="w-4 h-4 text-sky-600" /> Idiomas</button>
            </div>
            <button onClick={() => setOnlyFavorites(prev => !prev)} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 border ${onlyFavorites ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-950' : 'fill-amber-400 text-amber-500'}`} /> Mis Favoritas ({favoritasCount})
            </button>
          </div>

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

            <div className="divide-y divide-slate-100">
              {currentBlockMaterias.map((m) => {
                const st = studentData[selectedPlan]?.[m.id] || { estado: 'pendiente', nota: '', favorita: false };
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

                const esMateriaMetodologicaEjercicioCard =
                  nombreMatCardLower.includes('materia metodológica') ||
                  nombreMatCardLower.includes('materia metodologica') ||
                  nombreMatCardLower.includes('ejercicio profesional');
                const seleccionMetEjCard = esMateriaMetodologicaEjercicioCard ? (st.customName || '').trim() : '';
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

                const codigoMateria = (
                  esSlotSeminarioCard
                    ? (esSeminarioCatalogoCard
                        ? (st.codigoOptativa ||
                           buscarCodigoPorNombreYCatedra(st.customName || '', docentesSeminarioCatalogoCard) ||
                           '')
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
                        : esMateriaMetodologicaEjercicioCard
                          ? (seleccionMetEjCard
                              ? (st.codigoOptativa ||
                                 matchCatalogoMetEjCard?.codigo ||
                                 (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(seleccionMetEjCard, catedraMetEjCard) : '') ||
                                 '')
                              : '')
                          : (m.codigo ||
                             st.codigoOptativa ||
                             (selectedPlan === '2023' ? buscarCodigoPorNombreYCatedra(m.name || '', m.catedra || '') : '') ||
                             '')
                ).trim();

                const catedraMateria = (
                  esSlotSeminarioCard
                    ? (esSeminarioCatalogoCard
                        ? docentesSeminarioCatalogoCard
                        : '')
                    : esEleccionCBCCard
                      ? normalizarEtiquetaCatedra(
                          matchCatalogoElectivaCBC?.catedra ||
                          st.catedraAreaTematicaCBC ||
                          (selectedPlan === '2023' && nombreEfectivoCBCCard
                            ? buscarCatedraPorCodigoONombre(codigoMateria, nombreEfectivoCBCCard)
                            : '') ||
                          ''
                        )
                      : esSlotAreaTematicaCFO
                        ? (catedraAreaCFO ||
                           normalizarEtiquetaCatedra(matchCatalogoAreaCFO?.catedra || '') ||
                           (selectedPlan === '2023' && materiaElegidaAreaCFO
                             ? buscarCatedraPorCodigoONombre(codigoMateria, materiaElegidaAreaCFO)
                             : '') ||
                           '')
                        : esMateriaMetodologicaEjercicioCard
                          ? catedraMetEjCard
                          : (normalizarEtiquetaCatedra(m.catedra || '') ||
                             (selectedPlan === '2023' ? buscarCatedraPorCodigoONombre(codigoMateria, m.name || '') : '') ||
                             '')
                ).trim();

                const esSeminarioVisual =
                  esSeminarioCatalogoCard ||
                  Boolean(m.esCustomSeminario) ||
                  (m.name || '').toLowerCase().includes('seminario');
                const tipoBadgeCard = esSeminarioVisual ? 'seminario' : (m.bloque || activeBlock || '');

                const horasCard = getHorasMateria(m);
                const tituloTarjeta = esEleccionCBCCard
                  ? (nombreEfectivoCBCCard || m.name)
                  : esSlotAreaTematicaCFO
                    ? (materiaElegidaAreaCFO || m.name)
                    : esMateriaMetodologicaEjercicioCard
                      ? (seleccionMetEjCard || m.name)
                      : esSlotSeminarioCard
                        ? (esSeminarioCatalogoCard ? (st.customName || m.name) : m.name)
                        : (st.customName || m.name);

                const subtituloTarjeta = esEleccionCBCCard
                  ? (nombreEfectivoCBCCard
                      ? (m.name || 'Materia electiva del CBC')
                      : 'Elegí la materia del CBC desde la libreta')
                  : esSlotAreaTematicaCFO
                    ? (materiaElegidaAreaCFO
                        ? (m.name || 'Materia de área temática')
                        : 'Elegí la materia de área temática desde la libreta')
                    : esMateriaMetodologicaEjercicioCard
                      ? (seleccionMetEjCard
                          ? (m.name || 'Materia metodológica o ejercicio profesional')
                          : 'Elegí entre Enfoque Cuantitativo o Ejercicio Profesional desde la libreta')
                      : esSlotSeminarioCard
                        ? (esSeminarioCatalogoCard
                            ? (m.name || 'Seminario / PST')
                            : 'Sin seminario asignado · Elegilo en Catálogo de Seminarios o en Libreta')
                        : (st.customName && st.customName !== m.name ? m.name : '');

                const esTesisMat = esMateriaTesis(m);
                const tesisLibretaCard = esTesisMat
                  ? {
                      ...crearEstadoInicialTesis(todayISO, selectedOrientation),
                      ...(st.tesisLibreta && typeof st.tesisLibreta === 'object' ? st.tesisLibreta : {}),
                    }
                  : null;
                const diasTranscurridosTesis = esTesisMat && tesisLibretaCard?.inscripcionAprobadaFecha
                  ? Math.max(0, diffDays(tesisLibretaCard.inscripcionAprobadaFecha, todayISO))
                  : null;

                return (
                  <div key={m.id} className={`p-4 md:p-5 hover:bg-slate-50/90 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${esFavorita ? 'bg-amber-50/20' : ''}`}>
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {codigoMateria && (
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md border ${getBadgeCodigoStyle(tipoBadgeCard)}`}>
                            CÓD. {codigoMateria}
                          </span>
                        )}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          m.bloque === 'cfo' || activeBlock === 'cfo'
                            ? 'bg-sky-50 text-sky-900 border border-sky-200'
                            : m.bloque === 'cfg' || activeBlock === 'cfg'
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {(m.bloque === 'cfo' || activeBlock === 'cfo') ? etiquetaBloqueEspecifico : (m.bloque || activeBlock).toUpperCase()}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${esPromocional ? 'bg-teal-100 text-teal-800' : 'bg-blue-100 text-blue-800'}`}>
                          {esPromocional ? '✨ PROMOCIÓN DIRECTA' : '📝 EXAMEN FINAL'}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
                          {horasCard}h
                        </span>
                        {esTesisMat && diasTranscurridosTesis !== null && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 border border-indigo-200">
                            ⏱ {diasTranscurridosTesis}d (~{(diasTranscurridosTesis / 30.4375).toFixed(1)}m)
                          </span>
                        )}
                        {esSeminarioCatalogoCard && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-200">
                            ✓ Asignado desde Catálogo
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateMateria(m.id, 'favorita', !esFavorita)}
                          className={`p-1 rounded-full transition ${esFavorita ? 'text-amber-500 hover:scale-110' : 'text-slate-300 hover:text-amber-400'}`}
                          title={esFavorita ? 'Quitar de favoritas' : 'Marcar como favorita'}
                        >
                          <Star className={`w-5 h-5 ${esFavorita ? 'fill-amber-400' : ''}`} />
                        </button>
                        <h3 className="font-bold text-slate-800 text-base">{tituloTarjeta}</h3>
                      </div>

                      {subtituloTarjeta && (
                        <p className="text-[11px] font-semibold text-slate-500 pl-7">
                          {subtituloTarjeta}
                        </p>
                      )}

                      {esTesisMat && tesisLibretaCard?.tituloPropuesto && (
                        <p className="text-[11px] font-medium text-indigo-800 pl-7">
                          Proyecto: <strong>{tesisLibretaCard.tituloPropuesto}</strong>
                          {tesisLibretaCard.directorNombre ? ` · Dir.: ${tesisLibretaCard.directorNombre}` : ''}
                        </p>
                      )}

                      {origenElectivaLibreTexto && (
                        <p className="text-[11px] font-semibold text-indigo-800 pl-7">
                          {origenElectivaLibreTexto}
                        </p>
                      )}

                      {catedraMateria && (
                        <p className="text-[11px] font-semibold text-sky-900 pl-7">
                          {catedraMateria}
                        </p>
                      )}

                      {m.correlativa && <p className="text-xs text-slate-500 font-medium pl-7">Correlativa: <span className="text-slate-700">{m.correlativa}</span></p>}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                      {m.esCustomSeminario && (
                        <button
                          onClick={() => handleEliminarSeminarioPersonalizado(m.id)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition border border-red-200 bg-white"
                          title="Eliminar seminario"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      {st.estado === 'aprobada' && (
                        <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase">Nota:</span>
                          <input type="number" min="1" max="10" step="0.5" placeholder="-" value={st.nota || ''} onChange={(e) => handleUpdateMateria(m.id, 'nota', e.target.value)} className="w-12 bg-white border border-emerald-300 rounded-md px-1 py-0.5 text-xs font-black text-emerald-900 text-center" />
                        </div>
                      )}

                      <button onClick={() => setActiveDetailMateria(m)} className="flex items-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 text-xs font-bold px-3 py-2 rounded-xl transition shadow-2xs">
                        <FileText className="w-3.5 h-3.5" /> Libreta
                      </button>

                      <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'pendiente')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${st.estado === 'pendiente' || !st.estado ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}>Pend.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'cursando')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${st.estado === 'cursando' ? 'bg-sky-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}>Curs.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'regularizada')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${st.estado === 'regularizada' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}>Reg.</button>
                        <button onClick={() => handleUpdateMateria(m.id, 'estado', 'aprobada')} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${st.estado === 'aprobada' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}>Aprob.</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      <footer className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-200 text-xs text-slate-500">
        Gestor académico de Ciencias Antropológicas · FFyL UBA.
      </footer>

      {activeDetailMateria && (() => {
        const m = activeDetailMateria;
        const st = studentData[selectedPlan]?.[m.id] || {};
        const esTesisMat = esMateriaTesis(m);

        if (esTesisMat) {
          return (
            <LibretaTesisModal
              mat={m}
              st={st}
              selectedPlan={selectedPlan}
              selectedOrientation={selectedOrientation}
              todayISO={todayISO}
              onUpdateMateria={handleUpdateMateria}
              onClose={() => setActiveDetailMateria(null)}
            />
          );
        }

        const esMateriaCBC = cbcIdsSet.has(m.id);
        const esEleccionCBC = esMateriaCBC && esCasilleroElectivoCBC(m.name);
        const esMateriaCFG = cfgIdsSet.has(m.id);
        const esMateriaIdioma = idiomasIds.has(m.id);
        const esEleccionProfesoradoCFG = Boolean(m.esElectivaProfesoradoCFG);
        const esEleccionCsEducacionCFE = Boolean(m.esElectivaCsEducacionCFE);
        const regimenActual = st.regimen || (m.regimen === 'final' ? 'final' : 'promocion');
        const esPromocional = regimenActual === 'promocion';
        const modalidadActual = st.modalidadCursada || 'presencial';
        const esModalidadPuan = modalidadActual === 'presencial';
        const esModalidadUbaxxi = modalidadActual === 'ubaxxi';
        const aplazosArray = esMateriaCBC
          ? (Array.isArray(st.aplazosCBC) ? st.aplazosCBC : [])
          : esMateriaCFG
            ? (Array.isArray(st.aplazosCFG) ? st.aplazosCFG : [])
            : (Array.isArray(st.aplazosCFO) ? st.aplazosCFO : []);

        const p1 = parseFloat(st.parcial1);
        const p2 = parseFloat(st.parcial2);
        const p3 = parseFloat(st.parcial3);

        const f1 = parseFloat(st.final1);
        const f2 = parseFloat(st.final2);
        const f3 = parseFloat(st.final3);

        let promParcialesCalculado = null;
        let notaDefinitivaCalculada = null;
        let estadoSituacion = '';
        let redondeoAplicadoMsg = '';

        if (esMateriaCBC) {
          const instanciasCBC = [p1, p2].filter(n => !isNaN(n) && n >= 0);
          if (instanciasCBC.length > 0) {
            const promExactoCBC = instanciasCBC.reduce((a, b) => a + b, 0) / instanciasCBC.length;
            const notaRedondeadaCBC = redondearUBAXXI(promExactoCBC);
            promParcialesCalculado = promExactoCBC.toFixed(2);
            redondeoAplicadoMsg = esModalidadUbaxxi
              ? `Redondeo UBA XXI (3.01–3.99 → 3; .50+ sube, menor baja): ${promExactoCBC.toFixed(2)} → ${notaRedondeadaCBC}`
              : `Redondeo CBC/UBA (.50+ sube, menor baja): ${promExactoCBC.toFixed(2)} → ${notaRedondeadaCBC}`;

            if (instanciasCBC.length === 2) {
              if (notaRedondeadaCBC >= 7) {
                estadoSituacion = `✨ Promoción directa (${notaRedondeadaCBC})`;
                notaDefinitivaCalculada = notaRedondeadaCBC;
              } else if (notaRedondeadaCBC >= 4 && notaRedondeadaCBC < 7) {
                estadoSituacion = `📝 Va a Examen Final (${notaRedondeadaCBC})`;
              } else {
                estadoSituacion = `❌ Insuficiente (${notaRedondeadaCBC})`;
              }
            }
          }

          const finalAprobado = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);
          if (finalAprobado !== undefined) {
            notaDefinitivaCalculada = finalAprobado;
            estadoSituacion = `✅ Aprobada en Final (${finalAprobado})`;
          }
        } else if (esMateriaCFG) {
          const instanciasCFG = (esPromocional ? [p1, p2, p3] : [p1, p2]).filter(n => !isNaN(n) && n >= 0);
          const promParcialesExactoCFG = instanciasCFG.length > 0
            ? instanciasCFG.reduce((a, b) => a + b, 0) / instanciasCFG.length
            : null;
          const notaParcialesCFG = promParcialesExactoCFG !== null ? redondearFFyL(promParcialesExactoCFG) : null;

          if (promParcialesExactoCFG !== null) {
            promParcialesCalculado = promParcialesExactoCFG.toFixed(2);
            redondeoAplicadoMsg = `Redondeo FFyL (.50+ sube, menor baja): ${promParcialesExactoCFG.toFixed(2)} → ${notaParcialesCFG}`;
          }

          const intentosFinalCFG = [f1, f2, f3].filter(n => !isNaN(n) && n >= 0);
          const finalAprobadoCFG = intentosFinalCFG.find(f => f >= 4);

          if (esPromocional) {
            if (notaParcialesCFG !== null && notaParcialesCFG >= 7) {
              estadoSituacion = `✨ Promoción directa (${notaParcialesCFG})`;
              notaDefinitivaCalculada = notaParcialesCFG;
            } else if (finalAprobadoCFG !== undefined && intentosFinalCFG.length > 0) {
              const promFinalesCFG = intentosFinalCFG.reduce((a, b) => a + b, 0) / intentosFinalCFG.length;
              const notaFinalCombinada = promParcialesExactoCFG !== null
                ? redondearFFyL((promParcialesExactoCFG + promFinalesCFG) / 2)
                : redondearFFyL(promFinalesCFG);
              notaDefinitivaCalculada = notaFinalCombinada;
              estadoSituacion = `✅ Aprobada (${notaFinalCombinada})`;
            } else if (notaParcialesCFG !== null) {
              estadoSituacion = `📝 A examen final (Promedio parciales: ${notaParcialesCFG})`;
            }
          } else {
            if (finalAprobadoCFG !== undefined && intentosFinalCFG.length > 0) {
              const promFinalesCFG = intentosFinalCFG.reduce((a, b) => a + b, 0) / intentosFinalCFG.length;
              const notaFinalReg = promParcialesExactoCFG !== null
                ? redondearFFyL((promParcialesExactoCFG + promFinalesCFG) / 2)
                : redondearFFyL(promFinalesCFG);
              notaDefinitivaCalculada = notaFinalReg;
              estadoSituacion = `✅ Aprobada (${notaFinalReg})`;
            } else if (notaParcialesCFG !== null && notaParcialesCFG >= 4) {
              estadoSituacion = `📝 Regularizada · Rinde Final (Parciales: ${notaParcialesCFG})`;
            }
          }
        } else if (esMateriaIdioma) {
          const validasIdioma = [p1, p2, p3].filter(n => !isNaN(n) && n >= 0);
          const finalAprobadoIdioma = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);
          if (finalAprobadoIdioma !== undefined) {
            notaDefinitivaCalculada = finalAprobadoIdioma;
            estadoSituacion = `✅ Idioma aprobado (${finalAprobadoIdioma})`;
          } else if (validasIdioma.length > 0) {
            const promIdioma = validasIdioma.reduce((a, b) => a + b, 0) / validasIdioma.length;
            const notaIdioma = redondearFFyL(promIdioma);
            promParcialesCalculado = promIdioma.toFixed(2);
            redondeoAplicadoMsg = `Redondeo FFyL (.50+ sube, menor baja): ${promIdioma.toFixed(2)} → ${notaIdioma}`;
            if (notaIdioma >= 4) {
              notaDefinitivaCalculada = notaIdioma;
              estadoSituacion = `✅ Idioma aprobado (${notaIdioma})`;
            } else {
              estadoSituacion = `📝 A instancia final / recuperatorio (${notaIdioma})`;
            }
          }
        } else {
          if (esPromocional) {
            const validas = [p1, p2, p3].filter(n => !isNaN(n) && n >= 1);
            if (validas.length > 0) {
              const prom = validas.reduce((a, b) => a + b, 0) / validas.length;
              promParcialesCalculado = prom.toFixed(2);
              const promRedondeado = Math.round(prom);
              if (promRedondeado >= 7) {
                estadoSituacion = `✨ Promoción directa (${promRedondeado})`;
                notaDefinitivaCalculada = promRedondeado;
              } else if (promRedondeado >= 4 && promRedondeado < 7) {
                estadoSituacion = `📝 Va a Final (${promRedondeado})`;
              } else {
                estadoSituacion = `❌ Insuficiente (${promRedondeado})`;
              }
            }
          } else {
            const notasReg = [p1, p2].filter(n => !isNaN(n) && n >= 1);
            if (notasReg.length > 0) {
              const promReg = notasReg.reduce((a, b) => a + b, 0) / notasReg.length;
              promParcialesCalculado = promReg.toFixed(2);
              const promRegRed = Math.round(promReg);
              if (promRegRed >= 4) {
                estadoSituacion = `📝 Regularizada · Rinde Final (${promRegRed})`;
              } else {
                estadoSituacion = `❌ No regularizó (${promRegRed})`;
              }
            }
          }

          const finalAprobado = [f1, f2, f3].find(f => !isNaN(f) && f >= 4);
          if (finalAprobado !== undefined) {
            notaDefinitivaCalculada = finalAprobado;
            estadoSituacion = `✅ Aprobada en Final (${finalAprobado})`;
          }
        }

        const nombreMatLower = (m.name || '').toLowerCase();
        const esSeminarioOTrabajo =
          !esMateriaIdioma &&
          (m.esCustomSeminario ||
            nombreMatLower.includes('seminario') ||
            nombreMatLower.includes('trabajo de campo') ||
            nombreMatLower.includes('prácticas socioeducativas'));

        const esAreaTematica =
          selectedOrientation === 'sociocultural' &&
          (nombreMatLower.includes('área temática') || nombreMatLower.includes('area tematica'));

        const esElectivaLibre =
          selectedOrientation === 'sociocultural' &&
          (nombreMatLower.includes('cualquier orientación') ||
            nombreMatLower.includes('cualquier orientacion') ||
            nombreMatLower.includes('facultad') ||
            nombreMatLower.includes('libre'));

        const esOptativaArqueo =
          selectedOrientation === 'arqueologia' &&
          (nombreMatLower.includes('optativa') || nombreMatLower.includes('electiva'));

        const esMateriaMetodologicaEjercicio =
          nombreMatLower.includes('materia metodológica') ||
          nombreMatLower.includes('materia metodologica') ||
          nombreMatLower.includes('ejercicio profesional');

        const catalogoCfoActual = getMateriasCatalogoParaBloque('cfo');
        const opcionesAreaTematicaDinamicas = (() => {
          const baseAreas = Object.keys(AREAS_TEMATICAS_SOCIOCULTURAL);
          const desdeCatalogo = catalogoCfoActual
            .map((item) => (item.areaTematica || '').trim())
            .filter(Boolean);
          return Array.from(new Set([...baseAreas, ...desdeCatalogo]));
        })();
        const areaSeleccionadaActual = st.areaTematicaElectiva || '';
        const materiasPorAreaTematica = (() => {
          const porAreaCatalogo = catalogoCfoActual
            .filter(
              (item) =>
                !areaSeleccionadaActual ||
                normalizarTextoBusqueda(item.areaTematica || '') ===
                  normalizarTextoBusqueda(areaSeleccionadaActual)
            )
            .map((item) => item.name)
            .filter(Boolean);
          const porAreaEstatica =
            areaSeleccionadaActual && AREAS_TEMATICAS_SOCIOCULTURAL[areaSeleccionadaActual]
              ? AREAS_TEMATICAS_SOCIOCULTURAL[areaSeleccionadaActual]
              : Object.values(AREAS_TEMATICAS_SOCIOCULTURAL).flat();
          return Array.from(new Set([...porAreaCatalogo, ...porAreaEstatica]));
        })();

        const orientacionElectivaCfgActual = st.orientacionElectivaCFG || 'Orientación Sociocultural';
        const opcionesElectivasCfgPorOrientacion =
          ELECTIVAS_CFG_PROFESORADO_2023[orientacionElectivaCfgActual] ||
          ELECTIVAS_CFG_PROFESORADO_2023['Orientación Sociocultural'];

        const matchSeminarioCatalogo = (() => {
          if (!esSeminarioOTrabajo) return null;
          const nombreBuscado = normalizarTextoBusqueda(st.customName || m.name || '');
          const docenteBuscado = normalizarTextoBusqueda(st.docente1 || st.docenteResumen || '');
          if (!nombreBuscado) return null;
          return (
            seminariosOferta.find((s) => {
              const nomSem = normalizarTextoBusqueda(s.nombre || '');
              const nomLimpioSem = normalizarTextoBusqueda(limpiarTituloSeminarioCFO(s.nombre || ''));
              const coincideNombre =
                nomSem.includes(nombreBuscado) ||
                nombreBuscado.includes(nomLimpioSem) ||
                nomLimpioSem === nombreBuscado;
              if (!coincideNombre) return false;
              if (!docenteBuscado) return true;
              return normalizarTextoBusqueda(s.docente || '').includes(docenteBuscado);
            }) || null
          );
        })();

        const codigoLibretaMostrado = (
          st.codigoOptativa ||
          m.codigo ||
          matchSeminarioCatalogo?.codigo ||
          (selectedPlan === '2023'
            ? buscarCodigoPorNombreYCatedra(
                st.materiaElectivaCBC || st.customName || m.name || '',
                st.catedraAreaTematicaCFO || st.docente1 || st.docenteResumen || m.catedra || ''
              )
            : '') ||
          ''
        ).trim();

        const catedraLibretaMostrada = (
          normalizarEtiquetaCatedra(st.catedraAreaTematicaCFO || '') ||
          normalizarEtiquetaCatedra(st.catedraAreaTematicaCBC || '') ||
          normalizarEtiquetaCatedra(m.catedra || '') ||
          (selectedPlan === '2023'
            ? buscarCatedraPorCodigoONombre(
                codigoLibretaMostrado,
                st.materiaElectivaCBC || st.customName || m.name || ''
              )
            : '') ||
          ''
        ).trim();

        const esSeminarioVisualModal =
          esSeminarioOTrabajo ||
          Boolean(st.desdeCatalogoSeminarios) ||
          (m.name || '').toLowerCase().includes('seminario');
        const tipoBadgeModal = esSeminarioVisualModal ? 'seminario' : (m.bloque || activeBlock || '');

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-auto max-h-[90vh] overflow-y-auto border border-slate-200">
              <div className="flex items-start justify-between gap-4 border-b border-[#e7e2d8] pb-4 bg-white -mx-6 -mt-6 px-6 pt-6 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7 rounded-t-3xl">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-900 px-2.5 py-0.5 rounded-full">Libreta de Cursada y Notas</span>
                    {codigoLibretaMostrado && (
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md border ${getBadgeCodigoStyle(tipoBadgeModal)}`}>
                        CÓD. {codigoLibretaMostrado}
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-slate-500">
                      {(m.bloque === 'cfo' || activeBlock === 'cfo') ? etiquetaBloqueEspecifico : (m.bloque || activeBlock).toUpperCase()} · {getHorasMateria(m)}h
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mt-1">
                    {esEleccionCBC && st.materiaElectivaCBC ? st.materiaElectivaCBC : (st.customName || m.name)}
                  </h3>
                  {esEleccionCBC && st.materiaElectivaCBC && (
                    <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                      {m.name}
                    </p>
                  )}
                  {catedraLibretaMostrada && (
                    <p className="text-xs font-bold text-sky-900 mt-0.5">
                      {catedraLibretaMostrada}
                    </p>
                  )}
                </div>
                <button onClick={() => setActiveDetailMateria(null)} className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1">✕</button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex-wrap gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-700">Régimen de aprobación:</p>
                    <p className="text-[10px] text-slate-500">
                      {esMateriaCBC
                        ? 'CBC / UBA XXI: Promoción directa ≥ 7 · Final desde 4 (redondeo en .50+)'
                        : esMateriaCFG
                          ? 'CFG FFyL: Promoción directa ≥ 7 · Final (promedio parciales + final / 2, redondeo .50+)'
                          : esMateriaIdioma
                            ? 'Idioma FFyL: Aprobación con ≥ 4 (redondeo .50+)'
                            : 'Promoción directa (7 a 10) o Final (mín. 4)'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleUpdateMateria(m.id, 'regimen', 'promocion')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${esPromocional ? 'bg-teal-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200'}`}
                    >
                      ✨ Promocional
                    </button>
                    <button
                      onClick={() => handleUpdateMateria(m.id, 'regimen', 'final')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${!esPromocional ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200'}`}
                    >
                      📝 Final
                    </button>
                  </div>
                </div>

                {esMateriaCBC && (
                  <div className="bg-sky-50/70 p-3.5 rounded-2xl border border-sky-200 flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <p className="text-xs font-bold text-sky-950">Modalidad de cursada del CBC:</p>
                      <p className="text-[10px] text-sky-800">
                        {esModalidadUbaxxi
                          ? 'UBA XXI: si el promedio está entre 3.01 y 3.99 se redondea a 3; desde .50 sube y menor baja.'
                          : 'CBC Presencial: promedio entero (.50+ sube, menor baja).'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateMateria(m.id, 'modalidadCursada', 'presencial')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${esModalidadPuan ? 'bg-sky-800 text-white shadow-xs' : 'bg-white text-sky-900 border border-sky-200'}`}
                      >
                        CBC
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateMateria(m.id, 'modalidadCursada', 'ubaxxi')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${esModalidadUbaxxi ? 'bg-sky-800 text-white shadow-xs' : 'bg-white text-sky-900 border border-sky-200'}`}
                      >
                        UBA XXI
                      </button>
                    </div>
                  </div>
                )}

                {esEleccionCBC && (
                  <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200 space-y-2">
                    <label className="text-[10px] font-black uppercase text-amber-900 block">
                      Seleccionar materia electiva del CBC
                    </label>
                    <select
                      value={st.materiaElectivaCBC || ''}
                      onChange={(e) => {
                        const valMat = e.target.value;
                        handleUpdateMateria(m.id, 'materiaElectivaCBC', valMat);
                        const matchDb = getMateriasCatalogoParaBloque('cbc').find(
                          (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(valMat)
                        );
                        if (matchDb?.codigo) {
                          handleUpdateMateria(m.id, 'codigoOptativa', matchDb.codigo);
                        } else if (selectedPlan === '2023' && valMat) {
                          const codAuto = buscarCodigoPorNombreYCatedra(valMat, '');
                          if (codAuto) handleUpdateMateria(m.id, 'codigoOptativa', codAuto);
                        }
                        if (matchDb?.catedra) {
                          handleUpdateMateria(m.id, 'catedraAreaTematicaCBC', matchDb.catedra);
                        }
                      }}
                      className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">-- Elegí la materia del CBC --</option>
                      {getOpcionesElectivasCBC().map((op) => (
                        <option key={op} value={op}>{op}</option>
                      ))}
                    </select>
                  </div>
                )}

                {esAreaTematica && (
                  <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200 space-y-3">
                    <p className="text-xs font-bold text-sky-950 uppercase tracking-wider">Materia de Área Temática (Orientación Sociocultural)</p>
                    <div>
                      <label className="text-[10px] font-bold text-sky-900 uppercase block mb-1">1. Área Temática</label>
                      <select
                        value={st.areaTematicaElectiva || ''}
                        onChange={(e) => {
                          handleUpdateMateria(m.id, 'areaTematicaElectiva', e.target.value);
                          handleUpdateMateria(m.id, 'materiaAreaTematicaCFO', '');
                          handleUpdateMateria(m.id, 'customName', '');
                          handleUpdateMateria(m.id, 'catedraAreaTematicaCFO', '');
                        }}
                        className="w-full bg-white border border-sky-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="">-- Seleccioná un Área Temática --</option>
                        {opcionesAreaTematicaDinamicas.map((area) => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-sky-900 uppercase block mb-1">2. Materia del Área Temática</label>
                      <select
                        value={st.materiaAreaTematicaCFO || st.customName || ''}
                        onChange={(e) => {
                          const valMatArea = e.target.value;
                          handleUpdateMateria(m.id, 'materiaAreaTematicaCFO', valMatArea);
                          handleUpdateMateria(m.id, 'customName', valMatArea);
                          const matchMat = catalogoCfoActual.find(
                            (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(valMatArea)
                          );
                          if (matchMat?.codigo) {
                            handleUpdateMateria(m.id, 'codigoOptativa', matchMat.codigo);
                          }
                          if (matchMat?.catedra) {
                            handleUpdateMateria(m.id, 'catedraAreaTematicaCFO', matchMat.catedra);
                          }
                          if (typeof matchMat?.horasCatalogo === 'number') {
                            handleUpdateMateria(m.id, 'horasOptativa', matchMat.horasCatalogo);
                          }
                        }}
                        className="w-full bg-white border border-sky-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="">-- Elegí una materia --</option>
                        {materiasPorAreaTematica.map((matArea) => (
                          <option key={matArea} value={matArea}>{matArea}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-sky-900 uppercase block mb-1">Cátedra</label>
                        <input
                          type="text"
                          placeholder="Ej: Cátedra Hernández"
                          value={st.catedraAreaTematicaCFO || ''}
                          onChange={(e) => handleUpdateMateria(m.id, 'catedraAreaTematicaCFO', e.target.value)}
                          className="w-full bg-white border border-sky-300 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-sky-900 uppercase block mb-1">Carga horaria (hs)</label>
                        <select
                          value={st.horasOptativa || '96'}
                          onChange={(e) => handleUpdateMateria(m.id, 'horasOptativa', Number(e.target.value))}
                          className="w-full bg-white border border-sky-300 rounded-xl px-3 py-2 text-xs font-semibold"
                        >
                          <option value={64}>64 hs</option>
                          <option value={96}>96 hs</option>
                          <option value={128}>128 hs</option>
                          <option value={192}>192 hs</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {esMateriaMetodologicaEjercicio && (
                  <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200 space-y-2">
                    <label className="text-[10px] font-bold text-sky-900 uppercase block">
                      Seleccionar materia metodológica o ejercicio profesional
                    </label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => {
                        const valSel = e.target.value;
                        handleUpdateMateria(m.id, 'customName', valSel);
                        const matchDb = catalogoCfoActual.find(
                          (item) => normalizarTextoBusqueda(item.name) === normalizarTextoBusqueda(valSel)
                        );
                        if (matchDb?.codigo) {
                          handleUpdateMateria(m.id, 'codigoOptativa', matchDb.codigo);
                        } else {
                          handleUpdateMateria(m.id, 'codigoOptativa', '');
                        }
                        if (matchDb?.catedra) {
                          handleUpdateMateria(m.id, 'catedraAreaTematicaCFO', matchDb.catedra);
                        } else {
                          handleUpdateMateria(m.id, 'catedraAreaTematicaCFO', '');
                        }
                      }}
                      className="w-full bg-white border border-sky-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    >
                      <option value="">-- Elegí una opción --</option>
                      {OPCIONES_MATERIA_METODOLOGICA_EJERCICIO.map((op) => (
                        <option key={op} value={op}>{op}</option>
                      ))}
                    </select>
                  </div>
                )}

                {esEleccionProfesoradoCFG && (
                  <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-3">
                    <p className="text-xs font-bold text-emerald-950 uppercase tracking-wider">Materia Electiva del CFG (Profesorado)</p>
                    <div>
                      <label className="text-[10px] font-bold text-emerald-900 uppercase block mb-1">1. Orientación de la electiva</label>
                      <select
                        value={orientacionElectivaCfgActual}
                        onChange={(e) => {
                          handleUpdateMateria(m.id, 'orientacionElectivaCFG', e.target.value);
                          handleUpdateMateria(m.id, 'customName', '');
                        }}
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="Orientación Sociocultural">Orientación Sociocultural</option>
                        <option value="Orientación en Arqueología">Orientación en Arqueología</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-emerald-900 uppercase block mb-1">2. Asignatura electiva</label>
                      <select
                        value={st.customName || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'customName', e.target.value)}
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="">-- Seleccioná una materia --</option>
                        {opcionesElectivasCfgPorOrientacion.map((matCfg) => (
                          <option key={matCfg} value={matCfg}>{matCfg}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {esEleccionCsEducacionCFE && (
                  <div className="bg-indigo-50/70 p-4 rounded-2xl border border-indigo-200 space-y-2">
                    <label className="text-[10px] font-bold text-indigo-900 uppercase block">Materia Electiva de Ciencias de la Educación (CFE)</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(m.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-indigo-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    >
                      <option value="">-- Seleccioná una materia de Cs. de la Educación --</option>
                      {OPCIONES_ELECTIVAS_CS_EDUCACION_CFE.map((matEdu) => (
                        <option key={matEdu} value={matEdu}>{matEdu}</option>
                      ))}
                    </select>
                  </div>
                )}

                {esOptativaArqueo && (
                  <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 space-y-2">
                    <label className="text-[10px] font-bold text-amber-900 uppercase block">Materia Optativa / Electiva (Arqueología)</label>
                    <select
                      value={st.customName || ''}
                      onChange={(e) => handleUpdateMateria(m.id, 'customName', e.target.value)}
                      className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                    >
                      <option value="">-- Seleccioná una optativa --</option>
                      {OPCIONES_ELECTIVAS_ARQUEOLOGIA.map((opArq) => (
                        <option key={opArq} value={opArq}>{opArq}</option>
                      ))}
                    </select>
                  </div>
                )}

                {esElectivaLibre && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Materia de Facultad / Carrera / Libre</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Facultad</label>
                        <select
                          value={st.facultadElectiva || ''}
                          onChange={(e) => handleUpdateMateria(m.id, 'facultadElectiva', e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none"
                        >
                          <option value="">-- Seleccioná facultad --</option>
                          {FACULTADES_UBA.map((fac) => (
                            <option key={fac} value={fac}>{fac}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Carrera</label>
                        <input
                          type="text"
                          placeholder="Ej: Historia, Letras, Sociología..."
                          value={st.carreraElectiva || ''}
                          onChange={(e) => handleUpdateMateria(m.id, 'carreraElectiva', e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {!esEleccionCBC && !esAreaTematica && !esMateriaMetodologicaEjercicio && !esEleccionProfesoradoCFG && !esEleccionCsEducacionCFE && !esOptativaArqueo && !esElectivaLibre && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                        {esSeminarioOTrabajo ? 'Título del Seminario / PST / Trabajo' : 'Nombre / Detalle adicional'}
                      </label>
                      <input
                        type="text"
                        placeholder={esSeminarioOTrabajo ? 'Nombre del seminario o PST' : 'Opcional (ej: Cátedra o tema)'}
                        value={st.customName || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'customName', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Código</label>
                      <input
                        type="text"
                        placeholder="Ej: 17001"
                        value={st.codigoOptativa || m.codigo || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'codigoOptativa', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                      />
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Parciales y Finales</p>
                    {estadoSituacion && (
                      <span className="text-xs font-black px-3 py-1 rounded-full bg-white border border-slate-300 text-slate-900">
                        {estadoSituacion}
                      </span>
                    )}
                  </div>

                  {redondeoAplicadoMsg && (
                    <p className="text-[11px] font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-3 py-1.5">
                      {redondeoAplicadoMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">1° Parcial</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.parcial1 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'parcial1', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">2° Parcial</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.parcial2 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'parcial2', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">3° Parcial / Recup.</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.parcial3 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'parcial3', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">1° Final</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.final1 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'final1', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">2° Final</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.final2 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'final2', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">3° Final</label>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        placeholder="-"
                        value={st.final3 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'final3', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold text-center"
                      />
                    </div>
                  </div>

                  {promParcialesCalculado && (
                    <p className="text-[11px] text-slate-600 font-semibold">
                      Promedio parciales registrados: <strong>{promParcialesCalculado}</strong>
                      {notaDefinitivaCalculada !== null ? ` · Nota sugerida: ${notaDefinitivaCalculada}` : ''}
                    </p>
                  )}

                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-rose-800 uppercase">Aplazos / Desaprobados registrados en el promedio</span>
                      <button
                        type="button"
                        onClick={() => {
                          const campoAplazos = esMateriaCBC ? 'aplazosCBC' : esMateriaCFG ? 'aplazosCFG' : 'aplazosCFO';
                          const actual = Array.isArray(st[campoAplazos]) ? st[campoAplazos] : [];
                          handleUpdateMateria(m.id, campoAplazos, [...actual, '2']);
                        }}
                        className="text-[11px] font-bold bg-rose-100 hover:bg-rose-200 text-rose-900 px-2.5 py-1 rounded-lg transition"
                      >
                        + Agregar aplazo
                      </button>
                    </div>
                    {aplazosArray.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {aplazosArray.map((apVal, idxAp) => (
                          <div key={idxAp} className="flex items-center gap-1 bg-white border border-rose-200 rounded-xl px-2 py-1">
                            <span className="text-[10px] font-bold text-rose-700">#{idxAp + 1}:</span>
                            <input
                              type="number"
                              min="0"
                              max="3.9"
                              step="0.5"
                              value={apVal}
                              onChange={(e) => {
                                const campoAplazos = esMateriaCBC ? 'aplazosCBC' : esMateriaCFG ? 'aplazosCFG' : 'aplazosCFO';
                                const copia = [...aplazosArray];
                                copia[idxAp] = e.target.value;
                                handleUpdateMateria(m.id, campoAplazos, copia);
                              }}
                              className="w-14 text-xs font-bold text-rose-900 text-center outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const campoAplazos = esMateriaCBC ? 'aplazosCBC' : esMateriaCFG ? 'aplazosCFG' : 'aplazosCFO';
                                const copia = aplazosArray.filter((_, i) => i !== idxAp);
                                handleUpdateMateria(m.id, campoAplazos, copia);
                              }}
                              className="text-xs text-slate-400 hover:text-rose-600 font-bold px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Datos de Cursada y Contactos Docentes</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Comisión / Horario</label>
                      <input
                        type="text"
                        placeholder="Ej: Com. 2 · Mié 17-21"
                        value={st.comision || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'comision', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Año</label>
                      <input
                        type="text"
                        placeholder="2026"
                        value={st.anioCursada || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'anioCursada', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Cuatrimestre</label>
                      <input
                        type="text"
                        placeholder="2° Cuatrimestre"
                        value={st.cuatrimestreCursada || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'cuatrimestreCursada', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Docente / Teórico</label>
                      <input
                        type="text"
                        placeholder="Nombre docente"
                        value={st.docenteTeorico || st.docente1 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'docenteTeorico', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Email docente</label>
                      <input
                        type="email"
                        placeholder="docente@filo.uba.ar"
                        value={st.emailTeorico || st.emailDocente1 || ''}
                        onChange={(e) => handleUpdateMateria(m.id, 'emailTeorico', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 gap-3 flex-wrap">
                <div>
                  {st.desdeCatalogoSeminarios && (
                    <button
                      type="button"
                      onClick={() => handleVaciarSeminarioEnLibreta(m.id)}
                      className="text-xs font-bold text-rose-700 hover:text-rose-900 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl transition"
                    >
                      Quitar seminario asignado
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDetailMateria(null)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showAvatarModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 my-auto max-h-[85vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-[#e7e2d8] pb-4 bg-white -mx-6 -mt-6 px-6 pt-6 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7 rounded-t-3xl">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-sky-800" />
                <div>
                  <h3 className="text-lg font-black text-slate-900">Elegí tu Avatar Puaner</h3>
                  <p className="text-[11px] text-slate-500">Figuras clave de la teoría y la etnografía</p>
                </div>
              </div>
              <button onClick={() => setShowAvatarModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AVATARES_ANTROPOLOGIA.map((av) => {
                const isSelected = avatarActual?.id === av.id;
                return (
                  <button
                    key={av.id}
                    onClick={() => handleCambiarAvatar(av)}
                    className={`flex flex-col items-center p-3 rounded-2xl border text-center transition gap-1.5 ${isSelected ? 'bg-sky-100 border-sky-500 ring-2 ring-sky-400 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-sky-50'}`}
                  >
                    {av.img ? (
                      <img src={av.img} alt={av.nombre} className="w-12 h-12 rounded-full object-cover border border-slate-300" />
                    ) : (
                      <span className="text-2xl">{av.emoji}</span>
                    )}
                    <span className="text-xs font-extrabold text-slate-900 leading-tight">{av.nombre}</span>
                    <span className="text-[10px] text-slate-500 leading-tight">{av.rol}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showSeminarioModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-auto max-h-[85vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-[#e7e2d8] pb-4 bg-white -mx-6 -mt-6 px-6 pt-6 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7 rounded-t-3xl">
              <div className="flex items-center gap-2"><Bookmark className="w-5 h-5 text-sky-800" /><h3 className="text-lg font-black text-slate-900">Oferta de Seminarios y PST</h3></div>
              <button onClick={() => setShowSeminarioModal(false)} className="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
            </div>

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
                <div className="p-6 text-center text-xs text-slate-400">
                  No hay seminarios disponibles para el filtro seleccionado.
                </div>
              ) : (
                seminariosFiltrados.map((s) => {
                  const codSemCard = s.codigo || buscarCodigoPorNombreYCatedra(s.nombre, s.docente) || '';
                  return (
                    <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${getClaseEtiquetaOrientacion(s.tipo)}`}>{getEtiquetaOrientacion(s.tipo)}</span>
                          {esSeminarioPst(s) && (
                            <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-200">
                              PST
                            </span>
                          )}
                          {codSemCard && (
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${getBadgeCodigoStyle('seminario')}`}>
                              CÓD. {codSemCard}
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
                      <button
                        onClick={() => handleAgregarSeminarioACursada(s)}
                        className="bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold px-3 py-2 rounded-lg transition shrink-0"
                      >
                        + Agregar
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {showDonateModal && (
        <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5 text-center my-auto max-h-[85vh] overflow-y-auto border border-sky-200">
            <div className="flex justify-end"><button onClick={() => setShowDonateModal(false)} className="text-slate-400 hover:text-slate-700 text-lg font-bold">✕</button></div>
            <div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner bg-sky-100 border border-sky-300"><Coffee className="w-7 h-7 text-sky-900" /></div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-black uppercase tracking-widest bg-sky-100 text-sky-900 px-3 py-0.5 rounded-full">Apoyo Independiente · Puan</span>
              <h3 className="text-xl font-black text-slate-900">Invitame un mate 🧉</h3>
              <p className="text-xs text-slate-600 leading-relaxed">Esta herramienta es gratuita para estudiantes de Antropología. Si te ayudó a organizar tu carrera, podés invitarme un mate o cafecito por Mercado Pago.</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
              <p className="text-[10px] uppercase font-bold text-slate-500">Alias Mercado Pago</p>
              <div className="flex items-center justify-between gap-2 bg-white border border-slate-300 rounded-xl px-3 py-2">
                <span className="text-sm font-black text-slate-800 tracking-wide select-all">{MP_ALIAS}</span>
                <button onClick={handleCopyAlias} className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg transition ${copiedAlias ? 'bg-emerald-600 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}>
                  {copiedAlias ? <><Check className="w-3.5 h-3.5" /> Copiado</> : <><Copy className="w-3.5 h-3.5" /> Copiar</>}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Titular: <strong>Juan Miguel Chang Toledo</strong></p>
            </div>
            <p className="text-[10px] text-slate-400">¡Gracias por bancar el proyecto y mucha suerte en las cursadas y finales! 🎓✨</p>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-white my-auto max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-sky-400" /><h3 className="text-base font-black">Compartir Avance en Historia</h3></div>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-white text-lg font-bold">✕</button>
            </div>
            <div className="flex justify-center bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <canvas ref={canvasRef} width={1080} height={1920} className="w-44 h-auto rounded-xl shadow-lg border border-slate-700/80" />
            </div>
            <button onClick={() => setQuoteIndex(prev => prev + 1)} className="w-full bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5" /> Cambiar frase antropológica ({quoteIndex % quotesList.length + 1}/{quotesList.length})
            </button>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button onClick={handleDownloadStory} className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-3 rounded-xl border border-slate-700 transition">
                <Download className="w-4 h-4 text-sky-400" /> Descargar PNG
              </button>
              <button onClick={handleNativeShare} className="flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition">
                <Share2 className="w-4 h-4" /> Compartir en IG
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
