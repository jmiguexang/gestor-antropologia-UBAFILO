import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  Square,
  Plus,
  Trash2,
  ArrowLeft,
  Clock,
  BookOpen,
  FileText,
  Layers,
  RotateCcw,
  Sparkles,
  Award,
  BarChart3
} from 'lucide-react';

const CATEGORIAS = [
  {
    id: 'lectura',
    label: 'Lectura',
    desc: 'Bibliografía, etnografías, subrayado',
    color: '#06b6d4', // cian
    bgClass: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200',
    activeClass: 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-lg shadow-cyan-500/30',
    barClass: 'bg-cyan-400',
    icon: BookOpen
  },
  {
    id: 'apuntes',
    label: 'Apuntes',
    desc: 'Teóricos, prácticos, desgrabación',
    color: '#d946ef', // magenta/fucsia
    bgClass: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200',
    activeClass: 'bg-fuchsia-500 text-slate-950 border-fuchsia-300 shadow-lg shadow-fuchsia-500/30',
    barClass: 'bg-fuchsia-400',
    icon: FileText
  },
  {
    id: 'resumenes',
    label: 'Resúmenes',
    desc: 'Cuadros, fichas de autores, mapas',
    color: '#f59e0b', // ámbar/dorado
    bgClass: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
    activeClass: 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/30',
    barClass: 'bg-amber-400',
    icon: Layers
  },
  {
    id: 'repaso',
    label: 'Repaso',
    desc: 'Autoevaluación, simulacro de oral',
    color: '#10b981', // esmeralda
    bgClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    activeClass: 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-500/30',
    barClass: 'bg-emerald-400',
    icon: RotateCcw
  }
];

const NIVELES_CEREBRO = [
  { minHoras: 0, maxHoras: 5, nombre: 'Neurona Dormida', frase: 'Calentando el mate y abriendo el primer PDF...' },
  { minHoras: 5, maxHoras: 15, nombre: 'Sinapsis Activa', frase: 'Las ideas empiezan a conectar en el córtex puaner.' },
  { minHoras: 15, maxHoras: 35, nombre: 'Campo Etnográfico', frase: 'Observación participante en pleno desarrollo.' },
  { minHoras: 35, maxHoras: 70, nombre: 'Mente Puaner', frase: 'Ya citás a Bachelard y Geertz casi sin mirar el apunte.' },
  { minHoras: 70, maxHoras: 9999, nombre: 'Espíritu Científico Pleno', frase: 'Modo psicodélico desbloqueado. Superaste el obstáculo epistemológico.' }
];

const STORAGE_KEY_FALLBACK = 'antropologia_espiritu_sesiones_v1';

const formatHMS = (totalSeconds) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
};

const formatHoras = (minutos) => {
  const h = minutos / 60;
  if (h < 1) return `${Math.round(minutos)} min`;
  return `${h.toFixed(1)} h`;
};

function CerebroPsicodelico({ horasTotales, porCategoria, reducirAnimacion }) {
  const totalMin = Object.values(porCategoria).reduce((a, b) => a + b, 0);
  const safeTotal = Math.max(totalMin, 1);

  const intensidad = Math.min(1, horasTotales / 70);
  const scale = 0.88 + intensidad * 0.22; // crece suavemente de 0.88 a 1.10
  const glowStd = 3 + intensidad * 14;

  const pctLectura = porCategoria.lectura / safeTotal;
  const pctApuntes = porCategoria.apuntes / safeTotal;
  const pctResumenes = porCategoria.resumenes / safeTotal;
  const pctRepaso = porCategoria.repaso / safeTotal;

  const colorOpacity = (pct) => (totalMin === 0 ? 0.16 : Math.min(0.95, 0.22 + pct * 1.4));

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      {!reducirAnimacion && horasTotales > 0 && (
        <div
          className="absolute w-56 h-56 rounded-full blur-3xl opacity-45 pointer-events-none transition-all duration-1000"
          style={{
            background: `conic-gradient(from 0deg, #06b6d4 ${pctLectura * 360}deg, #d946ef ${
              (pctLectura + pctApuntes) * 360
            }deg, #f59e0b ${(pctLectura + pctApuntes + pctResumenes) * 360}deg, #10b981 360deg)`
          }}
        />
      )}

      <svg
        viewBox="0 0 260 220"
        className={`w-60 h-52 relative z-10 transition-transform duration-700 ${
          !reducirAnimacion && horasTotales >= 15 ? 'animate-pulse' : ''
        }`}
        style={{ transform: `scale(${scale})` }}
      >
        <defs>
          <filter id="brainGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={glowStd} result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="psyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity={colorOpacity(pctLectura)} />
            <stop offset="35%" stopColor="#d946ef" stopOpacity={colorOpacity(pctApuntes)} />
            <stop offset="70%" stopColor="#f59e0b" stopOpacity={colorOpacity(pctResumenes)} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={colorOpacity(pctRepaso)} />
          </linearGradient>
        </defs>

        <g filter={horasTotales > 0 ? 'url(#brainGlow)' : undefined}>
          {/* Lóbulo frontal / Lectura (Cian) */}
          <path
            d="M42 118 C28 96, 40 58, 76 48 C96 32, 126 30, 134 52 C136 74, 118 98, 92 106 C72 112, 54 126, 42 118 Z"
            fill="#06b6d4"
            fillOpacity={colorOpacity(pctLectura)}
            stroke="#67e8f9"
            strokeWidth="2.5"
          />

          {/* Lóbulo parietal / Apuntes (Magenta) */}
          <path
            d="M134 52 C152 28, 194 34, 212 62 C226 84, 216 108, 194 114 C172 120, 148 104, 134 90 C128 78, 128 62, 134 52 Z"
            fill="#d946ef"
            fillOpacity={colorOpacity(pctApuntes)}
            stroke="#f0abfc"
            strokeWidth="2.5"
          />

          {/* Lóbulo temporal / Resúmenes (Ámbar) */}
          <path
            d="M52 122 C70 108, 108 108, 128 122 C136 138, 122 162, 92 162 C64 162, 42 142, 52 122 Z"
            fill="#f59e0b"
            fillOpacity={colorOpacity(pctResumenes)}
            stroke="#fde68a"
            strokeWidth="2.5"
          />

          {/* Lóbulo occipital & cerebelo / Repaso (Esmeralda) */}
          <path
            d="M132 120 C156 104, 196 108, 212 128 C222 146, 204 170, 174 170 C148 170, 126 150, 132 120 Z"
            fill="#10b981"
            fillOpacity={colorOpacity(pctRepaso)}
            stroke="#6ee7b7"
            strokeWidth="2.5"
          />

          {/* Tallo / Base */}
          <path
            d="M118 164 C118 184, 124 198, 132 204 C140 198, 146 184, 146 164"
            fill="url(#psyGrad)"
            stroke="#e2e8f0"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Pliegues / Sinapsis psicodélicas */}
          <path
            d="M66 76 C84 68, 98 84, 114 74 M150 64 C166 56, 184 72, 198 66 M78 134 C94 126, 106 142, 118 136 M152 138 C168 126, 184 144, 198 136"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Nodos sinápticos según avance */}
          {horasTotales >= 1 && <circle cx="88" cy="76" r="4" fill="#ecfeff" />}
          {horasTotales >= 5 && <circle cx="174" cy="70" r="4.5" fill="#fdf4ff" />}
          {horasTotales >= 15 && <circle cx="96" cy="138" r="4.5" fill="#fffbeb" />}
          {horasTotales >= 35 && <circle cx="174" cy="142" r="5" fill="#ecfdf5" />}
          {horasTotales >= 70 && (
            <>
              <circle cx="132" cy="96" r="6" fill="#ffffff" />
              <circle cx="52" cy="92" r="3.5" fill="#67e8f9" />
              <circle cx="206" cy="96" r="3.5" fill="#f0abfc" />
            </>
          )}
        </g>
      </svg>
    </div>
  );
}

export default function EspirituCientifico({
  materias = [],
  sesionesIniciales,
  onGuardarSesiones,
  onVolver
}) {
  const [sesiones, setSesiones] = useState(() => {
    if (Array.isArray(sesionesIniciales)) return sesionesIniciales;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FALLBACK);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // Estado del cronómetro
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [categoriaActiva, setCategoriaActiva] = useState('lectura');
  const [materiaSeleccionadaId, setMateriaSeleccionadaId] = useState('general');

  // Carga manual rápida
  const [manualMinutos, setManualMinutos] = useState('30');
  const [manualCategoria, setManualCategoria] = useState('lectura');
  const [manualMateriaId, setManualMateriaId] = useState('general');
  const [manualFecha, setManualFecha] = useState(() => new Date().toISOString().slice(0, 10));

  // UI
  const [filtroRanking, setFiltroRanking] = useState('todas'); // 'todas' | 'cursando'
  const [reducirAnimacion, setReducirAnimacion] = useState(false);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => {
      setSegundos((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const persistir = (nuevasSesiones) => {
    setSesiones(nuevasSesiones);
    try {
      localStorage.setItem(STORAGE_KEY_FALLBACK, JSON.stringify(nuevasSesiones));
    } catch (e) {}
    if (typeof onGuardarSesiones === 'function') {
      onGuardarSesiones(nuevasSesiones);
    }
  };

  const mostrarAviso = (txt) => {
    setMensaje(txt);
    setTimeout(() => setMensaje(''), 3000);
  };

  const obtenerInfoMateria = (matId) => {
    if (!matId || matId === 'general') {
      return { id: 'general', name: 'Estudio general / Sin materia' };
    }
    const found = materias.find((m) => String(m.id) === String(matId));
    return found
      ? { id: found.id, name: found.name || found.nombre || 'Materia' }
      : { id: matId, name: 'Materia' };
  };

  const handleGuardarCronometro = () => {
    if (segundos < 60) {
      mostrarAviso('Esperá al menos 1 minuto para guardar la sesión.');
      return;
    }
    const minutos = Math.round(segundos / 60);
    const matInfo = obtenerInfoMateria(materiaSeleccionadaId);
    const nueva = {
      id: `ses-${Date.now()}`,
      materiaId: matInfo.id,
      materiaNombre: matInfo.name,
      categoria: categoriaActiva,
      minutos,
      fecha: new Date().toISOString().slice(0, 10)
    };
    persistir([nueva, ...sesiones]);
    setCorriendo(false);
    setSegundos(0);
    mostrarAviso(`¡Sesión guardada! +${minutos} min de ${categoriaActiva}`);
  };

  const handleAgregarManual = (e) => {
    e.preventDefault();
    const mins = parseInt(manualMinutos, 10);
    if (isNaN(mins) || mins <= 0) {
      mostrarAviso('Ingresá una cantidad válida de minutos.');
      return;
    }
    const matInfo = obtenerInfoMateria(manualMateriaId);
    const nueva = {
      id: `ses-${Date.now()}`,
      materiaId: matInfo.id,
      materiaNombre: matInfo.name,
      categoria: manualCategoria,
      minutos: mins,
      fecha: manualFecha || new Date().toISOString().slice(0, 10)
    };
    persistir([nueva, ...sesiones]);
    mostrarAviso(`¡Carga manual agregada! +${mins} min`);
  };

  const handleEliminarSesion = (id) => {
    persistir(sesiones.filter((s) => s.id !== id));
  };

  const stats = useMemo(() => {
    const porCategoria = { lectura: 0, apuntes: 0, resumenes: 0, repaso: 0 };
    const porMateria = {};
    let totalMinutos = 0;

    sesiones.forEach((s) => {
      const m = Number(s.minutos) || 0;
      totalMinutos += m;
      if (porCategoria[s.categoria] !== undefined) {
        porCategoria[s.categoria] += m;
      }
      const key = s.materiaId || 'general';
      if (!porMateria[key]) {
        porMateria[key] = {
          materiaId: key,
          materiaNombre: s.materiaNombre || 'Estudio general / Sin materia',
          total: 0,
          lectura: 0,
          apuntes: 0,
          resumenes: 0,
          repaso: 0
        };
      }
      porMateria[key].total += m;
      if (porMateria[key][s.categoria] !== undefined) {
        porMateria[key][s.categoria] += m;
      }
    });

    const horasTotales = totalMinutos / 60;
    const nivel =
      NIVELES_CEREBRO.find((n) => horasTotales >= n.minHoras && horasTotales < n.maxHoras) ||
      NIVELES_CEREBRO[NIVELES_CEREBRO.length - 1];

    const cursandoIds = new Set(
      materias.filter((m) => m.estado === 'cursando').map((m) => String(m.id))
    );

    let ranking = Object.values(porMateria);
    if (filtroRanking === 'cursando' && cursandoIds.size > 0) {
      ranking = ranking.filter((item) => cursandoIds.has(String(item.materiaId)));
    }
    ranking.sort((a, b) => b.total - a.total);

    return {
      totalMinutos,
      horasTotales,
      porCategoria,
      nivel,
      ranking,
      maxMinMateria: ranking[0]?.total || 1
    };
  }, [sesiones, materias, filtroRanking]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onVolver && (
              <button
                type="button"
                onClick={onVolver}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Volver al gestor
              </button>
            )}
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300">
                <Sparkles className="w-5 h-5 text-fuchsia-400" />
                Formación del espíritu científico
              </h1>
              <p className="text-[11px] text-slate-400">
                Cronómetro de estudio, evolución cerebral y comparativa por materia
              </p>
            </div>
          </div>

          <label className="flex items-center gap-2 text-[11px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={reducirAnimacion}
              onChange={(e) => setReducirAnimacion(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900"
            />
            Reducir animaciones
          </label>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {mensaje && (
          <div className="bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold">
            {mensaje}
          </div>
        )}

        {/* Fila principal: Cerebro psicodélico + Cronómetro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cerebro evolutivo */}
          <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Estado del córtex
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40">
                <Award className="w-3 h-3" /> {stats.nivel.nombre}
              </span>
            </div>

            <CerebroPsicodelico
              horasTotales={stats.horasTotales}
              porCategoria={stats.porCategoria}
              reducirAnimacion={reducirAnimacion}
            />

            <div className="text-center space-y-1">
              <p className="text-3xl font-black tracking-tight text-white">
                {stats.horasTotales.toFixed(1)} <span className="text-base font-bold text-slate-400">hs acumuladas</span>
              </p>
              <p className="text-xs text-slate-400">{stats.nivel.frase}</p>
            </div>

            {/* Leyenda de 4 categorías */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-800">
              {CATEGORIAS.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    {cat.label}
                  </span>
                  <span className="font-bold text-white">{formatHoras(stats.porCategoria[cat.id])}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cronómetro + Carga manual */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wide flex items-center gap-2 text-cyan-300">
                  <Clock className="w-4 h-4" /> Cronómetro de estudio
                </h2>
                <span className="text-[11px] font-bold text-slate-400">
                  {corriendo ? 'En curso...' : 'En pausa'}
                </span>
              </div>

              <div className="text-center py-4 bg-slate-950/80 border border-slate-800 rounded-2xl">
                <span className="text-5xl sm:text-6xl font-mono font-black tracking-wider text-white">
                  {formatHMS(segundos)}
                </span>
              </div>

              {/* Selector de materia */}
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  ¿Qué materia estás estudiando?
                </label>
                <select
                  value={materiaSeleccionadaId}
                  onChange={(e) => setMateriaSeleccionadaId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-100 outline-none focus:border-cyan-400"
                >
                  <option value="general">Estudio general / Sin materia</option>
                  {materias.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selector de tipo de sesión */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CATEGORIAS.map((cat) => {
                  const Icon = cat.icon;
                  const activo = categoriaActiva === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoriaActiva(cat.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        activo ? cat.activeClass : cat.bgClass + ' hover:opacity-90'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Controles Play / Pausa / Guardar */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {!corriendo ? (
                  <button
                    type="button"
                    onClick={() => setCorriendo(true)}
                    className="flex-1 flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-3 rounded-xl transition"
                  >
                    <Play className="w-4 h-4 fill-slate-950" /> Iniciar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCorriendo(false)}
                    className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs py-3 rounded-xl transition"
                  >
                    <Pause className="w-4 h-4 fill-slate-950" /> Pausar
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleGuardarCronometro}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-3 rounded-xl transition"
                >
                  <Square className="w-4 h-4 fill-slate-950" /> Guardar sesión
                </button>
              </div>
            </div>

            {/* Carga manual rápida */}
            <form
              onSubmit={handleAgregarManual}
              className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-3"
            >
              <h3 className="text-xs font-black uppercase tracking-wide text-slate-300 flex items-center gap-2">
                <Plus className="w-4 h-4 text-fuchsia-400" /> Carga manual rápida
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <select
                  value={manualMateriaId}
                  onChange={(e) => setManualMateriaId(e.target.value)}
                  className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  <option value="general">Estudio general / Sin materia</option>
                  {materias.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.nombre}
                    </option>
                  ))}
                </select>
                <select
                  value={manualCategoria}
                  onChange={(e) => setManualCategoria(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  placeholder="Minutos"
                  value={manualMinutos}
                  onChange={(e) => setManualMinutos(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[30, 60, 120].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setManualMinutos(String(m))}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 border border-slate-700"
                    >
                      +{m >= 60 ? `${m / 60}h` : `${m}m`}
                    </button>
                  ))}
                  <input
                    type="date"
                    value={manualFecha}
                    onChange={(e) => setManualFecha(e.target.value)}
                    className="ml-2 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-black transition"
                >
                  Sumar horas
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Comparativa / Ranking por materia */}
        <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wide flex items-center gap-2 text-amber-300">
                <BarChart3 className="w-4 h-4" /> Comparativa de horas por materia
              </h2>
              <p className="text-[11px] text-slate-400">
                Cada barra apila Lectura (cian), Apuntes (magenta), Resúmenes (ámbar) y Repaso (esmeralda)
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setFiltroRanking('todas')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  filtroRanking === 'todas' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setFiltroRanking('cursando')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  filtroRanking === 'cursando' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Solo cursando
              </button>
            </div>
          </div>

          {stats.ranking.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Todavía no registraste sesiones de estudio. Iniciá el cronómetro o cargá minutos manualmente arriba.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.ranking.map((item, idx) => {
                const anchoTotal = Math.max(4, Math.round((item.total / stats.maxMinMateria) * 100));
                return (
                  <div key={item.materiaId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-slate-200 truncate">
                        {idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : idx === 2 ? '🥉 ' : ''}
                        {item.materiaNombre}
                      </span>
                      <span className="font-black text-white shrink-0">{formatHoras(item.total)}</span>
                    </div>
                    <div className="h-3.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full flex" style={{ width: `${anchoTotal}%` }}>
                        {item.lectura > 0 && (
                          <div
                            className="h-full bg-cyan-400"
                            style={{ width: `${(item.lectura / item.total) * 100}%` }}
                            title={`Lectura: ${formatHoras(item.lectura)}`}
                          />
                        )}
                        {item.apuntes > 0 && (
                          <div
                            className="h-full bg-fuchsia-400"
                            style={{ width: `${(item.apuntes / item.total) * 100}%` }}
                            title={`Apuntes: ${formatHoras(item.apuntes)}`}
                          />
                        )}
                        {item.resumenes > 0 && (
                          <div
                            className="h-full bg-amber-400"
                            style={{ width: `${(item.resumenes / item.total) * 100}%` }}
                            title={`Resúmenes: ${formatHoras(item.resumenes)}`}
                          />
                        )}
                        {item.repaso > 0 && (
                          <div
                            className="h-full bg-emerald-400"
                            style={{ width: `${(item.repaso / item.total) * 100}%` }}
                            title={`Repaso: ${formatHoras(item.repaso)}`}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Historial reciente */}
        {sesiones.length > 0 && (
          <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wide text-slate-300">
              Historial reciente ({sesiones.length})
            </h2>
            <div className="divide-y divide-slate-800 max-h-64 overflow-y-auto pr-1">
              {sesiones.slice(0, 20).map((s) => {
                const cat = CATEGORIAS.find((c) => c.id === s.categoria) || CATEGORIAS[0];
                return (
                  <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-200 truncate">{s.materiaNombre}</p>
                        <p className="text-[10px] text-slate-400">
                          {cat.label} · {s.fecha}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-black text-white">{formatHoras(s.minutos)}</span>
                      <button
                        type="button"
                        onClick={() => handleEliminarSesion(s.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition"
                        title="Eliminar sesión"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
