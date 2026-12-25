const c = window.DNANDOS;
const $ = (s) => document.querySelector(s);
const todos = (s, fn) => document.querySelectorAll(s).forEach(fn);
const numero = c.whatsapp.replace(/\D/g, "");
const pronto = "Muy pronto podrás escribirnos por WhatsApp.";
const escribir = (texto) => window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");

// Datos de config.js: lo que está vacío no se muestra.
todos("[data-dato]", (el) => {
  const clave = el.dataset.dato;
  const n = clave.startsWith("precio-") && clave.slice(7);
  const valor = n ? c.precios[n] : c[clave];
  if (!valor) (el.closest("dl > div") || el).hidden = true;
  else if (clave === "whatsapp") el.textContent = "WhatsApp: +" + numero;
  else el.textContent = n ? valor + " por noche" : valor;
});
todos("[data-enlace]", (el) => { const u = c[el.dataset.enlace]; if (u) el.href = u; else el.hidden = true; });
if (c.mapa) { $("#mapa").href = c.mapa; $("#mapa").hidden = false; }

// Menú en pantallas pequeñas
const menu = $("#menu"), hamb = $(".hamburguesa");
const abrirMenu = (si) => {
  menu.classList.toggle("abierto", si);
  document.documentElement.classList.toggle("fija", si);
  hamb.setAttribute("aria-expanded", si);
  hamb.setAttribute("aria-label", si ? "Cerrar menú" : "Abrir menú");
};
abrirMenu(false);
hamb.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
$(".cabecera").addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("abierto")) { abrirMenu(false); hamb.focus(); }
});
matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) abrirMenu(false); });

// Desplazamiento suave hacia cada sección; se detiene si el visitante toca o usa la rueda.
let viaje;
const parar = () => cancelAnimationFrame(viaje);
["wheel", "touchstart", "keydown"].forEach((ev) => addEventListener(ev, parar, { passive: true }));
const irA = (destino) => {
  parar();
  const meta = () => {
    const y = destino.id === "inicio" ? 0 : destino.getBoundingClientRect().top + scrollY - $(".cabecera").offsetHeight - (destino.id === "reservar" ? 24 : 0);
    return Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return scrollTo(0, meta());
  const desde = scrollY;
  const dura = Math.min(1300, 600 + Math.abs(meta() - desde) * 0.15);
  const t0 = performance.now();
  const paso = (t) => {
    const p = Math.max(0, Math.min(1, (t - t0) / dura));
    const e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    scrollTo(0, desde + (meta() - desde) * e);
    if (p < 1) viaje = requestAnimationFrame(paso);
  };
  viaje = requestAnimationFrame(paso);
};
todos('a[href^="#"]', (a) => a.addEventListener("click", (e) => {
  const destino = $(a.getAttribute("href"));
  e.preventDefault();
  a.closest("dialog")?.close();
  history.pushState(null, "", a.getAttribute("href"));
  destino.tabIndex = -1;
  destino.focus({ preventScroll: true });
  irA(destino);
}));

// Botón flotante de WhatsApp
let reloj;
$("#whatsapp").addEventListener("click", () => {
  if (numero) return escribir("Hola, quisiera más información sobre D'Nandos Cusco.");
  $("#globo").textContent = pronto;
  clearTimeout(reloj);
  reloj = setTimeout(() => { $("#globo").textContent = ""; }, 5000);
});

// Consulta de fechas
const f = $("#formulario");
const iso = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const sumar = (s, dias) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + dias); return iso(d); };
const bonita = (s) => new Date(s + "T12:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
const hoy = iso(new Date());
f.llegada.min = hoy;
f.salida.min = sumar(hoy, 1);
f.llegada.addEventListener("change", () => {
  if (!f.llegada.value) return;
  f.salida.min = sumar(f.llegada.value, 1);
  if (f.salida.value && f.salida.value < f.salida.min) f.salida.value = f.salida.min;
});
const vacias = () => todos(".fecha", (l) => l.classList.toggle("vacia", !l.querySelector("input").value));
f.addEventListener("input", vacias);
f.addEventListener("change", vacias);
vacias();
// Máximo de personas por ambiente; sin elegir o con todo el departamento, el total.
const cupo = { 1: 2, 2: 2, 3: 6, 4: 2 };
const ajustar = () => {
  f.personas.max = cupo[f.habitacion.value] || 12;
  if (Number(f.personas.value) > Number(f.personas.max)) f.personas.value = f.personas.max;
};
f.habitacion.addEventListener("change", ajustar);
todos("[data-elegir]", (a) => a.addEventListener("click", () => {
  f.habitacion.value = a.dataset.elegir;
  ajustar();
}));
f.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!numero) { $("#estado").textContent = pronto; return; }
  const h = f.habitacion.value;
  const cuarto = h === "todo" ? "todo el departamento" : h === "4" ? "el monoambiente 4" : h ? `la habitación ${h}` : "un ambiente";
  const p = Number(f.personas.value);
  escribir(`Hola, quisiera consultar ${cuarto} en D'Nandos Cusco del ${bonita(f.llegada.value)} al ${bonita(f.salida.value)} para ${p} ${p === 1 ? "persona" : "personas"}.`);
});

// Información legal: abre en el apartado elegido
todos("[data-legal]", (b) => b.addEventListener("click", () => {
  const d = $("#legal"), parte = $("#legal-" + b.dataset.legal);
  d.showModal();
  d.scrollTop = b.dataset.legal === "aviso" ? 0 : parte.offsetTop - 16;
}));

// Galerías: cada tarjeta toma sus fotos de la ficha del cuarto, en el mismo orden
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const mover = (tira, n, suave) => tira.scrollTo({ left: n * tira.clientWidth, behavior: suave && !quieto.matches ? "smooth" : "instant" });
const actual = (tira) => Math.round(tira.scrollLeft / (tira.clientWidth || 1));
const flecha = (clase, nombre, trazo) => `<button type="button" class="flecha ${clase}" aria-label="${nombre}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${trazo}"/></svg></button>`;
const animar = (carrete, alCambiar) => {
  const tira = carrete.querySelector(".tira");
  carrete.insertAdjacentHTML("beforeend", flecha("antes", "Foto anterior", "m12 4-6 6 6 6") + flecha("despues", "Foto siguiente", "m8 4 6 6-6 6") + '<span class="cuenta" aria-hidden="true"></span>');
  const antes = carrete.querySelector(".antes"), despues = carrete.querySelector(".despues");
  const pintar = () => {
    const n = actual(tira), total = tira.children.length;
    antes.disabled = n <= 0;
    despues.disabled = n >= total - 1;
    carrete.querySelector(".cuenta").textContent = `${n + 1} / ${total}`;
    alCambiar?.(n, total);
  };
  antes.addEventListener("click", () => mover(tira, actual(tira) - 1, true));
  despues.addEventListener("click", () => mover(tira, actual(tira) + 1, true));
  tira.addEventListener("scroll", pintar, { passive: true });
  pintar();
  return pintar;
};

// Visor a pantalla completa
const visor = $("#foto"), tiraVisor = visor.querySelector(".tira");
let fotos = [], nombre = "";
const pintarVisor = animar(visor.querySelector(".carrete"), (n, total) => {
  if (fotos[n]) $("#foto-texto").textContent = `${nombre}: ${fotos[n].alt} (${n + 1} de ${total})`;
});
const ampliar = (lista, n, titulo) => {
  fotos = lista;
  nombre = titulo;
  tiraVisor.replaceChildren(...lista.map((f, i) => {
    const caja = document.createElement("div"), img = new Image();
    img.loading = Math.abs(i - n) < 2 ? "eager" : "lazy";
    img.alt = f.alt;
    img.src = f.src;
    caja.append(img);
    return caja;
  }));
  visor.showModal();
  mover(tiraVisor, n);
  pintarVisor();
};
const listar = (zona) => [...zona.querySelectorAll("[data-foto]")].map((b) => ({ src: b.dataset.foto, alt: b.querySelector("img").alt }));
visor.addEventListener("click", (e) => { if (e.target.closest("[data-cerrar]") || e.target.matches(".tira > div")) visor.close(); });
visor.addEventListener("keydown", (e) => {
  const paso = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!paso) return;
  e.preventDefault();
  mover(tiraVisor, Math.max(0, Math.min(fotos.length - 1, actual(tiraVisor) + paso)), true);
});
addEventListener("resize", () => { if (visor.open) mover(tiraVisor, actual(tiraVisor)); });

todos("main .carrete", (carrete) => {
  const tira = carrete.querySelector(".tira");
  if (carrete.dataset.fotos) {
    const portada = tira.querySelector("img");
    [...document.querySelectorAll(`#cuarto-${carrete.dataset.fotos} [data-foto]`)].slice(1).forEach((b) => {
      const copia = b.cloneNode(true), img = copia.querySelector("img");
      copia.removeAttribute("aria-current");
      copia.setAttribute("aria-label", "Ampliar foto: " + img.alt);
      const ancho = img.getAttribute("width") < img.getAttribute("height") ? [480, 1050] : [640, 1400];
      img.sizes = portada.sizes;
      img.srcset = `${img.getAttribute("src")} ${ancho[0]}w, ${b.dataset.foto} ${ancho[1]}w`;
      tira.append(copia);
    });
  }
  animar(carrete);
  tira.addEventListener("click", (e) => {
    const b = e.target.closest("[data-foto]");
    if (b) ampliar(listar(tira), [...tira.children].indexOf(b), carrete.dataset.nombre);
  });
});

// Fichas de los ambientes
todos("[data-cuarto]", (b) => b.addEventListener("click", () => $("#cuarto-" + b.dataset.cuarto).showModal()));
todos(".detalle", (d) => d.addEventListener("click", (e) => {
  const otro = e.target.closest("[data-ir]");
  if (otro) {
    d.close();
    const nuevo = $("#cuarto-" + otro.dataset.ir);
    nuevo.showModal();
    nuevo.scrollTop = 0;
    return;
  }
  if (e.target === d || e.target.closest("[data-cerrar]")) return d.close();
  if (e.target.closest(".ampliar")) {
    const n = [...d.querySelectorAll("[data-foto]")].findIndex((b) => b.hasAttribute("aria-current"));
    return ampliar(listar(d), n, d.querySelector("h2").textContent);
  }
  const foto = e.target.closest("[data-foto]");
  if (!foto) return;
  const grande = d.querySelector(".principal");
  grande.classList.remove("cambia");
  void grande.offsetWidth;
  grande.classList.add("cambia");
  grande.src = foto.dataset.foto;
  grande.alt = foto.querySelector("img").alt;
  d.querySelector("[aria-current]").removeAttribute("aria-current");
  foto.setAttribute("aria-current", "true");
}));

// El correo abre un mensaje nuevo
if (window.DNANDOS.correo) todos('[data-dato="correo"]', (el) => {
  const enlace = document.createElement("a");
  enlace.href = "mailto:" + window.DNANDOS.correo;
  enlace.textContent = window.DNANDOS.correo;
  el.replaceChildren(enlace);
});

// La cabecera se achica al bajar y el menú marca la sección en pantalla
const enlaces = [...document.querySelectorAll("#menu a")];
const ubicar = () => {
  document.documentElement.classList.toggle("baja", scrollY > 80);
  const linea = innerHeight * 0.35;
  const alFinal = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let vista = null;
  enlaces.forEach((a) => { if ($(a.getAttribute("href")).getBoundingClientRect().top <= linea) vista = a; });
  if (alFinal) vista = enlaces.at(-1);
  enlaces.forEach((a) => { if (a === vista) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
};
addEventListener("scroll", ubicar, { passive: true });
addEventListener("resize", ubicar);
ubicar();

// Parallax de la portada en navegadores que no lo hacen solo con estilos
if (!CSS.supports("animation-timeline: scroll()") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const foto = $(".portada > img");
  const bajar = () => { if (scrollY < 1200) foto.style.translate = `0 ${scrollY * 0.375}px`; };
  addEventListener("scroll", () => requestAnimationFrame(bajar), { passive: true });
  bajar();
}
