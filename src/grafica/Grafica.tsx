import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Volume2, VolumeX } from "lucide-react";

// Página de diseño gráfico y video. No tiene enlace desde el portafolio: se comparte con el link
// (patgsj.cl/grafica/) en postulaciones de diseño gráfico. Sigue la línea visual del portafolio.

type Reel = { src: string; titulo: string; para: string; nota: string };

const REELS: Reel[] = [
  { src: "laspilcas-general", titulo: "Parcelas Las Pilcas", para: "Arriagada Consultores", nota: "Reel para vender parcelas en San Fabián: paisaje, ubicación y llamado a visitar." },
  { src: "arriagada-arrayan", titulo: "El Arrayán", para: "Arriagada Consultores", nota: "Zoom desde el satélite hasta el predio, con los lotes dibujados encima." },
  { src: "ytr-pullay", titulo: "Replanteo en Pullay", para: "YTR Constructora", nota: "Muestra el terreno, los lotes y el contacto, todo en 17 segundos." },
  { src: "toponuble-subdividir", titulo: "¿Tienes un terreno?", para: "TopoÑuble", nota: "Explica en simple cómo se subdivide un terreno rural." },
  { src: "laspilcas-visitas", titulo: "Agenda tu visita", para: "Arriagada Consultores", nota: "Versión corta para invitar a conocer las parcelas en persona." },
  { src: "arriagada-laspilcas", titulo: "Las Pilcas desde arriba", para: "Arriagada Consultores", nota: "Del paisaje al plano: termina con los lotes sobre la imagen satelital." },
  { src: "toponuble-ninhue", titulo: "Caso real en Ninhue", para: "TopoÑuble", nota: "Un trabajo terminado, contado en 12 segundos." },
];
const reel = (n: string) => `/grafica/reels/${n}`;

const MARCA: [string, string][] = [
  ["pagina-1-portada", "Portada"],
  ["pagina-3-la-marca", "La marca"],
  ["pagina-5-el-logo", "El logo"],
  ["pagina-6-color", "Color"],
  ["pagina-7-tipografia-y-voz", "Tipografía y voz"],
  ["pagina-8-sobre-fotos", "El logo sobre fotos"],
  ["pagina-9-buen-uso", "Buen uso"],
  ["pagina-4-por-que-verde", "Por qué verde"],
];


// Logos y marcas antiguas, del disco D (elegidas por Patricio el 01-12-2026).
type Marca = { id: string; nombre: string; rubro: string; anio: string; nota: string; fotos: string[]; fondo?: string };
const MARCAS: Marca[] = [
  { id: "arena", nombre: "Arena Vicuña", rubro: "Club de pádel y vóley · San Carlos", anio: "2022", nota: "Probé varias líneas antes de llegar a la final: un nombre grande que se lee de lejos, en morado y azul, y la versión para el perfil de Instagram.", fotos: ["arena-1", "arena-2", "arena-3", "arena-4"] },
  { id: "ytr", nombre: "YTR", rubro: "Ingenieros consultores", anio: "2024", nota: "Logo y tarjetas de presentación para una empresa de ingeniería y construcción.", fotos: ["ytr-1", "ytr-2"], fondo: "#e9e6e1" },
  { id: "geonuble", nombre: "GeoÑuble", rubro: "Ingeniería y topografía", anio: "2018", nota: "Marca para un emprendimiento propio de topografía: logo, tarjetas y banner para la web.", fotos: ["geonuble-1", "geonuble-2", "geonuble-3"] },
  { id: "batudahue", nombre: "Agrícola Batudahue", rubro: "Empresa agrícola", anio: "2022", nota: "Logo con hojas que forman un círculo. Presenté tres opciones de color para que el cliente eligiera.", fotos: ["batudahue-1", "batudahue-2"] },
  { id: "aguilera", nombre: "Claudio Aguilera", rubro: "Desarrollo web", anio: "2024", nota: "Logo para un desarrollador: el símbolo son los signos de código, dibujados como una cinta.", fotos: ["aguilera-1", "aguilera-2"] },
  { id: "minerals", nombre: "Minerals", rubro: "Marca ficticia", anio: "2023", nota: "Ejercicio propio: marca para una minera inventada, con íconos de seguridad que siguen la misma línea.", fotos: ["minerals-1", "minerals-2"] },
];
const marca = (n: string) => `/grafica/marcas/${n}.webp`;
const PALTAS = ["paltas-1", "paltas-2", "paltas-3", "paltas-4"];

const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Un reel vertical: parte solo y en silencio cuando aparece en pantalla, y se detiene al salir. */
function VideoReel({ r, i }: { r: Reel; i: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [mudo, setMudo] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v || reducido()) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 },
    );
    obs.observe(v);
    return () => obs.disconnect();
  }, []);

  const alternarSonido = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMudo(v.muted);
    if (v.paused) v.play().catch(() => {});
  };

  return (
    <figure className="flex flex-col">
      <div className="relative aspect-[9/16] bg-foreground border border-border overflow-hidden">
        <video
          ref={ref}
          src={`${reel(r.src)}.mp4`}
          poster={`${reel(r.src)}.jpg`}
          muted
          loop
          playsInline
          preload="none"
          controls={reducido()}
          aria-label={`Reel: ${r.titulo}, para ${r.para}`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <button
          type="button"
          onClick={alternarSonido}
          aria-label={mudo ? `Activar sonido de ${r.titulo}` : `Silenciar ${r.titulo}`}
          className="absolute bottom-3 right-3 inline-flex items-center justify-center w-9 h-9 bg-background/90 text-foreground hover:bg-background transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
        >
          {mudo ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
      <figcaption className="mt-4">
        <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-1.5">{String(i + 1).padStart(2, "0")} · {r.para}</p>
        <p className="font-['Syne'] font-700 text-lg uppercase tracking-tight text-foreground leading-tight">{r.titulo}</p>
        <p className="font-['Manrope'] font-300 text-[13px] leading-[1.6] text-muted-foreground mt-1.5">{r.nota}</p>
      </figcaption>
    </figure>
  );
}

function Titulo({ n, titulo, bajada, chico = false }: { n: string; titulo: string; bajada: string; chico?: boolean }) {
  return (
    <div className="mb-10 md:mb-14">
      <p className="font-['DM_Mono'] text-[13px] text-muted-foreground mb-3">{n}</p>
      <h2 className={`font-['Syne'] font-800 uppercase leading-[0.9] tracking-[-0.02em] text-foreground ${chico ? "text-[clamp(2.25rem,4.2vw,3.75rem)]" : "text-[clamp(2.5rem,7vw,5.5rem)]"}`}>
        {titulo}
      </h2>
      <p className="font-['Manrope'] font-normal text-[15px] leading-[1.8] text-muted-foreground max-w-xl mt-5">{bajada}</p>
    </div>
  );
}

export default function Grafica() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <div aria-hidden className="grain-overlay" />

      <header className="sticky top-0 z-50 border-b border-[rgba(13,13,13,0.07)] bg-white/[0.97] backdrop-blur-[20px]">
        <div className="max-w-[1400px] mx-auto px-7 md:px-14 h-[60px] flex items-center justify-between">
          <a href="/" className="font-['Syne'] font-800 text-[22px] uppercase tracking-[-0.01em] text-foreground leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground">
            Patgsj<span className="text-muted-foreground">.</span>
          </a>
          <a
            href="/"
            className="inline-flex items-center gap-2 font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            <ArrowLeft size={14} /> Portafolio UX/UI
          </a>
        </div>
      </header>

      <main>
        {/* Portada */}
        <section className="max-w-[1400px] mx-auto px-7 md:px-14 pt-16 pb-16 md:pt-24 md:pb-24">
          <p className="font-['Manrope'] font-500 text-[13px] md:text-base uppercase tracking-[0.2em] text-muted-foreground mb-6">
            Patricio Soto · Diseñador gráfico
          </p>
          <h1 className="font-['Syne'] font-800 uppercase leading-[0.88] tracking-[-0.03em] text-foreground text-[clamp(3.25rem,11vw,9rem)]">
            Gráfica<br />y video<span className="text-muted-foreground">.</span>
          </h1>
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end mt-10">
            <p className="font-['Manrope'] font-normal text-[clamp(1.125rem,1.8vw,1.5rem)] leading-[1.45] text-foreground max-w-2xl">
              Reels para redes sociales y diseño de marca. Los videos los hice para negocios reales: sirven para vender parcelas, ofrecer servicios de topografía y mostrar trabajos terminados.
            </p>
            <dl className="grid grid-cols-3 border-t border-border min-w-[280px]">
              {[["7", "Reels"], ["7", "Logos"], ["1", "Manual de marca"]].map(([n, t]) => (
                <div key={t} className="pt-4 pr-4">
                  <dd className="font-['Syne'] font-800 text-3xl text-foreground leading-none">{n}</dd>
                  <dt className="font-['Manrope'] font-normal text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-2">{t}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Reels */}
        <section className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
          <div className="max-w-[1400px] mx-auto px-7 md:px-14">
            <Titulo
              n="01 — Redes sociales"
              titulo="Reels"
              bajada="Formato vertical para Instagram, Facebook y WhatsApp. Cada uno dice una sola cosa y termina con una forma de contacto. Parten en silencio; toca el parlante para escucharlos."
            />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12">
              {REELS.map((r, i) => (
                <VideoReel key={r.src} r={r} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* Logos y marcas */}
        <section className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
          <div className="max-w-[1400px] mx-auto px-7 md:px-14">
            <Titulo
              n="02 — Identidad"
              titulo="Logos y marcas"
              bajada="Marcas para negocios de la zona y algunos ejercicios propios. Toca cualquier imagen para verla en grande."
            />
            <div className="divide-y divide-border border-y border-border">
              {MARCAS.map((m, i) => (
                <article key={m.id} className="grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-14 py-12 md:py-16">
                  <div>
                    <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-3">{String(i + 1).padStart(2, "0")} · {m.anio}</p>
                    <h3 className="font-['Syne'] font-800 text-3xl md:text-4xl uppercase tracking-tight text-foreground leading-none">{m.nombre}</h3>
                    <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-3">{m.rubro}</p>
                    <p className="font-['Manrope'] font-300 text-[14px] leading-[1.7] text-muted-foreground mt-5 max-w-sm">{m.nota}</p>
                  </div>
                  <div className={`grid gap-4 ${m.fotos.length > 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
                    {m.fotos.map((f, j) => (
                      <a
                        key={f}
                        href={marca(f)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Ver en grande: ${m.nombre}, imagen ${j + 1}`}
                        style={{ backgroundColor: m.fondo ?? "#f2f2f0" }}
                        className={`group block overflow-hidden border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                          m.fotos.length === 3 && j === 0 ? "col-span-2" : ""
                        }`}
                      >
                        <span className="flex items-center justify-center aspect-[16/10] p-5 md:p-8">
                          <img
                            src={marca(f)}
                            alt={`${m.nombre}: imagen ${j + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="max-w-full max-h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </span>
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-16 md:mt-20 grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-14">
              <div>
                <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mb-3">Redes sociales · 2025</p>
                <h3 className="font-['Syne'] font-800 text-3xl md:text-4xl uppercase tracking-tight text-foreground leading-none">Ñublensinas</h3>
                <p className="font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-3">Paltas Hass</p>
                <p className="font-['Manrope'] font-300 text-[14px] leading-[1.7] text-muted-foreground mt-5 max-w-sm">
                  Piezas para historias de Instagram y WhatsApp: precios por calibre y el pedido directo con un toque.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {PALTAS.map((f, j) => (
                  <a
                    key={f}
                    href={marca(f)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ver en grande: pieza ${j + 1} de Ñublensinas`}
                    className="group block overflow-hidden border border-border bg-[#f2f2f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    <img
                      src={marca(f)}
                      alt={`Ñublensinas: pieza para redes ${j + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="block w-full aspect-[9/16] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Marca */}
        <section className="border-t border-border bg-[#f9f9f7] pt-16 pb-20 md:pt-20 md:pb-32">
          <div className="max-w-[1400px] mx-auto px-7 md:px-14">
            <Titulo
              n="03 — Manual de marca"
              titulo="Marca SinergiaFit"
              bajada="Propuesta de marca para una empresa de pausas activas. El símbolo son círculos que forman una S y un infinito: movimiento que no se detiene. El manual explica cómo usar el logo, los colores y la tipografía para que todo se vea igual."
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {MARCA.map(([img, titulo]) => (
                <a
                  key={img}
                  href={`/grafica/marca/${img}.webp`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir la lámina «${titulo}» en tamaño completo`}
                  className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <span className="block aspect-[17/22] overflow-hidden border border-border bg-background">
                    <img
                      src={`/grafica/marca/${img}.webp`}
                      alt={`Manual de marca SinergiaFit: ${titulo}`}
                      loading="lazy"
                      decoding="async"
                      className="block w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="mt-3 flex items-center justify-between font-['Manrope'] font-500 text-[11px] uppercase tracking-[0.14em] text-foreground">
                    {titulo}
                    <ArrowUpRight size={13} className="text-muted-foreground group-hover:text-foreground transition-colors" />
                  </span>
                </a>
              ))}
            </div>
            <p className="mt-8 font-['Manrope'] font-light text-[12px] leading-[1.7] text-muted-foreground/80 max-w-2xl">
              Propuesta hecha en equipo; SinergiaFit no la encargó. El caso completo, con el rediseño del sitio, está en el portafolio.
            </p>
          </div>
        </section>

        {/* Animación */}
        <section className="border-t border-border pt-16 pb-20 md:pt-20 md:pb-32">
          <div className="max-w-[1400px] mx-auto px-7 md:px-14 grid gap-10 md:grid-cols-2 md:gap-14 md:items-center">
            <div>
              <Titulo
                chico
                n="04 — Animación"
                titulo="Componentes en movimiento"
                bajada="Animación de los componentes de mi sistema de diseño para una app bancaria. La publiqué en LinkedIn para mostrar cómo responde cada pieza."
              />
              <a
                href="/#design-system"
                className="inline-flex items-center gap-2 border border-foreground px-5 py-3 font-['Manrope'] font-medium text-[12px] uppercase tracking-[0.14em] text-foreground hover:bg-foreground hover:text-background transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                Ver el sistema de diseño <ArrowUpRight size={14} />
              </a>
            </div>
            <video
              src="/design-system/animaciones.mp4"
              muted
              loop
              playsInline
              autoPlay
              controls
              preload="metadata"
              aria-label="Animación de los componentes del sistema de diseño"
              className="block w-full border border-border bg-muted"
            />
          </div>
        </section>

        {/* Contacto */}
        <section className="border-t border-border bg-foreground text-background pt-16 pb-20 md:pt-20 md:pb-28">
          <div className="max-w-[1400px] mx-auto px-7 md:px-14">
            <h2 className="font-['Syne'] font-800 uppercase leading-[0.94] tracking-[-0.01em] text-[clamp(2rem,6vw,5rem)] max-w-4xl">
              ¿Hacemos algo<br />
              <span className="text-background/50">para tu marca?</span>
            </h2>
            <div className="flex flex-wrap gap-3 mt-10">
              {[
                { label: "WhatsApp", href: "https://wa.me/56966640562" },
                { label: "Correo", href: "https://mail.google.com/mail/?view=cm&fs=1&to=patricio.gsj@gmail.com" },
                { label: "LinkedIn", href: "https://www.linkedin.com/in/patgsj/" },
              ].map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-background px-6 py-4 font-['Manrope'] font-600 text-[13px] uppercase tracking-[0.12em] hover:bg-background hover:text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
                >
                  {label} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
            <p className="mt-12 font-['Manrope'] font-300 text-[10px] uppercase tracking-[0.16em] text-background/50">
              © 2026 Patricio Soto · San Carlos, Ñuble, Chile
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
