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
if (c.mapa) { $("#mapa").href = c.mapa; $("#mapa").hidden = false; }

// Menú en pantallas pequeñas
const menu = $("#menu"), hamb = $(".hamburguesa");
const abrirMenu = (si) => { menu.classList.toggle("abierto", si); hamb.setAttribute("aria-expanded", si); };
hamb.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });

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
// Máximo de personas por ambiente; sin elegir o con todo el departamento, el total.
const cupo = { 1: 2, 2: 2, 3: 4, 4: 2 };
const ajustar = () => {
  f.personas.max = cupo[f.habitacion.value] || 10;
  if (Number(f.personas.value) > Number(f.personas.max)) f.personas.value = f.personas.max;
};
f.habitacion.addEventListener("change", ajustar);
todos("[data-elegir]", (a) => a.addEventListener("click", () => {
  a.closest("dialog")?.close();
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

// Fichas de los ambientes
todos("[data-cuarto]", (b) => b.addEventListener("click", () => $("#cuarto-" + b.dataset.cuarto).showModal()));
todos(".detalle", (d) => d.addEventListener("click", (e) => {
  if (e.target === d || e.target.closest("[data-cerrar]")) return d.close();
  const foto = e.target.closest("[data-foto]");
  if (!foto) return;
  const grande = d.querySelector(".principal");
  grande.src = foto.dataset.foto;
  grande.alt = foto.querySelector("img").alt;
  d.querySelector("[aria-current]").removeAttribute("aria-current");
  foto.setAttribute("aria-current", "true");
}));
