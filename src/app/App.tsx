import { useState, useEffect, useRef, useCallback } from "react";
import type { ReactNode, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, ArrowUpRight, ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

// ─── Scroll utility ──────────────────────────────────────────────────────────
const scrollTo = (id: string, behavior: ScrollBehavior = "smooth") => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : behavior });
};

/** Lleva al cuadro del mensaje de contacto (con su etiqueta bajo el menú fijo) y deja el cursor ahí. */
const irAlMensaje = (behavior: ScrollBehavior = "smooth") => {
  const campo = document.getElementById("mensaje-contacto");
  if (!campo) return scrollTo("contact", behavior);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  campo.focus({ preventScroll: true });
  const y = campo.getBoundingClientRect().top + window.scrollY - 60 - 48; // menú de 60px + la etiqueta «Tu mensaje»
  window.scrollTo({ top: y, behavior: reduced ? "auto" : behavior });
};

// ─── useInView ───────────────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ─── Nav ─────────────────────────────────────────────────────────────────────
const NAV_ITEMS: [string, string][] = [["Proyectos", "work"], ["Design System", "design-system"], ["Diseño UI", "design"], ["Sobre mí", "about"], ["Experiencia", "experience"]];

function Nav() {
  const [pinned, setPinned] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = [...NAV_ITEMS.map(([, id]) => id), "contact"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const NAV_EYE_LINE = 160; // px from top of viewport used to pick the "current" section

    const h = () => {
      setPinned(window.scrollY > 80);

      let current = "";
      for (const el of sections) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= NAV_EYE_LINE && rect.bottom > NAV_EYE_LINE) {
          current = el.id;
          break;
        }
      }
      setActive(current);
    };

    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-[background-color,backdrop-filter,border-color] duration-[400ms] ${
        pinned
          ? "bg-white/[0.97] backdrop-blur-[20px] border-[rgba(13,13,13,0.07)]"
          : "bg-transparent backdrop-blur-none border-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-7 md:px-14 h-[60px] flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="font-['Syne'] font-800 text-[22px] uppercase tracking-[-0.01em] text-foreground leading-none"
        >
          Patgsj<span className="text-muted-foreground">.</span>
        </button>

        <div className="hidden md:flex items-center gap-10">
          <nav className="flex items-center gap-10">
            {NAV_ITEMS.map(([label, id]) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                aria-current={active === id ? "page" : undefined}
                className={`font-['Manrope'] font-400 text-[11px] tracking-[0.14em] uppercase hover:text-foreground transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
                  active === id ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {label}
                <span
                  aria-hidden
                  className={`inline-block w-[5px] h-[5px] bg-foreground ml-1.5 align-middle transition-opacity duration-600 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
                    active === id ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            ))}
          </nav>

          <button
            onClick={() => scrollTo("contact")}
            aria-current={active === "contact" ? "page" : undefined}
            className={`inline-flex items-center gap-2 font-['Manrope'] font-600 text-[11px] tracking-[0.12em] uppercase px-5 py-2.5 border border-foreground hover:opacity-80 transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
              active === "contact" ? "bg-transparent text-foreground" : "bg-foreground text-background"
            }`}
          >
            Contáctame
          </button>
        </div>

        <button
          className="md:hidden font-['Manrope'] font-600 text-[11px] tracking-widest uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? "✕" : "Menu"}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="md:hidden overflow-hidden bg-background border-t border-border"
          >
            <div className="px-7 pb-10 pt-6 space-y-5 flex flex-col items-end">
              {NAV_ITEMS.map(([label, id], i) => (
                <motion.button
                  key={id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 + i * 0.04, ease: "easeOut" }}
                  onClick={() => { scrollTo(id, "auto"); setOpen(false); }}
                  aria-current={active === id ? "page" : undefined}
                  className={`flex items-center justify-end gap-3 font-['Syne'] font-800 text-4xl uppercase w-full text-right transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
                    active === id ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {label}
                  <span
                    aria-hidden
                    className={`inline-block w-2 h-2 bg-foreground transition-opacity duration-600 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
                      active === id ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </motion.button>
              ))}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 + NAV_ITEMS.length * 0.04, ease: "easeOut" }}
                onClick={() => { scrollTo("contact", "auto"); setOpen(false); }}
                aria-current={active === "contact" ? "page" : undefined}
                className={`inline-flex items-center gap-2 mt-4 font-['Manrope'] text-xs uppercase tracking-widest border border-foreground px-5 py-3 transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                  active === "contact" ? "bg-transparent text-foreground" : "bg-foreground text-background"
                }`}
              >
                Contáctame
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
const HERO_GRID_PARALLAX_FACTOR = 0.35;

function Hero() {
  const { ref, visible } = useInView(0);
  const sectionRef = useRef<HTMLElement>(null);
  const [gridOffset, setGridOffset] = useState(0);
  const figRef = useRef<HTMLIFrameElement>(null);

  // La figura va delante del título pero no captura el mouse (así los botones siguen funcionando):
  // la página le pasa la posición del cursor.
  const toFigure = (type: "pointermove" | "pointerleave", e: ReactPointerEvent) => {
    const f = figRef.current;
    const win = f?.contentWindow as (Window & typeof globalThis) | null | undefined;
    const stage = f?.contentDocument?.getElementById("stage");
    if (!f || !win || !stage) return;
    const r = f.getBoundingClientRect();
    stage.dispatchEvent(new win.PointerEvent(type, { clientX: e.clientX - r.left, clientY: e.clientY - r.top, pointerType: e.pointerType, bubbles: true }));
  };

  useEffect(() => {
    const h = () => setGridOffset(window.scrollY * HERO_GRID_PARALLAX_FACTOR);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      onPointerMove={(e) => toFigure("pointermove", e)}
      onPointerLeave={(e) => toFigure("pointerleave", e)}
      className="relative min-h-screen flex flex-col pt-[60px] overflow-hidden"
    >
      {/* Background precision grid */}
      <div
        aria-hidden
        style={{ transform: `translateY(${gridOffset}px)` }}
        className="absolute inset-0 pointer-events-none will-change-transform"
      >
        <div
          style={{
            WebkitMaskImage: "linear-gradient(to right, black 0%, black 12%, transparent 32%, transparent 68%, black 88%, black 100%)",
            maskImage: "linear-gradient(to right, black 0%, black 12%, transparent 32%, transparent 68%, black 88%, black 100%)",
          }}
          className="absolute inset-[-10%] animate-[hero-grid-drift_46s_linear_infinite] [background-image:radial-gradient(circle,rgba(13,13,13,0.3)_2px,transparent_2.5px),linear-gradient(to_right,rgba(13,13,13,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(13,13,13,0.05)_1px,transparent_1px)] [background-size:48px_48px]"
        />
        <span className="absolute top-[24%] right-[16%] w-4 h-4 animate-[hero-grid-pulse_5s_ease-in-out_infinite]">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 w-px h-full bg-foreground/30" />
          <span className="absolute top-1/2 left-0 -translate-y-1/2 h-px w-full bg-foreground/30" />
        </span>
      </div>

      {/* Grilla de diseño (figura hairline): la protagonista del hero */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-7 md:px-14 pt-6 pb-10 gap-8 md:gap-10">
        <h1 className="sr-only">Patgsj — Patricio Soto, diseñador UX/UI</h1>
        <iframe
          ref={figRef}
          src="/hairline/grilla.html?play=0"
          title="Animación: una pantalla armada en bloques que se levanta alrededor del cursor"
          tabIndex={-1}
          className={`block w-full max-w-[min(1400px,calc((100svh-40px)*1.6))] aspect-[5/4] -mt-[12%] -mb-[8%] border-0 bg-transparent relative pointer-events-none ${gridOffset < 2 ? "z-[60]" : "z-30"}`}
        />
        <div
          ref={ref}
          className={`relative z-20 order-first self-stretch md:self-auto md:absolute md:top-24 md:left-[max(3.5rem,calc((100%-1400px)/2+3.5rem))] md:max-w-[440px] flex flex-col items-start gap-4 text-left transition-[opacity,transform] duration-[900ms] ease-[ease] ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[30px]"
          }`}
        >
          <p className="font-['Manrope'] font-500 text-[13px] md:text-base uppercase tracking-[0.2em] text-muted-foreground">
            Diseñador UX/UI con trayectoria en comunicación visual
          </p>
          <div className="flex flex-wrap items-center justify-start gap-x-6 gap-y-3">
                <button
                  onClick={() => scrollTo("work")}
                  className="group inline-flex items-center gap-2 font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                >
                  <span className="w-14 h-[1px] bg-foreground inline-block origin-left scale-x-[0.571] group-hover:scale-x-100 transition-transform duration-300" />
                  Ver caso de estudio
                </button>
                <button
                  onClick={() => scrollTo("experience")}
                  className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors duration-200 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                >
                  Conocer mi experiencia
                </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Work ─────────────────────────────────────────────────────────────────────
function PillarCell({ n, title, desc, why }: { n: string; title: string; desc: string; why?: string }) {
  return (
    <div className="border-t border-l border-border px-8 py-10 [&:nth-child(2n)]:border-r [&:nth-child(-n+2)]:md:border-t-0">
      <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-5">{n}</p>
      <h4 className="font-['Syne'] font-700 text-2xl md:text-3xl uppercase tracking-tight text-foreground mb-3">{title}</h4>
      <p className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-muted-foreground">{desc}</p>
      {why && (
        <div className="mt-5 pt-5 border-t border-border">
          <p className="font-['Manrope'] font-500 text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-1.5">Por qué</p>
          <p className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-foreground">{why}</p>
        </div>
      )}
    </div>
  );
}

const CASE_SHOTS = [
  {
    img: "/case-ferreteria/catalogo.webp",
    title: "Catálogo público",
    desc: "Vitrina de productos con búsqueda por nombre, código de barras o código corto, y carrito de compra — accesible sin login.",
  },
  {
    img: "/case-ferreteria/dashboard.webp",
    title: "Dashboard de negocio",
    desc: "Panel administrativo con ventas y utilidad del día, valor de inventario y alertas de stock bajo, pensado para que el dueño revise el estado del negocio de un vistazo.",
  },
  {
    img: "/case-ferreteria/pos.webp",
    title: "Registro de venta",
    desc: "Pantalla de venta pensada para velocidad de mesón: búsqueda de producto, cantidad y método de pago en una misma vista.",
  },
  {
    img: "/case-ferreteria/inventario.webp",
    title: "Gestión de inventario",
    desc: "Búsqueda de productos, edición en línea y control de stock por categoría. Las acciones de fila usan iconos circulares para una lectura más rápida de ver, editar y eliminar.",
  },
  {
    img: "/case-ferreteria/historial.webp",
    title: "Historial de ventas",
    desc: "Registro de ventas con búsqueda por folio y método de pago, pensado como apoyo para que el dueño lleve el control mensual del negocio.",
  },
  {
    img: "/case-ferreteria/login.webp",
    title: "Acceso restringido",
    desc: "El panel de administración queda detrás de un inicio de sesión; el catálogo permanece público y accesible sin cuenta.",
  },
  {
    img: "/case-ferreteria/catalogo-oscuro.webp",
    title: "Catálogo en modo oscuro",
    desc: "Versión en modo oscuro del catálogo, cuidando la misma jerarquía y contraste que la versión en modo claro.",
  },
  {
    img: "/case-ferreteria/dashboard-movil.webp",
    title: "Dashboard en móvil",
    desc: "El panel administrativo se reorganiza en una sola columna en pantallas angostas, manteniendo accesibles las métricas clave del día.",
  },
  {
    img: "/case-ferreteria/movil-menu.webp",
    title: "Menú móvil",
    desc: "En pantallas angostas la navegación se colapsa en un menú lateral con cambio de tema claro/oscuro y acceso al panel administrativo.",
  },
];

function CaseCarousel({ onSelect }: { onSelect: (index: number) => void }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;
    const id = setInterval(() => {
      if (!paused) emblaApi.scrollNext();
    }, 3200);
    return () => clearInterval(id);
  }, [emblaApi, paused]);

  return (
    <div
      className="relative mb-14"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-5">
          {CASE_SHOTS.map((s, i) => (
            <div key={s.img} className="flex-[0_0_85%] sm:flex-[0_0_55%] md:flex-[0_0_38%] pl-5">
              <button
                onClick={() => onSelect(i)}
                className="group relative w-full aspect-[8/5] overflow-hidden bg-muted border border-border cursor-pointer text-left"
              >
                <img
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-foreground opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90 transition-opacity duration-500" />
                <div className="absolute inset-0 flex items-center justify-center px-6 text-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300">
                  <p className="font-['Syne'] font-700 text-4xl md:text-5xl uppercase tracking-tight text-background leading-none">{s.title}</p>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button
        aria-label="Proyecto anterior"
        onClick={() => emblaApi?.scrollPrev()}
        className="hidden md:flex absolute left-[-56px] top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center text-foreground hover:opacity-60 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <ChevronLeft size={44} strokeWidth={1.5} />
      </button>
      <button
        aria-label="Proyecto siguiente"
        onClick={() => emblaApi?.scrollNext()}
        className="hidden md:flex absolute right-[-56px] top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center text-foreground hover:opacity-60 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <ChevronRight size={44} strokeWidth={1.5} />
      </button>
    </div>
  );
}

type LightboxShot = { img: string; title: string; desc: string };

function Lightbox({
  shots, index, onClose, onNav, showDesc = true,
}: {
  shots: LightboxShot[]; index: number; onClose: () => void; onNav: (dir: 1 | -1) => void; showDesc?: boolean;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onNav]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    return () => { previouslyFocused?.focus(); };
  }, []);

  const shot = shots[index];

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={shot.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="fixed inset-0 z-[100] bg-foreground/95 flex items-center justify-center p-4 md:p-10"
      onClick={onClose}
    >
      <button
        ref={closeBtnRef}
        onClick={onClose}
        aria-label="Cerrar"
        className="absolute top-6 right-6 md:top-10 md:right-10 w-11 h-11 flex items-center justify-center bg-background text-foreground hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
      >
        <X size={18} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onNav(-1); }}
        aria-label="Proyecto anterior"
        className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-background text-foreground hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
      >
        <ArrowLeft size={18} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onNav(1); }}
        aria-label="Proyecto siguiente"
        className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-background text-foreground hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
      >
        <ArrowRight size={18} />
      </button>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="max-w-6xl w-full max-h-full overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={shot.img}
            src={shot.img}
            alt={shot.desc}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="max-w-full h-auto object-contain bg-muted mx-auto block"
          />
        </AnimatePresence>
        <div className="mt-6 flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="font-['DM_Mono'] text-[10px] text-background/50 mb-2">
              {String(index + 1).padStart(2, "0")} / {String(shots.length).padStart(2, "0")}
            </p>
            <h4 className={`font-['Syne'] font-700 text-2xl uppercase tracking-tight text-background ${showDesc ? "mb-2" : ""}`}>{shot.title}</h4>
            {showDesc && (
              <p className="font-['Manrope'] font-300 text-sm leading-[1.7] text-background/70 max-w-xl">{shot.desc}</p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}

const USER_TASKS = [
  {
    title: "Personal de mesón",
    tasks: [
      "Buscar productos rápidamente.",
      "Consultar precio y disponibilidad.",
      "Añadir productos a una venta.",
      "Cerrar una operación sin pasos innecesarios.",
    ],
  },
  {
    title: "Administración",
    tasks: [
      "Crear y actualizar productos.",
      "Controlar stock.",
      "Revisar ventas y método de pago.",
      "Gestionar información operativa básica del negocio.",
    ],
  },
];

const PROBLEMS_DATA = [
  { n: "01", title: "Autoservicio sin fricción", desc: "En un tótem, una persona debe encontrar un producto y comprender su nombre, precio y disponibilidad sin ayuda ni navegación compleja." },
  { n: "02", title: "Búsqueda y atención rápida", desc: "La operación de mesón exige encontrar productos, confirmar disponibilidad y avanzar a la venta sin pasos innecesarios." },
  { n: "03", title: "Información centralizada", desc: "Catálogo, inventario y ventas deben mantenerse conectados para reducir errores y tareas duplicadas entre pantallas." },
];

const DESIGN_GOALS = [
  "Reducir pasos durante la atención de mesón.",
  "Facilitar la búsqueda y el reconocimiento de productos.",
  "Mantener acciones y estados visualmente consistentes.",
  "Dar visibilidad inmediata al stock.",
  "Evitar que funciones críticas dependan de navegación compleja.",
  "Diseñar componentes reutilizables para facilitar futuras iteraciones.",
  "Preparar una base responsive para el catálogo y el panel.",
  "Considerar accesibilidad desde la jerarquía, el contraste y la interacción.",
];

const FLOWS_DATA = [
  { title: "Flujo de venta", steps: ["Buscar producto", "Revisar precio y stock", "Añadir a la venta", "Confirmar operación"] },
  { title: "Flujo administrativo", steps: ["Iniciar sesión", "Gestionar productos", "Actualizar precio o stock", "Guardar cambios", "Verificar actualización"] },
];

const UX_DECISIONS = [
  {
    n: "01",
    title: "Reducir errores de selección táctil",
    desc: "El catálogo se usa principalmente desde un tótem, sin teclado ni mouse, así que diseñé tarjetas de producto grandes con buena separación entre ellas.",
    why: "La hipótesis es que esto reduce errores de selección y facilita el reconocimiento visual rápido del producto.",
  },
  {
    n: "02",
    title: "Acelerar la comparación entre productos",
    desc: "Abrir el detalle de cada producto agrega pasos innecesarios en un flujo de autoservicio, así que mostré nombre y precio directamente en la tarjeta.",
    why: "La hipótesis de diseño es que esto acelera la comparación sin obligar a entrar a cada ficha.",
  },
  {
    n: "03",
    title: "Priorizar la búsqueda sobre la navegación",
    desc: "Con muchos productos por categoría, obligar a navegar por menús agrega fricción, así que ubiqué el buscador como el elemento más visible de la pantalla.",
    why: "Busca reducir la dependencia de la navegación por categorías cuando la persona ya sabe qué busca.",
  },
  {
    n: "04",
    title: "Eliminar la ambigüedad sobre el siguiente paso",
    desc: "El flujo de autoservicio necesita una acción evidente para avanzar, así que definí un botón de \"agregar\" con alto contraste y tamaño táctil generoso en cada tarjeta.",
    why: "Busca reducir la duda sobre cómo continuar la compra en un contexto sin asistencia presencial.",
  },
  {
    n: "05",
    title: "Reducir la carga cognitiva entre catálogo y panel",
    desc: "Mezclar catálogo, inventario y ventas en una misma lógica visual puede saturar la interfaz, así que limité cada pantalla a una tarea principal con jerarquía clara entre título, precio y estado.",
    why: "Busca que tanto el catálogo público como el panel administrativo se lean sin esfuerzo adicional.",
  },
  {
    n: "06",
    title: "Facilitar cambios futuros sin rehacer pantallas",
    desc: "El catálogo y el panel de administración comparten patrones — tarjetas, botones, estados de stock — así que reutilicé los mismos componentes visuales en ambos.",
    why: "Se validará con la iteración con el cliente; la hipótesis es que reduce el costo de futuros cambios.",
  },
];

const ITERATION_STEPS = [
  "Revisión de requerimientos.",
  "Presentación de propuestas.",
  "Ajustes de flujo e interfaz.",
  "Implementación.",
  "Nueva revisión con el cliente.",
];

const ACCESSIBILITY_COMMITMENTS = [
  "Jerarquía de encabezados.",
  "Contraste suficiente entre texto y fondo.",
  "Tamaños legibles.",
  "Estados de foco visibles.",
  "Etiquetas claras.",
  "Áreas táctiles adecuadas para un tótem.",
  "Mensajes de error comprensibles.",
  "Navegación mediante teclado, cuando corresponde.",
  "No depender exclusivamente del color.",
];

const VALIDATION_TASKS = [
  "Buscar un producto específico en el catálogo.",
  "Revisar su disponibilidad.",
  "Agregarlo al carro.",
  "Completar una compra simulada.",
];

const VALIDATION_OBSERVATIONS = [
  "Éxito o fracaso de la tarea.",
  "Tiempo aproximado.",
  "Errores de navegación.",
  "Dudas o comentarios.",
  "Elementos que no fueron comprendidos.",
  "Pasos innecesarios.",
  "Problemas de legibilidad o interacción con el tótem.",
];

const NEXT_STEPS = [
  "Completar las pantallas pendientes en Figma.",
  "Consolidar componentes y estados.",
  "Realizar pruebas con usuarios.",
  "Documentar hallazgos.",
  "Iterar los flujos principales.",
  "Preparar especificaciones para desarrollo.",
  "Revisar accesibilidad y comportamiento responsive.",
];

function SectionKicker({ index, title }: { index?: string; title: string }) {
  return (
    <div className="flex items-baseline gap-3 mb-6 pb-4 border-b border-border">
      {index && <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">{index}</span>}
      <h3 className="font-['Syne'] font-800 text-xl md:text-2xl uppercase tracking-tight text-foreground">{title}</h3>
    </div>
  );
}

const PROJECT_PHASES = ["Problema", "Levantamiento", "Arquitectura de información", "Wireframes", "Diseño de interfaz", "Prototipo", "Iteración"];
const CURRENT_PHASE_INDEX = 6;

function PhaseStepper() {
  return (
    <div role="list" aria-label={`Fase actual del proyecto: ${PROJECT_PHASES[CURRENT_PHASE_INDEX]}`} className="flex items-center mb-12 overflow-x-auto">
      {PROJECT_PHASES.map((phase, i) => (
        <div key={phase} className="flex items-center flex-1 last:flex-none">
          <div className="flex items-center gap-2 shrink-0">
            <span aria-hidden className={`w-2 h-2 shrink-0 ${i <= CURRENT_PHASE_INDEX ? "bg-foreground" : "bg-border"}`} />
            <span
              aria-label={i === CURRENT_PHASE_INDEX ? `${phase} — fase actual` : undefined}
              className={`font-['Manrope'] font-500 text-[10px] uppercase tracking-[0.12em] whitespace-nowrap ${
                i === CURRENT_PHASE_INDEX ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {phase}
            </span>
          </div>
          {i < PROJECT_PHASES.length - 1 && <span aria-hidden className="flex-1 h-px bg-border mx-3 min-w-4" />}
        </div>
      ))}
    </div>
  );
}

const CASE_TABS = ["El negocio", "Usuarios y problema", "Decisiones de diseño", "Pantallas y accesibilidad", "Estado, validación e IA"];

function CaseTabs({ active, onChange }: { active: number; onChange: (i: number) => void }) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") onChange((active + 1) % CASE_TABS.length);
    if (e.key === "ArrowLeft") onChange((active - 1 + CASE_TABS.length) % CASE_TABS.length);
  };

  return (
    <div role="tablist" aria-label="Secciones del caso de estudio" onKeyDown={onKeyDown} className="flex flex-wrap gap-2 mb-12">
      {CASE_TABS.map((t, i) => (
        <button
          key={t}
          role="tab"
          id={`case-tab-${i}`}
          aria-selected={active === i}
          aria-controls={`case-panel-${i}`}
          tabIndex={active === i ? 0 : -1}
          onClick={() => onChange(i)}
          className={`font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.12em] px-4 py-2.5 border transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
            active === i
              ? "bg-foreground text-background border-foreground"
              : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function TabPanel({ index, active, children }: { index: number; active: number; children: ReactNode }) {
  if (active !== index) return null;
  return (
    <div role="tabpanel" id={`case-panel-${index}`} aria-labelledby={`case-tab-${index}`} className="space-y-14">
      {children}
    </div>
  );
}

function InfoCell({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <div className="border-r border-b border-border px-8 py-10">
      <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-5">{kicker}</p>
      <h4 className="font-['Syne'] font-700 text-2xl md:text-3xl uppercase tracking-tight text-foreground mb-3">{title}</h4>
      <div className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-muted-foreground">{children}</div>
    </div>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-3">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className="font-['Manrope'] font-300 text-[13px] text-muted-foreground border border-border px-3 py-2">
            {s}
          </span>
          {i < steps.length - 1 && <ArrowRight aria-hidden size={14} className="text-muted-foreground shrink-0" />}
        </li>
      ))}
    </ol>
  );
}

function Work() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [caso, setCaso] = useState(0);
  const navLightbox = useCallback((dir: 1 | -1) => {
    setLightboxIndex((cur) => (cur === null ? cur : (cur + dir + CASE_SHOTS.length) % CASE_SHOTS.length));
  }, []);
  const { ref, visible } = useInView(0.1);

  return (
    <section id="work" className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
      <div
        ref={ref}
        className={`max-w-[1400px] mx-auto px-7 md:px-14 transition-[opacity,transform] duration-[800ms] ease-[ease] ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
        }`}
      >
        <CaseSwitcher active={caso} onChange={setCaso} />

        {caso === 1 ? <CasoUx /> : (<>
        {/* Resumen del proyecto */}
        <div className="mb-10">
          <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-4">
            Caso de estudio 01 — Proyecto real en desarrollo
          </p>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-end gap-8 md:gap-12">
            <h2 className="font-['Syne'] font-800 uppercase leading-[0.9] tracking-[-0.02em] text-foreground text-[clamp(2.5rem,7vw,5.5rem)]">
              Catálogo y sistema de gestión para una ferretería
            </h2>
            <div className="max-w-xs md:max-w-sm md:pb-2">
              <p className="font-['Syne'] font-700 text-base uppercase tracking-tight text-muted-foreground mb-3">
                Ferretería CTM
              </p>
              <p className="font-['Manrope'] font-300 text-[14px] leading-[1.8] text-muted-foreground">
                Busca centralizar la consulta de productos y parte de la operación de un negocio que recién comienza: catálogo autoservicio pensado para un tótem, gestión de productos y stock, y apoyo al registro de ventas, ganancias y métodos de pago.
              </p>
            </div>
          </div>
        </div>

        {/* Demo en vivo — CTA destacada, primero para que se vea de inmediato */}
        <a
          href="https://ferreteria-ctm-demo.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8 bg-foreground text-background px-7 py-6 md:px-10 md:py-7 hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <div className="flex items-center gap-4">
            <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden>
              <span className="absolute inset-0 bg-background animate-ping opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 bg-background" />
            </span>
            <div>
              <p className="font-['Manrope'] font-600 text-[10px] uppercase tracking-[0.16em] text-background/60 mb-1">
                Prototipo funcional
              </p>
              <p className="font-['Syne'] font-800 uppercase text-2xl md:text-3xl tracking-tight leading-none">
                Prueba el demo en vivo
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 font-['Manrope'] font-600 text-[12px] uppercase tracking-[0.14em] shrink-0 pl-[38px] md:pl-0">
            Ver demo
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </a>

        {/* Estado actual y limitaciones — siempre visible, no vive dentro de un tab */}
        <div className="mb-12 max-w-2xl bg-[#f9f9f7] border border-border px-6 py-6 md:px-8 md:py-7">
          <p className="font-['Manrope'] font-600 text-[11px] uppercase tracking-[0.16em] text-foreground mb-3">
            Estado actual y limitaciones
          </p>
          <p className="font-['Manrope'] font-300 text-[13px] leading-[1.8] text-muted-foreground">
            El proyecto continúa en desarrollo. Parte de las pantallas está documentada en Figma y también existe un prototipo funcional desplegado para facilitar la conversación con el cliente. Aún no se han realizado pruebas con usuarios finales, por lo que las decisiones actuales deben considerarse hipótesis de diseño pendientes de validación.
          </p>
        </div>

        <PhaseStepper />
        <CaseTabs active={activeTab} onChange={setActiveTab} />

        {/* Tab 0 — El negocio */}
        <TabPanel index={0} active={activeTab}>
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
            <InfoCell kicker="Contexto" title="Un negocio que recién comienza">
              La ferretería está comenzando y actualmente depende principalmente de la atención directa en mesón. El proyecto busca complementar esa atención con un catálogo autoservicio para consultar productos, precios y disponibilidad sin depender siempre de una persona. Además, contempla herramientas iniciales para gestionar productos, controlar stock y apoyar el registro de ventas, ganancias y métodos de pago.
            </InfoCell>
            <InfoCell kicker="Alcance" title="Catálogo y gestión, no un sistema completo">
              El proyecto cubre catálogo público, panel de administración de productos e inventario, y una pantalla de registro de venta. No incluye facturación electrónica, funcionamiento sin conexión garantizado ni gestión de múltiples sucursales.
            </InfoCell>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
            <div className="border-r border-b border-border px-8 py-10">
              <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-5">Rol</p>
              <h4 className="font-['Syne'] font-700 text-2xl md:text-3xl uppercase tracking-tight text-foreground mb-3">Diseño UX/UI</h4>
              <p className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-muted-foreground mb-4">
                Mi responsabilidad fue conversar directamente con el dueño para comprender la operación, ordenar los requerimientos, definir flujos iniciales, diseñar la jerarquía de información y construir las interfaces del catálogo y del sistema de gestión.
              </p>
              <ul className="space-y-2 mb-4">
                {[
                  "Levantamiento de necesidades con el cliente.",
                  "Organización de requerimientos.",
                  "Flujos de usuario iniciales.",
                  "Arquitectura de información.",
                  "Wireframes e interfaz visual.",
                  "Componentes reutilizables.",
                  "Prototipo funcional para revisar decisiones con el cliente.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground">
                    <span aria-hidden className="w-1 h-1 mt-2 bg-foreground/50 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <span className="inline-block font-['Manrope'] font-500 text-[10px] uppercase tracking-[0.14em] border border-border px-3 py-1.5 text-muted-foreground">Proyecto independiente</span>
            </div>
            <InfoCell kicker="Cómo trabajamos" title="Conversación con el cliente, no investigación con usuarios">
              Las conversaciones con el dueño permitieron levantar requerimientos, ordenar prioridades y revisar decisiones de diseño. Esta instancia no reemplaza la validación con usuarios finales.
            </InfoCell>
          </div>
        </TabPanel>

        {/* Tab 1 — Usuarios y problema */}
        <TabPanel index={1} active={activeTab}>
          <div>
            <SectionKicker title="Usuarios y tareas principales" />
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
              {USER_TASKS.map((u) => (
                <div key={u.title} className="border-r border-b border-border px-8 py-10">
                  <h4 className="font-['Syne'] font-700 text-xl uppercase tracking-tight text-foreground mb-4">{u.title}</h4>
                  <ul className="space-y-2.5">
                    {u.tasks.map((t) => (
                      <li key={t} className="flex items-start gap-3 font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground">
                        <span aria-hidden className="w-1 h-1 mt-2 bg-foreground/50 shrink-0" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionKicker title="Problemas que el proyecto debía resolver" />
            <div className="grid grid-cols-1 md:grid-cols-2 border-r border-b border-border">
              {PROBLEMS_DATA.map((p) => (
                <PillarCell key={p.n} {...p} />
              ))}
            </div>
          </div>

          <div className="max-w-2xl border-l-2 border-foreground pl-6">
            <p className="font-['Manrope'] font-300 text-[15px] md:text-base leading-[1.8] text-foreground italic">
              “El catálogo debía permitir que una persona encontrara productos y comprendiera rápidamente su nombre, precio y disponibilidad, evitando una navegación compleja en un contexto de autoservicio.”
            </p>
          </div>

          <div>
            <SectionKicker title="Objetivos de diseño" />
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
              {DESIGN_GOALS.map((g) => (
                <li key={g} className="flex items-start gap-3 font-['Manrope'] font-300 text-[14px] leading-[1.6] text-muted-foreground">
                  <span aria-hidden className="w-1.5 h-1.5 mt-1.5 bg-foreground shrink-0" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </TabPanel>

        {/* Tab 2 — Decisiones de diseño */}
        <TabPanel index={2} active={activeTab}>
          <div>
            <SectionKicker title="Flujos principales" />
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
              {FLOWS_DATA.map((f, i) => (
                <div
                  key={f.title}
                  className={`border-r border-b border-border px-8 py-10 ${i === FLOWS_DATA.length - 1 ? "md:col-span-2" : ""}`}
                >
                  <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground mb-4">{f.title}</p>
                  <StepList steps={f.steps} />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
            <InfoCell kicker="Wireframes y prototipado" title="De la estructura a la interfaz">
              <p>
                Las primeras decisiones se concentraron en organizar las tareas críticas de catálogo, inventario y venta. El proyecto ha evolucionado mediante conversaciones periódicas con el cliente, ajustando jerarquías, acciones y estados de acuerdo con las necesidades reales de operación.
              </p>
            </InfoCell>
            <InfoCell kicker="Conversación con el cliente" title="Cómo se ajustaron las decisiones">
              <p className="mb-5">
                El proyecto avanzó mediante conversaciones periódicas con el dueño del negocio. Estas conversaciones permitieron ajustar flujos, prioridades, terminología y comportamiento de las pantallas según la operación real de la ferretería.
              </p>
              <StepList steps={ITERATION_STEPS} />
            </InfoCell>
          </div>

          <div>
            <SectionKicker title="Decisiones de diseño" />
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
              {UX_DECISIONS.map((d) => (
                <PillarCell key={d.n} {...d} />
              ))}
            </div>
          </div>
        </TabPanel>

        {/* Tab 3 — Pantallas y accesibilidad */}
        <TabPanel index={3} active={activeTab}>
          <div>
            <SectionKicker title="Pantallas" />
            <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-4">
              Capturas reales — haz clic para ampliar
            </p>
            <CaseCarousel onSelect={setLightboxIndex} />
            {lightboxIndex !== null && (
              <Lightbox shots={CASE_SHOTS} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onNav={navLightbox} />
            )}
          </div>

          <div>
            <SectionKicker title="Consideraciones de accesibilidad" />
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 mb-6">
              {ACCESSIBILITY_COMMITMENTS.map((a) => (
                <li key={a} className="flex items-start gap-3 font-['Manrope'] font-300 text-[14px] leading-[1.6] text-muted-foreground">
                  <span aria-hidden className="w-1.5 h-1.5 mt-1.5 bg-foreground shrink-0" />
                  {a}
                </li>
              ))}
            </ul>
            <p className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-muted-foreground max-w-xl border-t border-border pt-5">
              Estas consideraciones forman parte del diseño actual, pero todavía deben verificarse mediante una revisión de accesibilidad y pruebas de uso.
            </p>
          </div>
        </TabPanel>

        {/* Tab 4 — Estado, validación e IA */}
        <TabPanel index={4} active={activeTab}>
          <div>
            <SectionKicker title="Cómo validaría la solución" />
            <p className="font-['Manrope'] font-300 text-[15px] leading-[1.8] text-muted-foreground max-w-xl mb-6">
              La siguiente etapa consiste en realizar pruebas moderadas con entre tres y cinco personas cercanas al público objetivo. Las tareas principales serían buscar un producto específico, revisar su disponibilidad, agregarlo al carro y completar una compra simulada.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground mb-4">Tareas de la prueba</p>
                <StepList steps={VALIDATION_TASKS} />
              </div>
              <div>
                <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground mb-4">Qué registraría</p>
                <ul className="space-y-2">
                  {VALIDATION_OBSERVATIONS.map((o) => (
                    <li key={o} className="flex items-start gap-2.5 font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground">
                      <span aria-hidden className="w-1 h-1 mt-2 bg-foreground/50 shrink-0" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <SectionKicker title="Uso de inteligencia artificial" />
            <div className="space-y-4 max-w-xl">
              <p className="font-['Manrope'] font-300 text-[15px] leading-[1.8] text-muted-foreground">
                Utilizo herramientas de desarrollo asistido por inteligencia artificial para acelerar la construcción de demostraciones funcionales. Los requerimientos, los flujos, la jerarquía de información y las decisiones de interfaz permanecen bajo mi responsabilidad.
              </p>
              <p className="font-['Manrope'] font-300 text-[15px] leading-[1.8] text-muted-foreground">
                La implementación definitiva puede requerir la participación de un ingeniero o equipo de desarrollo.
              </p>
            </div>
          </div>

          <div>
            <SectionKicker title="Próximos pasos" />
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3">
              {NEXT_STEPS.map((s) => (
                <li key={s} className="flex items-start gap-3 font-['Manrope'] font-300 text-[14px] leading-[1.6] text-muted-foreground">
                  <span aria-hidden className="w-1.5 h-1.5 mt-1.5 bg-foreground shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </TabPanel>

        {/* Cierre — estado del proyecto como información, no como métricas */}
        <div className="mt-16 bg-foreground text-background px-8 py-10 md:px-10 md:py-12">
          <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-background/50 mb-6">Estado del proyecto</p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 max-w-2xl">
            {[
              { k: "Documentación en Figma", v: "Parcial" },
              { k: "Prototipo funcional", v: "Disponible" },
              { k: "Pruebas con usuarios", v: "Pendientes" },
              { k: "Etapa actual", v: "Revisión e iteración con el cliente" },
            ].map(({ k, v }) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-background/10 pb-3">
                <dt className="font-['Manrope'] font-300 text-[13px] text-background/60">{k}</dt>
                <dd className="font-['Manrope'] font-500 text-[13px] text-background text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        </>)}
      </div>
    </section>
  );
}

// ─── Design ───────────────────────────────────────────────────────────────────
// Ordenados con los destacados primero: dashboards, analítica, transaccional,
// ubicación, reservas, onboarding y mensajería al frente; el resto queda
// disponible detrás de "Ver más ejercicios".
const DRIBBBLE_SHOTS: LightboxShot[] = [
  {
    img: "https://cdn.dribbble.com/userupload/11519616/file/original-ca0b34287992efd36891f778353a8d38.jpg",
    title: "Daily UI 003 — Safe Bank",
    desc: "Landing page de banca online, con hero de gran formato y llamado a abrir cuenta.",
  },
  {
    img: "https://cdn.dribbble.com/userupload/13902756/file/original-a58b51d3e797d69ac72f43f68b99e10e.png",
    title: "Daily UI 023 — Onboarding",
    desc: "Flujo de onboarding para una app de fitness: carrusel de tarjetas con imagen a página completa y CTA claro en cada paso.",
  },
  {
    img: "https://cdn.dribbble.com/userupload/12859002/file/original-e759d7b10e19c78b41ab3c984c7b496e.jpg",
    title: "Daily UI 019 — Leaderboard",
    desc: "Tabla de posiciones gamificada, con ranking, avatares y puntaje destacado para el primer lugar.",
  },
  {
    img: "https://cdn.dribbble.com/userupload/11564475/file/original-25e535d76392b44480981c1b13a0a4b8.jpg",
    title: "Daily UI 006 — User Profile",
    desc: "Perfil de usuario con foto, datos y estadísticas de actividad.",
  },
  {
    img: "https://cdn.dribbble.com/userupload/11814841/file/original-2be9d366c39567145c8be34c85278d15.jpg",
    title: "Daily UI 007",
    desc: "Ejercicio de interfaz dentro del reto Daily UI de 100 días.",
  },
  {
    img: "https://cdn.dribbble.com/userupload/11429428/file/original-6c2efb888e82276173d0e1a40a4ee414.jpg",
    title: "Daily UI 001 — Sign Up",
    desc: "Modal de registro de usuario, primer ejercicio del reto de 100 días de UI.",
  },
];

// ─── Caso SinergiaFit ─────────────────────────────────────────────────────────
// Propuesta de rediseño (sitio, versión celular y marca) para una empresa real de bienestar
// corporativo. No fue encargada por la empresa: se presenta como propuesta.
const SF = (name: string) => `/caso-sinergiafit/${name}.webp`;
const SF_WEB: LightboxShot[] = [
  { img: SF("web-hero"), title: "Portada", desc: "Lo primero que ve quien llega: qué ofrecen, a quién y el botón para cotizar." },
  { img: SF("web-servicios"), title: "Servicios", desc: "Cada actividad en su propia tarjeta, con una foto y un enlace para cotizarla." },
  { img: SF("web-funciona"), title: "Cómo funciona", desc: "Los cuatro pasos para contratar, explicados en orden y sin letra chica." },
  { img: SF("web-planes"), title: "Planes y precios", desc: "Precios de referencia por tamaño de equipo, para que la persona sepa de qué monto se habla antes de escribir." },
  { img: SF("web-cotizacion"), title: "Formulario de cotización", desc: "Pide solo lo necesario y marca con claridad los campos obligatorios." },
  { img: SF("web-enviado"), title: "Solicitud enviada", desc: "Confirma que la solicitud llegó y cuándo van a responder. En el sitio original no había ningún aviso." },
  { img: SF("web-beneficios"), title: "Beneficios", desc: "Lo que gana la empresa, en pocas palabras y con íconos." },
  { img: SF("web-testimonios"), title: "Testimonios", desc: "Opiniones de clientes cerca del formulario, donde la persona está decidiendo." },
];
const SF_MOVIL: LightboxShot[] = [
  { img: SF("movil-inicio"), title: "Celular · Portada", desc: "La misma portada, ordenada para una pantalla angosta y con el botón principal a mano." },
  { img: SF("movil-enviado"), title: "Celular · Solicitud enviada", desc: "La confirmación repite lo que pidió la persona para que no tenga dudas." },
  { img: SF("movil-menus"), title: "Celular · Menú", desc: "El menú marca la sección en la que está la persona." },
];
const SF_MARCA: LightboxShot[] = [
  ["pagina-1-portada", "Manual de marca"],
  ["pagina-3-la-marca", "La marca"],
  ["pagina-4-por-que-verde", "Por qué verde"],
  ["pagina-5-el-logo", "El logo"],
  ["pagina-6-color", "Color"],
  ["pagina-7-tipografia-y-voz", "Tipografía y voz"],
  ["pagina-8-sobre-fotos", "El logo sobre fotos"],
  ["pagina-9-buen-uso", "Buen uso"],
].map(([img, title]) => ({ img: `/grafica/marca/${img}.webp`, title, desc: "" }));
const SF_INVESTIGACION: LightboxShot[] = [
  { img: "/caso-ux/cjm.webp", title: "Recorrido de la clienta", desc: "Las seis etapas de Marcela, de buscar en Google a esperar respuesta, con lo que siente en cada una y dónde se frustra." },
  { img: "/caso-ux/mapa-empatia.webp", title: "Mapa de empatía", desc: "Lo que Marcela piensa, ve, oye y hace cuando tiene que cotizar una actividad para su equipo." },
];
const SF_PESTANAS: [string, LightboxShot[]][] = [
  ["Sitio web", SF_WEB],
  ["Celular", SF_MOVIL],
  ["Manual de marca", SF_MARCA],
  ["Investigación", SF_INVESTIGACION],
];
const SF_DATOS: [string, string][] = [
  ["Tipo", "Propuesta para la empresa"],
  ["Año", "2026"],
  ["Entregables", "Sitio, celular y manual de marca"],
  ["Métodos", "Pruebas de uso, recorrido y empatía"],
];
const SF_HALLAZGOS: [string, string][] = [
  ["Íconos rotos en la portada", "Íconos y logo que se ven bien en cualquier pantalla"],
  ["Sin precios de referencia y redes que no abren", "Precios «desde» y enlaces a redes que funcionan"],
  ["El formulario solo funciona por WhatsApp", "Formulario que llega por correo"],
  ["Nada avisa que la solicitud llegó", "Pantalla de confirmación con el plazo de respuesta"],
  ["Un logo que no se parecía a lo que venden", "Marca nueva con manual de uso"],
];

const CASOS: [string, string][] = [["01", "Ferretería CTM"], ["02", "SinergiaFit"]];

// Pestañas para ver un caso a la vez dentro de Proyectos.
function CaseSwitcher({ active, onChange }: { active: number; onChange: (i: number) => void }) {
  return (
    <div role="tablist" aria-label="Casos de estudio" className="flex flex-wrap gap-x-8 gap-y-3 mb-10 border-b border-border">
      {CASOS.map(([n, nombre], i) => (
        <button
          key={n}
          type="button"
          role="tab"
          aria-selected={active === i}
          onClick={() => onChange(i)}
          className={`-mb-px flex items-baseline gap-2 pb-3 border-b-2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
            active === i ? "text-foreground border-foreground" : "text-muted-foreground border-transparent hover:text-foreground"
          }`}
        >
          <span className="font-['DM_Mono'] text-[11px]">Caso {n}</span>
          <span className="font-['Syne'] font-700 text-base md:text-lg uppercase tracking-tight">{nombre}</span>
        </button>
      ))}
    </div>
  );
}

function CasoUx() {
  const [tab, setTab] = useState(0);
  const [abierta, setAbierta] = useState<number | null>(null);
  const [, fotos] = SF_PESTANAS[tab];
  const navegar = useCallback(
    (dir: 1 | -1) => setAbierta((cur) => (cur === null ? cur : (cur + dir + fotos.length) % fotos.length)),
    [fotos.length],
  );
  const esCelular = tab === 1;
  const esMarca = tab === 2;

  return (
    <>
        <div className="mb-10">
          <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.16em] text-muted-foreground mb-4">
            Caso de estudio 02 — Propuesta de rediseño
          </p>
          <h2 className="font-['Syne'] font-800 uppercase leading-[0.9] tracking-[-0.02em] text-foreground text-[clamp(2.5rem,7vw,5.5rem)]">
            Un sitio y una marca nuevos para SinergiaFit
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2 md:gap-14 md:items-start mb-12">
          <div className="flex flex-col gap-8 max-w-xl">
            <p className="font-['Manrope'] font-normal text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.4] text-foreground">
              SinergiaFit lleva pausas activas y actividades de bienestar a las empresas. Su sitio hacía difícil lo más importante: pedir una cotización.
            </p>
            <p className="font-['Manrope'] font-normal text-[15px] leading-[1.8] text-muted-foreground">
              Quien cotiza suele ser alguien de Recursos Humanos con poco tiempo. Recorrimos el sitio como lo haría esa persona, anotamos dónde se trababa y armamos una propuesta completa: sitio para computador y celular, un formulario que sí avisa cuando llega y una marca nueva con su manual de uso. Después probamos el prototipo con personas y corregimos lo que les costó.
            </p>
            <dl className="grid grid-cols-2 border-t border-border">
              {SF_DATOS.map(([dato, valor]) => (
                <div key={dato} className="border-b border-border py-4 pr-4">
                  <dt className="font-['Manrope'] font-normal text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">{dato}</dt>
                  <dd className="font-['Manrope'] font-medium text-[15px] text-foreground">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <p className="font-['Manrope'] font-normal text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-4">
              Lo que encontramos → lo que proponemos
            </p>
            <ol className="border-t border-border">
              {SF_HALLAZGOS.map(([problema, mejora], i) => (
                <li key={problema} className="grid grid-cols-[2rem_1fr] gap-x-2 border-b border-border py-4">
                  <span className="font-['DM_Mono'] text-[11px] text-muted-foreground pt-1">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="font-['Manrope'] font-medium text-[15px] text-foreground">{problema}</p>
                    <p className="font-['Manrope'] font-normal text-[14px] leading-[1.6] text-muted-foreground mt-1">→ {mejora}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div role="tablist" aria-label="Partes de la propuesta" className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
          {SF_PESTANAS.map(([nombre], i) => (
            <button
              key={nombre}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => { setTab(i); setAbierta(null); }}
              className={`font-['Manrope'] font-400 text-[11px] uppercase tracking-[0.14em] pb-1 border-b transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
                tab === i ? "text-foreground border-foreground" : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              {nombre}
            </button>
          ))}
        </div>

        <div
          className={`grid gap-5 ${
            esMarca ? "grid-cols-2 md:grid-cols-4" : esCelular ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 md:grid-cols-2"
          }`}
        >
          {fotos.map((f, i) => {
            const ancha = esCelular && i === fotos.length - 1;
            return (
              <button
                key={f.img}
                type="button"
                onClick={() => setAbierta(i)}
                aria-label={`Ampliar: ${f.title}`}
                className={`group text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                  ancha ? "col-span-2 self-center" : ""
                }`}
              >
                <span
                  className={`block overflow-hidden border border-border bg-[#F5F5F5] ${
                    esMarca ? "aspect-[17/22]" : esCelular && !ancha ? "aspect-[9/20]" : ancha ? "" : "aspect-[16/9]"
                  }`}
                >
                  <img
                    src={f.img}
                    alt={f.desc || f.title}
                    loading="lazy"
                    decoding="async"
                    className={`block w-full ${ancha ? "" : "h-full"} transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
                      ancha ? "h-auto" : "object-cover object-top"
                    }`}
                  />
                </span>
                <span className="block mt-3 font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground">{f.title}</span>
                {f.desc && !esMarca && (
                  <span className="block mt-1 font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground max-w-md">{f.desc}</span>
                )}
              </button>
            );
          })}
        </div>
        {abierta !== null && (
          <Lightbox shots={fotos} index={abierta} onClose={() => setAbierta(null)} onNav={navegar} showDesc={!esMarca} />
        )}

        <p className="mt-8 font-['Manrope'] font-light text-[12px] leading-[1.7] text-muted-foreground/80 max-w-2xl">
          Propuesta hecha en un equipo de tres personas que coordiné; SinergiaFit no la encargó. Las cifras, logos de clientes, testimonios y fotos del prototipo son de muestra. Marcela es una persona ficticia creada para el análisis.
        </p>
    </>
  );
}

// ─── Design System ────────────────────────────────────────────────────────────
const DESIGN_SYSTEM_FILE_URL = "https://www.figma.com/design/GRDlWOnJDslHUtuA1wAonb/Design-System-Banca-Digital---Patgsj?node-id=1-2";
// Cada pestaña muestra una imagen exportada de Figma (2x, en public/design-system): cambia al instante.
// El embed de Figma, que tarda varios segundos en cargar, queda como opción "interactiva" por pestaña.
// [etiqueta, imagen, nodo de Figma]
const DESIGN_SYSTEM_TABS: [string, string, string][] = [
  ["Portada", "portada", "1-2"],
  ["Color", "color", "147-15"],
  ["Tipografía", "tipografia", "147-119"],
  ["Espaciado", "espaciado", "147-164"],
  ["Componentes", "componentes", "44-3"],
  ["Patrones", "patrones", "44-5"],
  ["Changelog", "changelog", "44-109"],
];
const DESIGN_SYSTEM_DATOS: [string, string][] = [
  ["Versión", "v0.4 · en construcción"],
  ["Base", "Tokens de color, tipo y espacio"],
  ["Librería", "Publicada, con variantes"],
  ["Registro", "Changelog por versión"],
];
const designSystemImage = (name: string) => `/design-system/${name}.webp`;
const designSystemEmbedUrl = (nodeId: string) =>
  `https://embed.figma.com/design/GRDlWOnJDslHUtuA1wAonb/Design-System-Banca-Digital---Patgsj?node-id=${nodeId}&embed-host=share&footer=false&page-selector=false&viewport-controls=true`;

// Las animaciones de componentes que se publicaron en LinkedIn (sin música: en la web parte silenciado).
// Solo se reproduce mientras está en pantalla; con "reducir movimiento" no parte solo y muestra controles.
function DesignSystemVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); },
      { threshold: 0.25 }
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <figure className="w-full max-w-[600px] justify-self-start md:justify-self-end">
      <div className="border border-border bg-[#F5F5F5]">
        <video
          ref={videoRef}
          src="/design-system/animaciones.mp4"
          muted
          loop
          playsInline
          preload="metadata"
          controls={reduced}
          aria-label="Animaciones de los componentes del design system: botón, campo de monto, tarjeta de cuenta y lista de movimientos"
          className="block w-full aspect-square"
        />
      </div>
      <figcaption className="mt-3 flex items-baseline justify-between gap-4 font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>Componentes en movimiento</span>
        <span className="font-['DM_Mono'] normal-case tracking-normal text-muted-foreground/60">1:21</span>
      </figcaption>
    </figure>
  );
}

function DesignSystem() {
  const { ref, visible } = useInView(0.1);
  const [tab, setTab] = useState(0);
  const [interactivo, setInteractivo] = useState(false);
  const [label, imagen, nodo] = DESIGN_SYSTEM_TABS[tab];
  const cambiarTab = (i: number) => {
    setTab(i);
    setInteractivo(false);
  };
  // Cuando la sección se ve, se precargan las demás imágenes para que cada pestaña aparezca sin espera.
  useEffect(() => {
    if (!visible) return;
    DESIGN_SYSTEM_TABS.forEach(([, name]) => {
      new Image().src = designSystemImage(name);
    });
  }, [visible]);

  return (
    <section id="design-system" className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
      <div
        ref={ref}
        className={`max-w-[1400px] mx-auto px-7 md:px-14 transition-[opacity,transform] duration-[800ms] ease-[ease] ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
        }`}
      >
        <div className="mb-6 md:mb-8">
          <p className="font-['DM_Mono'] text-[13px] text-muted-foreground mb-3">02 — Banca digital</p>
          <h2 className="font-['Syne'] font-bold uppercase leading-[0.88] tracking-[-0.03em] text-foreground text-[clamp(3rem,9vw,7rem)]">
            Design System
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] md:gap-14 md:items-start mb-12">
          <div className="flex flex-col gap-8 max-w-xl">
            <p className="font-['Manrope'] font-normal text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.4] text-foreground">
              Un sistema de diseño para una app bancaria móvil, construido como librería en Figma.
            </p>
            <p className="font-['Manrope'] font-normal text-[15px] leading-[1.8] text-muted-foreground">
              Fundamentos, componentes y patrones. Los componentes viven en una librería publicada, con variantes por tipo y estado, y cada versión queda registrada en el changelog.
            </p>
            <dl className="grid grid-cols-2 border-t border-border">
              {DESIGN_SYSTEM_DATOS.map(([dato, valor]) => (
                <div key={dato} className="border-b border-border py-4 pr-4">
                  <dt className="font-['Manrope'] font-normal text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">{dato}</dt>
                  <dd className="font-['Manrope'] font-medium text-[15px] text-foreground">{valor}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col items-start gap-4">
              <a
                href={DESIGN_SYSTEM_FILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-foreground px-5 py-3 font-['Manrope'] font-medium text-[12px] uppercase tracking-[0.14em] text-foreground hover:bg-foreground hover:text-background transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Abrir en Figma <ArrowUpRight size={14} />
              </a>
              <p className="font-['Manrope'] font-light text-[12px] leading-[1.7] text-muted-foreground/80">
                Proyecto personal de diseño. No es un producto oficial ni está asociado a ningún banco.
              </p>
            </div>
          </div>
          <DesignSystemVideo />
        </div>

        <div role="tablist" aria-label="Secciones del design system" className="flex flex-wrap gap-x-6 gap-y-2 mb-4">
          {DESIGN_SYSTEM_TABS.map(([label], i) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={tab === i}
              onClick={() => cambiarTab(i)}
              className={`font-['Manrope'] font-400 text-[11px] uppercase tracking-[0.14em] pb-1 border-b transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
                tab === i ? "text-foreground border-foreground" : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {interactivo ? (
          <div className="relative w-full aspect-[16/10] border border-border bg-muted">
            <iframe
              src={designSystemEmbedUrl(nodo)}
              title={`Design System de banca digital en Figma: ${label}`}
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
        ) : (
          <a
            href={designSystemImage(imagen)}
            target="_blank"
            rel="noopener noreferrer"
            className="block border border-border bg-[#F5F5F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <img
              src={designSystemImage(imagen)}
              alt={`Design System de banca digital: ${label}`}
              loading="lazy"
              decoding="async"
              className="block w-full h-auto"
            />
          </a>
        )}
        <button
          type="button"
          onClick={() => setInteractivo((v) => !v)}
          className="mt-3 inline-flex items-center gap-1 font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          {interactivo ? "Volver a la imagen" : "Ver interactivo en Figma"} <ArrowUpRight size={13} />
        </button>
      </div>
    </section>
  );
}

function Design() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const navLightbox = useCallback((dir: 1 | -1) => {
    setLightboxIndex((cur) => (cur === null ? cur : (cur + dir + DRIBBBLE_SHOTS.length) % DRIBBBLE_SHOTS.length));
  }, []);
  const { ref, visible } = useInView(0.1);

  return (
    <section id="design" className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
      <div
        ref={ref}
        className={`max-w-[1400px] mx-auto px-7 md:px-14 transition-[opacity,transform] duration-[800ms] ease-[ease] ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
        }`}
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between mb-8">
          <div>
            <h2 className="font-['Syne'] font-800 uppercase leading-[0.88] tracking-[-0.02em] text-foreground text-[clamp(3rem,9vw,7rem)]">
              Diseño UI
            </h2>
            <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-muted-foreground mt-1">
              <span className="font-['DM_Mono'] normal-case tracking-normal text-muted-foreground/60 mr-2">03</span>
              Exploraciones visuales
            </p>
          </div>
        </div>

        <p className="font-['Manrope'] font-300 text-[15px] leading-[1.8] text-muted-foreground max-w-xl mb-2">
          Ejercicios visuales desarrollados para practicar composición, jerarquía, componentes y patrones de interacción. Haz clic en cualquiera para verla más grande.
        </p>
        <p className="font-['Manrope'] font-300 text-[13px] leading-[1.7] text-muted-foreground/80 max-w-xl mb-10">
          No corresponden a productos validados ni a proyectos implementados para clientes.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {DRIBBBLE_SHOTS.map((s, i) => (
            <button
              key={s.img}
              onClick={() => setLightboxIndex(i)}
              className={`group relative overflow-hidden bg-muted border border-border cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                i < 2 ? "col-span-2 aspect-[2/1]" : "aspect-square"
              }`}
            >
              <img
                src={s.img}
                alt={s.title}
                loading="lazy"
                decoding="async"
                width={600}
                height={600}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-foreground opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90 transition-opacity duration-500" />
              <div className="absolute inset-0 flex items-center justify-center px-4 text-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300">
                <p className={`font-['Syne'] font-700 uppercase tracking-tight text-background leading-none ${
                  i < 2 ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"
                }`}>{s.title}</p>
              </div>
            </button>
          ))}
        </div>


        {lightboxIndex !== null && (
          <Lightbox shots={DRIBBBLE_SHOTS} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onNav={navLightbox} showDesc={false} />
        )}
      </div>
    </section>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────
const CERTIFICATIONS_DATA = [
  { title: "Diseño Gráfico", org: "Universidad del Bío-Bío", period: "2005 – 2010" },
  { title: "Técnico Topógrafo", org: "Duoc UC", period: "2015 – 2017" },
  { title: "Diplomado en Diseño de Productos UX/UI", org: "AIEP", period: "2023" },
  { title: "Ingeniería en Informática", org: "IPLACEX", period: "En curso desde 2025" },
];

const TOOLS_DATA = [
  { cat: "Uso habitual", items: ["Figma", "Auto Layout", "Componentes y variantes", "Prototipos interactivos", "Wireframes", "Illustrator", "Photoshop", "HTML y CSS"] },
  { cat: "Conocimientos aplicados o en desarrollo", items: ["JavaScript", "Tailwind CSS", "React", "TypeScript", "Python", "Supabase", "PostgreSQL"] },
  { cat: "UX/UI y producto", items: ["Flujos de usuario", "Arquitectura de información", "Diseño responsive", "Fundamentos de sistemas de diseño", "Componentes reutilizables", "Handoff a desarrollo", "Principios de usabilidad", "Fundamentos de accesibilidad"] },
  { cat: "Comunicación visual", items: ["Branding", "Diseño editorial", "Comunicación gráfica", "Producción audiovisual"] },
  { cat: "IA y productividad", items: ["Desarrollo asistido por IA", "Automatización de tareas", "Documentación y exploración técnica"] },
];

function About() {
  const { ref, visible } = useInView(0.1);
  const { ref: formacionRef, visible: formacionVisible } = useInView(0.1);

  return (
    <section id="about" className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
      <div className="max-w-[1400px] mx-auto px-7 md:px-14">
        <div
          ref={ref}
          className={`transition-[opacity,transform] duration-[800ms] ease-[ease] ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
          }`}
        >
          {/* Header — mismo patrón que las demás secciones: título a lo ancho y kicker debajo */}
          <div className="mb-12 md:mb-16">
            <h2 className="font-['Syne'] font-800 uppercase leading-[0.9] tracking-[-0.02em] text-foreground text-[clamp(2.25rem,5.5vw,4.5rem)]">
              Diseño de interfaces<br />
              orientado a producto<span className="text-muted-foreground">.</span>
            </h2>
            <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-muted-foreground mt-3">
              <span className="font-['DM_Mono'] normal-case tracking-normal text-muted-foreground/60 mr-2">04</span>
              Sobre mí
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 md:gap-16 lg:gap-24 items-start">
            {/* Left */}
            <div className="relative md:sticky md:top-28 max-w-md md:max-w-none">
              <span aria-hidden className="absolute -top-2.5 -left-2.5 w-5 h-5 border-t border-l border-foreground/40" />
              <span aria-hidden className="absolute -top-2.5 -right-2.5 w-5 h-5 border-t border-r border-foreground/40" />
              <span aria-hidden className="absolute -bottom-2.5 -left-2.5 w-5 h-5 border-b border-l border-foreground/40" />
              <span aria-hidden className="absolute -bottom-2.5 -right-2.5 w-5 h-5 border-b border-r border-foreground/40" />
              <img
                src="/yo.webp"
                alt="Patricio Soto (Patgsj), diseñador UX/UI — retrato"
                loading="lazy"
                decoding="async"
                className="w-full object-cover aspect-[4/5] object-top"
              />
              {/* floating label */}
              <div className="absolute bottom-6 left-6 bg-background px-4 py-3">
                <p className="font-['Syne'] font-700 text-base uppercase tracking-tight text-foreground">Patgsj<span className="text-muted-foreground">.</span></p>
                <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-widest text-muted-foreground">San Carlos, Ñuble</p>
              </div>
            </div>

            {/* Right */}
            <div className="flex flex-col gap-10">
              <div className="space-y-6 max-w-xl">
                <p className="font-['Syne'] font-700 text-lg uppercase tracking-tight text-muted-foreground pb-6 border-b border-border">Patricio Gustavo Soto Jofré</p>
                <p className="font-['Manrope'] font-normal text-[clamp(1.25rem,2vw,1.625rem)] leading-[1.4] text-foreground">
                  Soy diseñador gráfico hace más de diez años. Desde 2023 diseño interfaces y productos digitales.
                </p>
                <p className="font-['Manrope'] font-300 text-[15px] leading-[1.8] text-muted-foreground">
                  Lo que mejor hago es ordenar: tomo lo que un negocio necesita y lo convierto en pantallas que se entienden sin explicación. Hice un diplomado en diseño de productos UX/UI y estudio Ingeniería en Informática, así que hablo el idioma de quien programa. Ahora estoy aprendiendo más de pruebas con usuarios, accesibilidad y sistemas de diseño.
                </p>
              </div>

              <div>
                <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4 pb-4 border-b border-border">
                  Mi aporte a un equipo de producto
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {[
                    "Ojo para el detalle visual.",
                    "Diseño de interfaces y prototipos.",
                    "Fundamentos de sistemas de diseño.",
                    "Construcción de componentes reutilizables.",
                    "Comunicación con perfiles técnicos.",
                    "Organización de requerimientos y flujos.",
                    "Preparación de entregables para handoff.",
                    "Ganas de aprender y de que me corrijan.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground">
                      <span aria-hidden className="w-1 h-1 mt-2 bg-foreground/50 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                {["Figma", "Prototipado", "Arquitectura de información", "Fundamentos de sistemas de diseño", "Comunicación visual"].map((t) => (
                  <span
                    key={t}
                    className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.14em] border border-border px-3 py-2 text-muted-foreground hover:border-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Formación — fusionado bajo Sobre mí */}
        <div
          ref={formacionRef}
          className={`mt-24 md:mt-32 pt-16 md:pt-20 border-t border-border transition-[opacity,transform] duration-[800ms] ease-[ease] ${
            formacionVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
          }`}
        >
          <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between mb-12">
            <h3 className="font-['Syne'] font-800 uppercase leading-none tracking-[-0.02em] text-foreground text-[clamp(2.75rem,6.5vw,5.5rem)]">
              Formación
            </h3>
            <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Certificaciones y herramientas
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-16 md:gap-20">
            {/* Certifications */}
            <div>
              <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-6 pb-4 border-b border-border">
                Certificaciones y estudios
              </p>
              <div className="divide-y divide-border">
                {CERTIFICATIONS_DATA.map((c) => (
                  <div key={c.title} className="py-4 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="font-['Syne'] font-700 text-base uppercase tracking-tight text-foreground leading-snug">{c.title}</p>
                      <p className="font-['Manrope'] font-300 text-[12px] text-muted-foreground mt-0.5">{c.org}</p>
                    </div>
                    <span className="font-['DM_Mono'] text-[10px] text-muted-foreground whitespace-nowrap shrink-0">{c.period}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tools */}
            <div>
              <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-6 pb-4 border-b border-border">
                Herramientas
              </p>
              <div className="space-y-8">
                {TOOLS_DATA.map(({ cat, items }) => (
                  <div key={cat}>
                    <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-widest text-muted-foreground mb-3">{cat}</p>
                    <div className="flex flex-wrap gap-2">
                      {items.map((t) => (
                        <span
                          key={t}
                          className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.1em] border border-border px-3 py-2 text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Experience ───────────────────────────────────────────────────────────────
const EXP_DATA = [
  { n: "01", role: "Diseñador UX/UI independiente", company: "Proyecto con cliente y exploraciones propias", period: "2023 — Presente", type: "Independiente", desc: "Converso con el cliente, ordeno lo que necesita, dibujo los flujos y diseño las pantallas. Cuando sirve para decidir, armo un prototipo que funciona para probarlo con él." },
  { n: "02", role: "Diseñador gráfico", company: "Marcas, piezas impresas, redes y video", period: "Más de 10 años", type: "Freelance", desc: "Logos, manuales de marca, piezas para redes, video y material impreso. De ahí viene mi ojo para la tipografía, el orden y el detalle, que hoy llevo a las interfaces." },
  { n: "03", role: "Diseñador gráfico en faena minera", company: "Publisafe · Proyecto Teck Quebrada Blanca", period: "2022 — 2023", type: "Minería", desc: "Junto al equipo de seguridad convertía informes de incidentes y reglas de prevención en señalética y piezas que se entendieran de un vistazo. Esas piezas son confidenciales, por eso no las muestro aquí." },
  { n: "04", role: "Topógrafo", company: "Geodata Andina, Topovía y Axioma", period: "2015 — 2021", type: "Complementario", desc: "Levantamientos en terreno y planos para obras civiles y loteos. Me dejó la costumbre de medir dos veces y revisar cada dato antes de entregar." },
];

function Experience() {
  const { ref, visible } = useInView(0.1);

  return (
    <section id="experience" className="border-t border-border bg-foreground text-background pt-16 pb-20 md:pt-20 md:pb-32">
      <div
        ref={ref}
        className={`max-w-[1400px] mx-auto px-7 md:px-14 transition-[opacity,transform] duration-[800ms] ease-[ease] ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
        }`}
      >
        {/* Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between mb-16">
          <h2
            className="font-['Syne'] font-800 uppercase leading-none tracking-[-0.01em] text-background text-[clamp(3rem,8vw,7rem)]"
          >
            Experiencia
          </h2>
          <span className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.16em] text-background/50">
            <span className="font-['DM_Mono'] normal-case tracking-normal text-background/40 mr-2">05</span>
            Enfoque UX/UI desde 2023
          </span>
        </div>

        {/* Entries */}
        <div className="space-y-0 divide-y divide-background/10">
          {EXP_DATA.map(({ n, role, company, period, type, desc }, i) => (
            <div
              key={n}
              className={`grid grid-cols-1 md:grid-cols-[60px_1fr_1fr_180px] gap-4 group hover:translate-x-2 transition-transform duration-300 ${
                i === 0 ? "py-14" : "py-10"
              }`}
            >
              <span className="font-['DM_Mono'] text-[10px] text-background/50 pt-1">{n}</span>
              <div>
                <h3
                  className={`font-['Syne'] font-700 uppercase tracking-tight text-background leading-tight ${
                    i === 0 ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"
                  }`}
                >
                  {role}
                </h3>
                <p className="font-['Manrope'] font-300 text-[13px] text-background/50 mt-1">{company}</p>
              </div>
              <p className="font-['Manrope'] font-300 text-[13px] leading-[1.9] text-background/55 max-w-sm">{desc}</p>
              <div className="flex md:flex-col md:items-end gap-3 md:gap-2">
                <span className="font-['DM_Mono'] text-[10px] text-background/50 tracking-wide">{period}</span>
                <span
                  className={`font-['DM_Mono'] text-[9px] uppercase tracking-[0.15em] px-2.5 py-1 ${
                    i === 0 ? "bg-background text-foreground" : "border border-background/30 text-background/50"
                  }`}
                >
                  {type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA ──────────────────────────────────────────────────────────────────────
const CONTACTO_WHATSAPP = "56966640562";
const CONTACTO_CORREO = "patricio.gsj@gmail.com";
const CONTACTO_API = "https://patgsj-contacto.patricio-gsj.workers.dev";
/** Cuántas líneas ocupa el mensaje en la carta del sobre (0 a 6). */
const lineasCarta = (texto: string) => Math.min(6, Math.ceil(texto.trim().length / 30));

/** Confirmación del envío, con el lenguaje del sitio: grilla de puntos del hero, esquinas
 *  marcadas como el retrato, título en Syne, rótulos en DM Mono y tabla de datos con líneas. */
type Envio = { canal: "correo" | "whatsapp"; mensaje: string; contacto: string };

function AvisoEnviado({ envio, onClose }: { envio: Envio; onClose: () => void }) {
  const cerrarRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cerrarRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [onClose]);

  const porCorreo = envio.canal === "correo";
  const extracto = envio.mensaje.length > 140 ? `${envio.mensaje.slice(0, 140).trimEnd()}…` : envio.mensaje;
  const datos: [string, string][] = porCorreo
    ? [["Canal", "Correo"], ["Para", "Patricio Soto"], ["Te respondo a", envio.contacto], ["Respuesta", "Durante el día"]]
    : [["Canal", "WhatsApp"], ["Para", "Patricio Soto"], ["Estado", "Falta tocar Enviar"], ["Respuesta", "Durante el día"]];
  const esquina = "absolute w-5 h-5 border-foreground";

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={onClose}
      className="fixed inset-0 z-[300] flex items-center justify-center px-6 py-10 overflow-y-auto bg-white/[0.94] backdrop-blur-[6px]"
    >
      {/* La grilla de precisión del hero, de fondo */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none [background-image:radial-gradient(circle,rgba(13,13,13,0.28)_2px,transparent_2.5px),linear-gradient(to_right,rgba(13,13,13,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(13,13,13,0.05)_1px,transparent_1px)] [background-size:48px_48px]"
        style={{
          WebkitMaskImage: "radial-gradient(ellipse at center, transparent 0%, transparent 30%, black 75%)",
          maskImage: "radial-gradient(ellipse at center, transparent 0%, transparent 30%, black 75%)",
        }}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="aviso-enviado-titulo"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[560px] bg-background border border-border"
      >
        {/* Esquinas marcadas, como el retrato de Sobre mí */}
        <span aria-hidden className={`${esquina} -top-2.5 -left-2.5 border-t border-l`} />
        <span aria-hidden className={`${esquina} -top-2.5 -right-2.5 border-t border-r`} />
        <span aria-hidden className={`${esquina} -bottom-2.5 -left-2.5 border-b border-l`} />
        <span aria-hidden className={`${esquina} -bottom-2.5 -right-2.5 border-b border-r`} />

        {/* Barra superior */}
        <div className="flex items-center justify-between border-b border-border px-7 md:px-10 h-[52px]">
          <p className="font-['DM_Mono'] text-[11px] text-muted-foreground">
            06 — {porCorreo ? "Mensaje enviado" : "Mensaje listo"}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar aviso"
            className="-mr-2 p-2 text-muted-foreground hover:text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-7 md:px-10 pt-9 pb-10">
          <motion.span
            aria-hidden
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex h-12 w-12 items-center justify-center bg-foreground text-background mb-7"
          >
            <Check size={22} strokeWidth={2.5} />
          </motion.span>

          <h3
            id="aviso-enviado-titulo"
            className="font-['Syne'] font-800 uppercase leading-[0.92] tracking-[-0.02em] text-foreground text-[clamp(2.4rem,7vw,3.6rem)]"
          >
            {porCorreo ? <>Mensaje<br />enviado</> : <>Listo para<br />enviar</>}
            <span className="text-muted-foreground">.</span>
          </h3>
          <p className="font-['Manrope'] font-300 text-[15px] leading-[1.75] text-muted-foreground mt-5 max-w-md">
            {porCorreo
              ? "Tu mensaje ya está en mi correo. Lo leo hoy mismo y te respondo por el medio que dejaste."
              : "Se abrió WhatsApp con tu mensaje escrito. Solo falta que toques Enviar allá y me llega al tiro."}
          </p>

          {extracto && (
            <blockquote className="mt-7 border-l-2 border-foreground pl-5">
              <p className="font-['Manrope'] font-300 text-[14px] leading-[1.7] text-foreground italic break-words">“{extracto}”</p>
            </blockquote>
          )}

          <dl className="grid grid-cols-2 border-t border-border mt-8">
            {datos.map(([dato, valor]) => (
              <div key={dato} className="border-b border-border py-3.5 pr-4 min-w-0">
                <dt className="font-['Manrope'] font-normal text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-1">{dato}</dt>
                <dd className="font-['Manrope'] font-medium text-[14px] text-foreground truncate">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 mt-9">
            <button
              ref={cerrarRef}
              type="button"
              onClick={onClose}
              className="group inline-flex items-center gap-2.5 font-['Manrope'] font-600 text-[13px] uppercase tracking-[0.12em] border border-foreground bg-foreground text-background px-6 py-4 hover:bg-transparent hover:text-foreground transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              Seguir mirando
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={() => { onClose(); scrollTo("work"); }}
              className="group inline-flex items-center gap-2 font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              <span className="w-14 h-[1px] bg-foreground inline-block origin-left scale-x-[0.571] group-hover:scale-x-100 transition-transform duration-300" />
              Ver proyectos
            </button>
          </div>
        </div>

        {/* Pie con la firma del sitio */}
        <div className="flex items-center justify-between border-t border-border bg-foreground text-background px-7 md:px-10 py-4">
          <span className="font-['Syne'] font-800 text-[18px] uppercase tracking-[-0.01em] leading-none">
            Patgsj<span className="text-background/40">.</span>
          </span>
          <span className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.16em] text-background/60">San Carlos, Ñuble</span>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

function CTA() {
  const { ref, visible } = useInView(0.1);
  const sobreRef = useRef<HTMLIFrameElement>(null);
  const mensajeRef = useRef<HTMLTextAreaElement>(null);
  const [mensaje, setMensaje] = useState("");
  const [contacto, setContacto] = useState("");
  const [trampa, setTrampa] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [enviado, setEnviado] = useState<Envio | null>(null);

  // El sobre vive en un iframe y expone set(líneas) y send().
  const sobre = () =>
    (sobreRef.current?.contentWindow as (Window & { hairline?: { figure?: { set: (n: number) => void; send: () => void } } }) | null)
      ?.hairline?.figure;

  const escribir = (texto: string) => {
    setMensaje(texto);
    setAviso("");
    sobre()?.set(lineasCarta(texto));
  };

  const enviar = async (canal: "whatsapp" | "correo") => {
    const texto = mensaje.trim();
    if (!texto) {
      setAviso("Escribe tu mensaje primero.");
      irAlMensaje();
      return;
    }
    if (canal === "whatsapp") {
      sobre()?.send();
      window.open(`https://wa.me/${CONTACTO_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank", "noopener,noreferrer");
      setMensaje("");
      setAviso("");
      setEnviado({ canal: "whatsapp", mensaje: texto, contacto: "" });
      return;
    }
    // Por correo: el mensaje llega directo a mi correo, sin abrir el programa de correo de la visita.
    if (!contacto.trim()) {
      setAviso("Déjame tu correo o WhatsApp para poder responderte.");
      document.getElementById("contacto-respuesta")?.focus();
      return;
    }
    setEnviando(true);
    setAviso("Enviando…");
    try {
      // El hosting bloquea los POST a PHP con su filtro anti-robots, así que el correo sale por un
      // Cloudflare Worker (carpeta contacto-worker) que lo envía con Resend a mi Gmail.
      const control = new AbortController();
      const espera = setTimeout(() => control.abort(), 15000);
      const r = await fetch(CONTACTO_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: texto, contacto: contacto.trim(), sitio: trampa }),
        signal: control.signal,
      }).finally(() => clearTimeout(espera));
      const datos = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || !datos.ok) throw new Error(datos.error || "envio");
      sobre()?.send();
      setMensaje("");
      setContacto("");
      setAviso("");
      setEnviado({ canal: "correo", mensaje: texto, contacto: contacto.trim() });
    } catch (e) {
      setAviso(
        (e as Error).message === "limite"
          ? "Enviaste varios mensajes seguidos. Intenta de nuevo en un rato o escríbeme por WhatsApp."
          : `No se pudo enviar. Escríbeme a ${CONTACTO_CORREO} o por WhatsApp.`,
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section id="contact" className="border-t border-border pt-16 pb-24 md:pt-20 md:pb-36">
      <AnimatePresence>{enviado && <AvisoEnviado envio={enviado} onClose={() => setEnviado(null)} />}</AnimatePresence>
      <div
        ref={ref}
        className={`max-w-[1400px] mx-auto px-7 md:px-14 transition-[opacity,transform] duration-[800ms] ease-[ease] ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-x-16 gap-y-10">
          <div>
          <p className="font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-8">
            <span className="font-['DM_Mono'] normal-case tracking-normal text-muted-foreground/60 mr-2">06</span>
            Disponible para oportunidades UX/UI
          </p>
          <h2
            className="font-['Syne'] font-800 uppercase leading-[0.94] tracking-[-0.01em] text-foreground text-[clamp(1.9rem,6.2vw,5.75rem)] max-w-3xl"
          >
            Conversemos<br />sobre cómo puedo<br />
            <em className="not-italic text-muted-foreground">aportar a tu equipo.</em>
          </h2>
          </div>

          <div className="w-full max-w-md md:w-[30rem] md:max-w-none">
            {/* Sobre animado: la carta se llena mientras se escribe y parte al enviar */}
            <iframe
              ref={sobreRef}
              src="/hairline/sobre.html"
              title="Animación: un sobre cuya carta se llena con tu mensaje"
              tabIndex={-1}
              aria-hidden="true"
              className="block w-[115%] -ml-[7.5%] md:w-[150%] md:-ml-[25%] aspect-[5/4] -mt-[14%] -mb-[10%] md:-mt-[12%] md:-mb-[16%] border-0 bg-transparent"
            />
            <div className="space-y-7">
            <form
              className="relative space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                enviar("whatsapp");
              }}
            >
              <label htmlFor="mensaje-contacto" className="block font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Tu mensaje
              </label>
              <textarea
                id="mensaje-contacto"
                ref={mensajeRef}
                value={mensaje}
                onChange={(e) => escribir(e.target.value)}
                rows={4}
                placeholder="Hola Patricio, te escribo por…"
                className="block w-full resize-none border border-border bg-transparent px-4 py-3 font-['Manrope'] font-300 text-[15px] leading-[1.7] text-foreground placeholder:text-muted-foreground/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              />
              <label htmlFor="contacto-respuesta" className="block pt-2 font-['Manrope'] font-300 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Tu correo o WhatsApp
              </label>
              <input
                id="contacto-respuesta"
                type="text"
                autoComplete="email"
                value={contacto}
                onChange={(e) => { setContacto(e.target.value); setAviso(""); }}
                placeholder="Para poder responderte"
                className="block w-full border border-border bg-transparent px-4 py-3 font-['Manrope'] font-300 text-[15px] text-foreground placeholder:text-muted-foreground/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              />
              {/* Campo trampa para robots: oculto para las personas */}
              <input
                type="text"
                name="sitio"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={trampa}
                onChange={(e) => setTrampa(e.target.value)}
                className="absolute -left-[9999px] w-px h-px opacity-0"
              />
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="group inline-flex items-center gap-2.5 font-['Manrope'] font-600 text-[13px] uppercase tracking-[0.12em] border border-foreground bg-foreground text-background px-6 py-4 hover:bg-transparent hover:text-foreground transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  Enviar por WhatsApp <ArrowUpRight size={14} className="transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => enviar("correo")}
                  disabled={enviando}
                  className="inline-flex items-center gap-2.5 font-['Manrope'] font-600 text-[13px] uppercase tracking-[0.12em] border border-foreground text-foreground px-6 py-4 hover:bg-foreground hover:text-background transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {enviando ? "Enviando…" : "Por correo"}
                </button>
              </div>
              <p aria-live="polite" className="min-h-[1.5em] font-['Manrope'] font-300 text-[13px] text-muted-foreground">
                {aviso}
              </p>
            </form>
            <div className="flex gap-6 pt-1">
              {[
                { label: "Ver LinkedIn", href: "https://www.linkedin.com/in/patgsj/" },
                { label: "GitHub", href: "https://github.com/Patgsj" },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href !== "#" ? "_blank" : undefined}
                  rel={href !== "#" ? "noopener noreferrer" : undefined}
                  className="font-['Manrope'] font-300 text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {label}
                </a>
              ))}
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const { ref, visible } = useInView(0.1);

  return (
    <footer
      ref={ref}
      className={`border-t border-border bg-foreground text-background transition-[opacity,transform] duration-[800ms] ease-[ease] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[24px]"
      }`}
    >
      {/* Big name */}
      <div className="max-w-[1400px] mx-auto px-7 md:px-14 py-10">
        <div
          className="font-['Syne'] font-800 uppercase leading-none tracking-[-0.02em] text-background select-none text-[clamp(2.5rem,7vw,6.5rem)]"
        >
          Patgsj<span className="text-background/40">.</span>
        </div>
      </div>

      {/* Navigation + contact */}
      <div className="border-t border-background/10 max-w-[1400px] mx-auto px-7 md:px-14 py-14 grid grid-cols-2 gap-10">
        <div>
          <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.2em] text-background/50 mb-4">Navegación</p>
          <div className="flex flex-col items-start gap-2.5">
            {NAV_ITEMS.map(([label, id]) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="font-['Manrope'] font-300 text-[13px] text-background/70 hover:text-background transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.2em] text-background/50 mb-4">Contacto</p>
          <div className="flex flex-col items-start gap-2.5">
            {[
              { label: "WhatsApp", href: "https://wa.me/56966640562" },
              { label: "Email", href: "https://mail.google.com/mail/?view=cm&fs=1&to=patricio.gsj@gmail.com" },
              { label: "LinkedIn", href: "https://www.linkedin.com/in/patgsj/" },
              { label: "GitHub", href: "https://github.com/Patgsj" },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="font-['Manrope'] font-300 text-[13px] text-background/70 hover:text-background transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-background/10 max-w-[1400px] mx-auto px-7 md:px-14 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.16em] text-background/50">
          © 2026 Patricio Soto. Diseño y desarrollo propio.
        </p>
        <p className="font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.16em] text-background/50">
          San Carlos, Ñuble, Chile
        </p>
        <button
          onClick={() => scrollTo("hero")}
          className="inline-flex items-center gap-1 font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.16em] text-background/50 hover:text-background transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
        >
          <ArrowUp size={12} /> Inicio
        </button>
      </div>
    </footer>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
        <div aria-hidden className="grain-overlay" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] font-['Manrope'] font-600 text-[11px] uppercase tracking-[0.12em] bg-foreground text-background px-5 py-3"
        >
          Saltar al contenido
        </a>
        <Nav />
        <main id="main">
          <Hero />
          <Work />
          <DesignSystem />
          <Design />
          <About />
          <Experience />
          <CTA />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
