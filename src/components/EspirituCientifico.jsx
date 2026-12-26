import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Square,
  Plus,
  Trash2,
  ArrowLeft,
  Clock,
  BookOpen,
  Edit3,
  FileText,
  RefreshCw,
  Sparkles,
  Award,
  BarChart3,
  X
} from 'lucide-react';

const CATEGORIAS = [
  {
    id: 'lectura',
    label: 'Lectura',
    parte: 'Raíces',
    color: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.7)',
    bgClass: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200',
    activeClass: 'bg-cyan-500 text-slate-950 border-cyan-200 shadow-lg shadow-cyan-500/30',
    icon: BookOpen
  },
  {
    id: 'apuntes',
    label: 'Apuntes',
    parte: 'Tronco',
    color: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.7)',
    bgClass: 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-200',
    activeClass: 'bg-fuchsia-500 text-slate-950 border-fuchsia-200 shadow-lg shadow-fuchsia-500/30',
    icon: Edit3
  },
  {
    id: 'resumenes',
    label: 'Resúmenes',
    parte: 'Copa',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.7)',
    bgClass: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
    activeClass: 'bg-amber-500 text-slate-950 border-amber-200 shadow-lg shadow-amber-500/30',
    icon: FileText
  },
  {
    id: 'repaso',
    label: 'Repaso',
    parte: 'Sinapsis',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.7)',
    bgClass: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
    activeClass: 'bg-emerald-500 text-slate-950 border-emerald-200 shadow-lg shadow-emerald-500/30',
    icon: RefreshCw
  }
];

const NIVELES_CEREBRO = [
  { minMin: 0, maxMin: 60, nivel: 1, nombre: 'Semilla Sináptica', frase: 'Las primeras raíces buscan luz en el texto.' },
  { minMin: 60, maxMin: 240, nivel: 2, nombre: 'Brote de Consciencia', frase: 'La savia eléctrica empieza a subir por el tronco.' },
  { minMin: 240, maxMin: 600, nivel: 3, nombre: 'Rizoma Conectado', frase: 'Las circunvoluciones se encienden entre autores.' },
  { minMin: 600, maxMin: 1200, nivel: 4, nombre: 'Árbol-Cerebro Floreciente', frase: 'Sinapsis densa: tu córtex puaner ya late con fuerza.' },
  { minMin: 1200, maxMin: 999999, nivel: 5, nombre: 'Espíritu Científico Expandido', frase: 'Obstáculo epistemológico superado. Red en plena combustión.' }
];

const STORAGE_KEY_FALLBACK = 'antropologia_espiritu_sesiones_v1';

const formatHMS = (totalSeconds) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
};

const formatHoras = (minutos) => {
  const m = Number(minutos) || 0;
  if (m < 60) return `${Math.round(m)} min`;
  return `${(m / 60).toFixed(1)} h`;
};

function ArbolCerebroVivo({
  porCategoria,
  totalMinutos,
  corriendo,
  categoriaActiva,
  reducirAnimacion
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    porCategoria,
    totalMinutos,
    corriendo,
    categoriaActiva,
    reducirAnimacion
  });

  useEffect(() => {
    stateRef.current = {
      porCategoria,
      totalMinutos,
      corriendo,
      categoriaActiva,
      reducirAnimacion
    };
  }, [porCategoria, totalMinutos, corriendo, categoriaActiva, reducirAnimacion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(260, rect.width);
      h = Math.max(280, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const coloresPorCat = {
      lectura: '#06b6d4',
      apuntes: '#d946ef',
      resumenes: '#f59e0b',
      repaso: '#10b981'
    };

    const particulas = [];
    const pulsos = [];
    const destellos = [];

    for (let i = 0; i < 42; i++) {
      particulas.push({
        x: Math.random(),
        y: Math.random(),
        r: 1 + Math.random() * 2.2,
        vy: -0.0005 - Math.random() * 0.0012,
        vx: (Math.random() - 0.5) * 0.0006,
        alpha: 0.25 + Math.random() * 0.65,
        color: ['#06b6d4', '#d946ef', '#f59e0b', '#10b981'][i % 4],
        phase: Math.random() * Math.PI * 2
      });
    }

    const spawnPulso = () => {
      const st = stateRef.current;
      const cats = ['lectura', 'apuntes', 'resumenes', 'repaso'];
      const cat = st.corriendo
        ? Math.random() < 0.55
          ? st.categoriaActiva
          : cats[Math.floor(Math.random() * 4)]
        : cats[Math.floor(Math.random() * 4)];

      // Nacen en la base/raíces y suben hacia la copa cerebral
      const startX = 0.2 + Math.random() * 0.6;
      const startY = 0.88 + Math.random() * 0.08;
      const targetX = 0.18 + Math.random() * 0.64;
      const targetY = 0.16 + Math.random() * 0.36;

      pulsos.push({
        x: startX,
        y: startY,
        sx: startX,
        sy: startY,
        cx: 0.45 + Math.random() * 0.1,
        cy: 0.56 + (Math.random() - 0.5) * 0.1,
        tx: targetX,
        ty: targetY,
        t: 0,
        speed: (st.corriendo ? 0.015 : 0.007) + Math.random() * 0.009,
        color: coloresPorCat[cat]
      });
    };

    let frame = 0;

    const render = () => {
      const st = stateRef.current;
      frame++;
      const tSec = frame * 0.016;
      ctx.clearRect(0, 0, w, h);

      // Partículas ambientales flotantes
      particulas.forEach((p) => {
        if (!st.reducirAnimacion) {
          p.y += p.vy * (st.corriendo ? 2.2 : 1);
          p.x += p.vx;
          if (p.y < -0.05) {
            p.y = 1.05;
            p.x = Math.random();
          }
          if (p.x < 0 || p.x > 1) p.vx *= -1;
        }
        const glow = 0.55 + Math.sin(tSec * 2 + p.phase) * 0.45;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * glow * (st.corriendo ? 1 : 0.65);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = st.corriendo ? 12 : 6;
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Pulsos eléctricos desde las raíces hacia la copa
      if (!st.reducirAnimacion && Math.random() < (st.corriendo ? 0.28 : 0.09) && pulsos.length < 26) {
        spawnPulso();
      }

      for (let i = pulsos.length - 1; i >= 0; i--) {
        const p = pulsos[i];
        p.t += p.speed;
        const u = 1 - p.t;
        const px = (u * u * p.sx + 2 * u * p.t * p.cx + p.t * p.t * p.tx) * w;
        const py = (u * u * p.sy + 2 * u * p.t * p.cy + p.t * p.t * p.ty) * h;

        ctx.beginPath();
        ctx.arc(px, py, st.corriendo ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        ctx.fill();

        if (p.t >= 1) {
          destellos.push({
            x: px,
            y: py,
            r: 2,
            alpha: 0.9,
            color: p.color
          });
          pulsos.splice(i, 1);
        }
      }

      // Destellos de sinapsis al llegar a la copa
      for (let i = destellos.length - 1; i >= 0; i--) {
        const d = destellos[i];
        d.r += 1.1;
        d.alpha -= 0.04;
        if (d.alpha <= 0) {
          destellos.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.strokeStyle = d.color;
        ctx.globalAlpha = d.alpha;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = d.color;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (!st.reducirAnimacion) {
        rafRef.current = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [reducirAnimacion]);

  const catActivaObj = CATEGORIAS.find((c) => c.id === categoriaActiva) || CATEGORIAS[0];
  const intensidad = Math.min(1, totalMinutos / 900);

  return (
    <div className="relative w-full h-[330px] sm:h-[370px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/90 flex items-center justify-center">
      {/* Aura psicodélica de fondo */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          !reducirAnimacion && corriendo ? 'animate-pulse' : ''
        }`}
        style={{
          background: `radial-gradient(circle at 50% 42%, ${catActivaObj.glow} 0%, rgba(168,85,247,0.18) 38%, rgba(2,6,23,0.92) 78%)`,
          opacity: corriendo ? 0.55 : 0.28 + intensidad * 0.2
        }}
      />

      {/* Ilustración principal (guardar en public/fondos/arbol-cerebro.jpg) */}
      <img
        src="/fondos/arbol-cerebro.jpg"
        alt="Árbol-Cerebro psicodélico"
        className={`relative z-0 w-full h-full object-cover object-center transition-transform duration-700 select-none ${
          !reducirAnimacion && corriendo ? 'animate-pulse' : ''
        }`}
        style={{
          transform: `scale(${1 + intensidad * 0.04})`,
          filter: corriendo
            ? 'saturate(1.35) contrast(1.08) brightness(1.08)'
            : `saturate(${0.95 + intensidad * 0.35}) brightness(${0.92 + intensidad * 0.14})`
        }}
      />

      {/* Oscurecimiento suave en bordes para integrar */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(2,6,23,0) 45%, rgba(2,6,23,0.72) 100%)'
        }}
      />

      {/* Capa eléctrica interactiva en tiempo real */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-20 pointer-events-none" />

      {/* Etiquetas discretas */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-semibold text-slate-200 z-30 pointer-events-none">
        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-700/80 backdrop-blur-sm">
          {corriendo ? `⚡ Sinapsis activa · ${catActivaObj.label}` : 'En reposo orgánico'}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-700/80 backdrop-blur-sm">
          {totalMinutos} min acumulados
        </span>
      </div>
    </div>
  );
}

export default function EspirituCientifico({
  materias = [],
  sesionesIniciales,
  userKey = 'invitado',
  onGuardarSesiones,
  onVolver
}) {
  const storageKey = `${STORAGE_KEY_FALLBACK}_${String(userKey || 'invitado').trim().toLowerCase()}`;

  const [sesiones, setSesiones] = useState(() => {
    if (Array.isArray(sesionesIniciales)) return sesionesIniciales;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    if (Array.isArray(sesionesIniciales)) {
      setSesiones(sesionesIniciales);
      try {
        localStorage.setItem(storageKey, JSON.stringify(sesionesIniciales));
      } catch (e) {}
      return;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      setSesiones(saved ? JSON.parse(saved) : []);
    } catch (e) {
      setSesiones([]);
    }
  }, [storageKey, sesionesIniciales]);

  const [materiaId, setMateriaId] = useState('general');
  const [categoriaActiva, setCategoriaActiva] = useState('lectura');
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);

  const [mostrarManual, setMostrarManual] = useState(false);
  const [manualMinutos, setManualMinutos] = useState('30');
  const [manualFecha, setManualFecha] = useState(() => new Date().toISOString().slice(0, 10));

  const [filtroRanking, setFiltroRanking] = useState('todas');
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [reducirAnimacion, setReducirAnimacion] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  const notificar = (txt) => {
    setAviso(txt);
    setTimeout(() => setAviso(''), 2800);
  };

  const persistir = (nuevas) => {
    setSesiones(nuevas);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nuevas));
    } catch (e) {}
    if (typeof onGuardarSesiones === 'function') {
      onGuardarSesiones(nuevas);
    }
  };

  const getInfoMateria = (id) => {
    if (!id || id === 'general') {
      return { id: 'general', name: 'Estudio general / Sin materia' };
    }
    const found = materias.find((m) => String(m.id) === String(id));
    return found
      ? { id: found.id, name: found.name || found.nombre || 'Materia' }
      : { id, name: 'Materia' };
  };

  const handleGuardarCronometro = () => {
    if (segundos < 10) {
      notificar('Sumá al menos 10 segundos para registrar la sesión.');
      return;
    }
    const minutos = Math.max(1, Math.round(segundos / 60));
    const mat = getInfoMateria(materiaId);
    const nueva = {
      id: `ses-${Date.now()}`,
      materiaId: mat.id,
      materiaNombre: mat.name,
      categoria: categoriaActiva,
      minutos,
      fecha: new Date().toISOString().slice(0, 10)
    };
    persistir([nueva, ...sesiones]);
    setCorriendo(false);
    setSegundos(0);
    notificar(`+${minutos} min guardados en ${mat.name}`);
  };

  const handleGuardarManual = (e) => {
    e.preventDefault();
    const mins = parseInt(manualMinutos, 10);
    if (isNaN(mins) || mins <= 0) {
      notificar('Ingresá un número válido de minutos.');
      return;
    }
    const mat = getInfoMateria(materiaId);
    const nueva = {
      id: `ses-${Date.now()}`,
      materiaId: mat.id,
      materiaNombre: mat.name,
      categoria: categoriaActiva,
      minutos: mins,
      fecha: manualFecha || new Date().toISOString().slice(0, 10)
    };
    persistir([nueva, ...sesiones]);
    setMostrarManual(false);
    notificar(`+${mins} min cargados en ${mat.name}`);
  };

  const handleEliminar = (id) => {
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

    const nivel =
      NIVELES_CEREBRO.find((n) => totalMinutos >= n.minMin && totalMinutos < n.maxMin) ||
      NIVELES_CEREBRO[NIVELES_CEREBRO.length - 1];

    const cursandoIds = new Set(
      materias.filter((m) => m.estado === 'cursando').map((m) => String(m.id))
    );

    let ranking = Object.values(porMateria);
    if (filtroRanking === 'cursando' && cursandoIds.size > 0) {
      ranking = ranking.filter((r) => cursandoIds.has(String(r.materiaId)));
    }
    ranking.sort((a, b) => b.total - a.total);

    return {
      totalMinutos,
      porCategoria,
      nivel,
      ranking,
      maxMin: ranking[0]?.total || 1
    };
  }, [sesiones, materias, filtroRanking]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-14">
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onVolver && (
              <button
                type="button"
                onClick={onVolver}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Volver
              </button>
            )}
            <h1 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300">
              <Sparkles className="w-5 h-5 text-fuchsia-400" />
              Formación del espíritu científico
            </h1>
          </div>

          <label className="flex items-center gap-2 text-[11px] text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={reducirAnimacion}
              onChange={(e) => setReducirAnimacion(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900"
            />
            Calma visual
          </label>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {aviso && (
          <div className="bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 px-4 py-2 rounded-xl text-xs font-bold">
            {aviso}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Árbol-Cerebro ilustrado + capa eléctrica */}
          <div className="lg:col-span-6 bg-slate-900/75 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-col gap-3 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40">
                <Award className="w-3.5 h-3.5" /> Nv. {stats.nivel.nivel} · {stats.nivel.nombre}
              </span>
              <span className="text-xs font-black text-white">
                {formatHoras(stats.totalMinutos)}
              </span>
            </div>

            <ArbolCerebroVivo
              porCategoria={stats.porCategoria}
              totalMinutos={stats.totalMinutos}
              corriendo={corriendo}
              categoriaActiva={categoriaActiva}
              reducirAnimacion={reducirAnimacion}
            />

            <p className="text-xs text-slate-400 text-center">{stats.nivel.frase}</p>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {CATEGORIAS.map((cat) => (
                <div key={cat.id} className="bg-slate-950/70 border border-slate-800 rounded-xl p-2 text-center">
                  <span className="block w-2 h-2 rounded-full mx-auto mb-1" style={{ backgroundColor: cat.color }} />
                  <p className="text-[10px] text-slate-400 font-semibold">{cat.label}</p>
                  <p className="text-xs font-black text-white">{formatHoras(stats.porCategoria[cat.id])}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Flujo único de estudio */}
          <div className="lg:col-span-6 bg-slate-900/75 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black uppercase tracking-wide flex items-center gap-2 text-cyan-300">
                  <Clock className="w-4 h-4" /> Sesión actual
                </h2>
                <button
                  type="button"
                  onClick={() => setMostrarManual((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 transition"
                >
                  {mostrarManual ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {mostrarManual ? 'Cerrar' : 'Cargar tiempo'}
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Materia
                </label>
                <select
                  value={materiaId}
                  onChange={(e) => setMateriaId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-100 outline-none focus:border-cyan-400"
                >
                  <option value="general">Estudio general / Sin materia</option>
                  {materias.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || m.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {CATEGORIAS.map((cat) => {
                  const Icon = cat.icon;
                  const activo = categoriaActiva === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoriaActiva(cat.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                        activo ? cat.activeClass : `${cat.bgClass} hover:opacity-90`
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="leading-tight">
                        <p className="text-xs font-black">{cat.label}</p>
                        <p className={`text-[10px] ${activo ? 'text-slate-900/80' : 'text-slate-400'}`}>
                          {cat.parte}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {mostrarManual ? (
                <form
                  onSubmit={handleGuardarManual}
                  className="bg-slate-950/90 border border-slate-700 rounded-2xl p-4 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                        Minutos
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="1440"
                        value={manualMinutos}
                        onChange={(e) => setManualMinutos(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                        Fecha
                      </label>
                      <input
                        type="date"
                        value={manualFecha}
                        onChange={(e) => setManualFecha(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {[30, 60, 120].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setManualMinutos(String(m))}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300"
                        >
                          +{m >= 60 ? `${m / 60}h` : `${m}m`}
                        </button>
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-black transition"
                    >
                      Guardar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center py-6 bg-slate-950/85 border border-slate-800 rounded-2xl">
                  <span className="text-5xl sm:text-6xl font-mono font-black tracking-wider text-white">
                    {formatHMS(segundos)}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {corriendo ? 'Alimentando el árbol-cerebro...' : 'Listo para iniciar'}
                  </p>
                </div>
              )}
            </div>

            {!mostrarManual && (
              <div className="flex items-center gap-2.5 pt-1">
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
                  <Square className="w-4 h-4 fill-slate-950" /> Guardar
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Comparativa por materia */}
        <section className="bg-slate-900/75 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black uppercase tracking-wide flex items-center gap-2 text-amber-300">
              <BarChart3 className="w-4 h-4" /> Horas por materia
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setFiltroRanking('todas')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    filtroRanking === 'todas' ? 'bg-slate-800 text-white' : 'text-slate-400'
                  }`}
                >
                  Todas
                </button>
                <button
                  type="button"
                  onClick={() => setFiltroRanking('cursando')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    filtroRanking === 'cursando' ? 'bg-slate-800 text-white' : 'text-slate-400'
                  }`}
                >
                  Cursando
                </button>
              </div>
              {sesiones.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMostrarHistorial((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 border border-slate-700"
                >
                  {mostrarHistorial ? 'Ocultar historial' : `Historial (${sesiones.length})`}
                </button>
              )}
            </div>
          </div>

          {stats.ranking.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              Sin sesiones registradas todavía.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.ranking.slice(0, 6).map((item, idx) => {
                const ancho = Math.max(5, Math.round((item.total / stats.maxMin) * 100));
                return (
                  <div key={item.materiaId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-slate-200 truncate">
                        {idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : idx === 2 ? '🥉 ' : ''}
                        {item.materiaNombre}
                      </span>
                      <span className="font-black text-white shrink-0">{formatHoras(item.total)}</span>
                    </div>
                    <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div className="h-full flex" style={{ width: `${ancho}%` }}>
                        {item.lectura > 0 && (
                          <div className="h-full bg-cyan-400" style={{ width: `${(item.lectura / item.total) * 100}%` }} />
                        )}
                        {item.apuntes > 0 && (
                          <div className="h-full bg-fuchsia-400" style={{ width: `${(item.apuntes / item.total) * 100}%` }} />
                        )}
                        {item.resumenes > 0 && (
                          <div className="h-full bg-amber-400" style={{ width: `${(item.resumenes / item.total) * 100}%` }} />
                        )}
                        {item.repaso > 0 && (
                          <div className="h-full bg-emerald-400" style={{ width: `${(item.repaso / item.total) * 100}%` }} />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {mostrarHistorial && sesiones.length > 0 && (
            <div className="pt-3 border-t border-slate-800 divide-y divide-slate-800 max-h-56 overflow-y-auto pr-1">
              {sesiones.slice(0, 25).map((s) => {
                const cat = CATEGORIAS.find((c) => c.id === s.categoria) || CATEGORIAS[0];
                return (
                  <div key={s.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="font-semibold text-slate-200 truncate">{s.materiaNombre}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">{cat.label} · {s.fecha}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-white">{formatHoras(s.minutos)}</span>
                      <button
                        type="button"
                        onClick={() => handleEliminar(s.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
