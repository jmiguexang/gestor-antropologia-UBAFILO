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
    glow: 'rgba(6, 182, 212, 0.65)',
    bgClass: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200',
    activeClass: 'bg-cyan-500 text-slate-950 border-cyan-200 shadow-lg shadow-cyan-500/30',
    barClass: 'bg-cyan-400',
    icon: BookOpen
  },
  {
    id: 'apuntes',
    label: 'Apuntes',
    parte: 'Tronco',
    color: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.65)',
    bgClass: 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-200',
    activeClass: 'bg-fuchsia-500 text-slate-950 border-fuchsia-200 shadow-lg shadow-fuchsia-500/30',
    barClass: 'bg-fuchsia-400',
    icon: Edit3
  },
  {
    id: 'resumenes',
    label: 'Resúmenes',
    parte: 'Copa',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.65)',
    bgClass: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
    activeClass: 'bg-amber-500 text-slate-950 border-amber-200 shadow-lg shadow-amber-500/30',
    barClass: 'bg-amber-400',
    icon: FileText
  },
  {
    id: 'repaso',
    label: 'Repaso',
    parte: 'Sinapsis',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.65)',
    bgClass: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200',
    activeClass: 'bg-emerald-500 text-slate-950 border-emerald-200 shadow-lg shadow-emerald-500/30',
    barClass: 'bg-emerald-400',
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

function ArbolCerebroCanvas({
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

    // Precalcular nodos del árbol-cerebro en coordenadas normalizadas (-1..1)
    const raíces = [];
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const spread = (t - 0.5) * 2.1;
      raíces.push({
        spread,
        depth: 0.45 + Math.abs(Math.sin(i * 1.9)) * 0.45,
        curve: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        sub: i % 2 === 0
      });
    }

    const ramas = [];
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const angleBase = -Math.PI / 2 + side * (0.22 + (Math.floor(i / 2) / 11) * 1.15);
      ramas.push({
        side,
        angle: angleBase,
        len: 0.42 + Math.abs(Math.cos(i * 2.3)) * 0.48,
        bend: side * (0.14 + (i % 3) * 0.08),
        colorIdx: i % 4
      });
    }

    // Nodos sinápticos dentro de la copa cerebral (dos hemisferios)
    const nodos = [];
    for (let i = 0; i < 48; i++) {
      const side = i < 24 ? -1 : 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random());
      const nx = side * 0.42 + Math.cos(a) * r * 0.46;
      const ny = -0.15 + Math.sin(a) * r * 0.52;
      nodos.push({
        nx,
        ny,
        side,
        cat: ['lectura', 'apuntes', 'resumenes', 'repaso'][i % 4],
        r: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Conexiones entre nodos cercanos del mismo hemisferio + cuerpo calloso
    const enlaces = [];
    for (let i = 0; i < nodos.length; i++) {
      for (let j = i + 1; j < nodos.length; j++) {
        const dx = nodos[i].nx - nodos[j].nx;
        const dy = nodos[i].ny - nodos[j].ny;
        const d = Math.hypot(dx, dy);
        if ((nodos[i].side === nodos[j].side && d < 0.34) || (nodos[i].side !== nodos[j].side && Math.abs(nodos[i].nx) < 0.2 && d < 0.28)) {
          enlaces.push({ a: i, b: j, len: d });
        }
      }
    }

    const pulsos = [];
    const destellos = [];
    const coloresPorCat = {
      lectura: '#06b6d4',
      apuntes: '#d946ef',
      resumenes: '#f59e0b',
      repaso: '#10b981'
    };

    const spawnPulso = (catForzado) => {
      const st = stateRef.current;
      const cats = ['lectura', 'apuntes', 'resumenes', 'repaso'];
      const cat = catForzado || (st.corriendo ? (Math.random() < 0.55 ? st.categoriaActiva : cats[Math.floor(Math.random() * 4)]) : cats[Math.floor(Math.random() * 4)]);
      const enlace = enlaces[Math.floor(Math.random() * enlaces.length)];
      if (!enlace) return;
      const invert = Math.random() < 0.5;
      pulsos.push({
        from: invert ? enlace.b : enlace.a,
        to: invert ? enlace.a : enlace.b,
        t: 0,
        speed: (st.corriendo ? 0.028 : 0.014) + Math.random() * 0.018,
        color: coloresPorCat[cat]
      });
    };

    let frame = 0;

    const drawBrainPath = (ctx, rx, ry) => {
      ctx.beginPath();
      // Contorno orgánico de dos hemisferios cerebrales
      ctx.moveTo(0, -ry * 0.88);
      ctx.bezierCurveTo(-rx * 0.35, -ry * 1.12, -rx * 0.92, -ry * 0.88, -rx * 0.98, -ry * 0.35);
      ctx.bezierCurveTo(-rx * 1.12, ry * 0.12, -rx * 0.92, ry * 0.68, -rx * 0.42, ry * 0.72);
      ctx.bezierCurveTo(-rx * 0.18, ry * 0.74, -rx * 0.08, ry * 0.58, 0, ry * 0.52);
      ctx.bezierCurveTo(rx * 0.08, ry * 0.58, rx * 0.18, ry * 0.74, rx * 0.42, ry * 0.72);
      ctx.bezierCurveTo(rx * 0.92, ry * 0.68, rx * 1.12, ry * 0.12, rx * 0.98, -ry * 0.35);
      ctx.bezierCurveTo(rx * 0.92, -ry * 0.88, rx * 0.35, -ry * 1.12, 0, -ry * 0.88);
      ctx.closePath();
    };

    const render = () => {
      const st = stateRef.current;
      frame++;
      const tSec = frame * 0.016;
      const intensidad = Math.min(1, st.totalMinutos / 900);
      const speedMult = st.reducirAnimacion ? 0.15 : st.corriendo ? 1.5 : 0.9;
      const beat = st.reducirAnimacion ? 1 : 1 + Math.sin(tSec * (st.corriendo ? 3.2 : 1.7)) * (0.018 + intensidad * 0.02);

      ctx.clearRect(0, 0, w, h);

      // Fondo radial profundo
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.4, 12, w * 0.5, h * 0.45, Math.max(w, h) * 0.68);
      bg.addColorStop(0, 'rgba(30, 27, 75, 0.55)');
      bg.addColorStop(0.5, 'rgba(15, 23, 42, 0.25)');
      bg.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const crownY = h * 0.39;
      const trunkBaseY = h * 0.76;
      const rx = Math.min(w * 0.37, 155) * (0.94 + intensidad * 0.12);
      const ry = Math.min(h * 0.29, 118) * (0.94 + intensidad * 0.12);

      // Aura psicodélica detrás de la copa
      const aura = ctx.createRadialGradient(cx, crownY, rx * 0.1, cx, crownY, rx * 1.45);
      aura.addColorStop(0, st.corriendo ? 'rgba(217, 70, 239, 0.26)' : 'rgba(6, 182, 212, 0.16)');
      aura.addColorStop(0.45, 'rgba(245, 158, 11, 0.11)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, crownY, rx * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // 1) RAÍCES ELÉCTRICAS (Lectura · cian/violeta)
      const rootGrowth = 0.75 + Math.min(0.45, (st.porCategoria.lectura || 0) / 240);
      ctx.save();
      raíces.forEach((r, i) => {
        const endX = cx + r.spread * rx * 0.95 * rootGrowth;
        const endY = trunkBaseY + h * 0.17 * r.depth * rootGrowth;
        const cpX = cx + r.spread * rx * 0.42 + Math.sin(tSec * speedMult + r.phase) * 5;
        const cpY = trunkBaseY + (endY - trunkBaseY) * 0.45;

        const grad = ctx.createLinearGradient(cx, trunkBaseY, endX, endY);
        grad.addColorStop(0, 'rgba(217, 70, 239, 0.72)');
        grad.addColorStop(0.45, 'rgba(6, 182, 212, 0.68)');
        grad.addColorStop(1, 'rgba(6, 182, 212, 0.08)');

        ctx.beginPath();
        ctx.moveTo(cx + (r.spread * 8), trunkBaseY - 4);
        ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = r.sub ? 1.8 : 1.1;
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = st.corriendo ? 9 : 5;
        ctx.stroke();
      });
      ctx.restore();

      // 2) TRONCO SINÁPTICO (Apuntes · magenta/violeta/cian)
      const trunkW = 18 + Math.min(14, (st.porCategoria.apuntes || 0) / 45);
      ctx.save();
      const tGrad = ctx.createLinearGradient(cx, trunkBaseY, cx, crownY + ry * 0.3);
      tGrad.addColorStop(0, '#06b6d4');
      tGrad.addColorStop(0.5, '#a855f7');
      tGrad.addColorStop(1, '#d946ef');
      ctx.strokeStyle = tGrad;
      ctx.lineCap = 'round';
      ctx.lineWidth = trunkW;
      ctx.shadowColor = 'rgba(217, 70, 239, 0.55)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(cx, trunkBaseY);
      ctx.bezierCurveTo(cx - 8, trunkBaseY - 32, cx + 8, crownY + ry * 0.65, cx, crownY + ry * 0.25);
      ctx.stroke();

      // Hebras internas de corriente subiendo por el tronco
      for (let s = 0; s < 5; s++) {
        const off = (s - 2) * (trunkW * 0.16);
        const wave = Math.sin(tSec * 2.2 * speedMult + s) * 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + off, trunkBaseY);
        ctx.bezierCurveTo(cx + off + wave, trunkBaseY - 34, cx + off - wave, crownY + ry * 0.62, cx + off * 0.7, crownY + ry * 0.24);
        ctx.strokeStyle = s % 2 === 0 ? 'rgba(103, 232, 249, 0.75)' : 'rgba(240, 171, 252, 0.75)';
        ctx.lineWidth = 1.25;
        ctx.shadowBlur = 6;
        ctx.stroke();
      }
      ctx.restore();

      // 3) COPA CEREBRAL (latido + ramas + red sináptica + pulsos)
      ctx.save();
      ctx.translate(cx, crownY);
      ctx.scale(beat, beat);

      // Silueta luminosa del cerebro
      drawBrainPath(ctx, rx, ry);
      const fillBrain = ctx.createRadialGradient(0, -ry * 0.1, 8, 0, 0, rx * 1.1);
      fillBrain.addColorStop(0, 'rgba(30, 27, 75, 0.72)');
      fillBrain.addColorStop(0.55, 'rgba(15, 23, 42, 0.68)');
      fillBrain.addColorStop(1, 'rgba(8, 47, 73, 0.45)');
      ctx.fillStyle = fillBrain;
      ctx.fill();

      const rimGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      rimGrad.addColorStop(0, '#06b6d4');
      rimGrad.addColorStop(0.35, '#d946ef');
      rimGrad.addColorStop(0.7, '#f59e0b');
      rimGrad.addColorStop(1, '#10b981');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = st.corriendo ? 2.8 : 2;
      ctx.shadowColor = st.corriendo ? '#d946ef' : '#06b6d4';
      ctx.shadowBlur = st.corriendo ? 18 : 10;
      ctx.stroke();

      // Fisura interhemisférica
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(0, -ry * 0.86);
      ctx.bezierCurveTo(-4, -ry * 0.25, 4, ry * 0.1, 0, ry * 0.5);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Ramas saliendo hacia la copa dentro/alrededor del cerebro
      ramas.forEach((b, i) => {
        const bx = Math.cos(b.angle) * rx * b.len * 1.04;
        const by = Math.sin(b.angle) * ry * b.len * 0.96 - ry * 0.05;
        const cpx = bx * 0.45 + b.bend * rx * 0.35;
        const cpy = ry * 0.28 + (by - ry * 0.28) * 0.55;
        const col = CATEGORIAS[b.colorIdx].color;
        ctx.beginPath();
        ctx.moveTo(0, ry * 0.3);
        ctx.quadraticCurveTo(cpx, cpy, bx, by);
        ctx.strokeStyle = `${col}66`;
        ctx.lineWidth = 1.3;
        ctx.shadowColor = col;
        ctx.shadowBlur = 4;
        ctx.stroke();
      });

      // Enlaces sinápticos
      ctx.shadowBlur = 0;
      enlaces.forEach((e) => {
        const na = nodos[e.a];
        const nb = nodos[e.b];
        ctx.beginPath();
        ctx.moveTo(na.nx * rx, na.ny * ry);
        ctx.lineTo(nb.nx * rx, nb.ny * ry);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      });

      // Pulsos eléctricos viajando entre neuronas
      if (!st.reducirAnimacion && Math.random() < (st.corriendo ? 0.38 : 0.16) && pulsos.length < 34) {
        spawnPulso();
      }

      for (let i = pulsos.length - 1; i >= 0; i--) {
        const p = pulsos[i];
        p.t += p.speed * (st.reducirAnimacion ? 0.3 : 1);
        const na = nodos[p.from];
        const nb = nodos[p.to];
        const px = (na.nx + (nb.nx - na.nx) * p.t) * rx;
        const py = (na.ny + (nb.ny - na.ny) * p.t) * ry;

        ctx.beginPath();
        ctx.arc(px, py, st.corriendo ? 3.2 : 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fill();

        if (p.t >= 1) {
          destellos.push({ x: nb.nx * rx, y: nb.ny * ry, r: 2, alpha: 0.9, color: p.color });
          pulsos.splice(i, 1);
        }
      }

      // Destellos de sinapsis
      for (let i = destellos.length - 1; i >= 0; i--) {
        const d = destellos[i];
        d.r += 0.9;
        d.alpha -= 0.045;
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
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Nodos neuronales respirando
      nodos.forEach((n) => {
        const glow = 0.55 + Math.sin(tSec * 2.6 * speedMult + n.phase) * 0.4;
        const col = coloresPorCat[n.cat];
        ctx.beginPath();
        ctx.arc(n.nx * rx, n.ny * ry, n.r * (0.85 + glow * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.globalAlpha = Math.max(0.3, glow);
        ctx.shadowColor = col;
        ctx.shadowBlur = 8;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.restore();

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

  return (
    <div className="relative w-full h-[320px] sm:h-[360px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-semibold text-slate-300/90 pointer-events-none">
        <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-slate-700/80">
          {corriendo ? '⚡ Sinapsis activa' : 'En reposo orgánico'}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-slate-700/80">
          {totalMinutos} min acumulados
        </span>
      </div>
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

  // Flujo único: elegís materia + categoría -> cronómetro o botón "+ Cargar tiempo"
  const [materiaId, setMateriaId] = useState('general');
  const [categoriaActiva, setCategoriaActiva] = useState('lectura');
  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);

  // Carga manual discreta
  const [mostrarManual, setMostrarManual] = useState(false);
  const [manualMinutos, setManualMinutos] = useState('30');
  const [manualFecha, setManualFecha] = useState(() => new Date().toISOString().slice(0, 10));

  // UI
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
      localStorage.setItem(STORAGE_KEY_FALLBACK, JSON.stringify(nuevas));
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
          {/* Árbol-Cerebro animado */}
          <div className="lg:col-span-6 bg-slate-900/75 border border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-col gap-3 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40">
                <Award className="w-3.5 h-3.5" /> Nv. {stats.nivel.nivel} · {stats.nivel.nombre}
              </span>
              <span className="text-xs font-black text-white">
                {formatHoras(stats.totalMinutos)}
              </span>
            </div>

            <ArbolCerebroCanvas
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

          {/* Un solo flujo de estudio */}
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

        {/* Comparativa limpia por materia */}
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
