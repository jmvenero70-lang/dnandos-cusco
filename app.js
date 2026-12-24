const c = window.DNANDOS;
const $ = (s) => document.querySelector(s);
const numero = c.whatsapp.replace(/\D/g, "");

$("#aviso").hidden = !c.borrador;

// Datos de config.js: se muestran, se marcan como pendientes o se ocultan.
document.querySelectorAll("[data-dato]").forEach((el) => {
  const clave = el.dataset.dato;
  const n = clave.startsWith("precio-") && clave.slice(7);
  const valor = n ? c.precios[n] : c[clave];
  if (valor) {
    if (clave === "whatsapp") {
      const a = document.createElement("a");
      a.href = "https://wa.me/" + numero;
      a.textContent = "+" + numero;
      el.append(a);
    } else el.textContent = n ? valor + " por noche" : valor;
  } else if (c.borrador) {
    const s = document.createElement("span");
    s.className = "falta";
    s.textContent = "Pendiente: " + el.dataset.falta;
    el.append(s);
  } else (el.closest("dl > div") || el).hidden = true;
});
if (c.mapa) { $("#mapa").href = c.mapa; $("#mapa").hidden = false; }
if (!c.borrador && !c.mapa && !c.direccion && !c.entrada && !c.salida && !numero) {
  $("#llegar").hidden = true;
  $('nav a[href="#llegar"]').hidden = true;
}

// Sin número no hay a dónde enviar consultas: la web queda como presentación.
if (!c.borrador && !numero) {
  $("#reservar").hidden = true;
  document.querySelectorAll('a[href="#reservar"]').forEach((a) => { a.hidden = true; });
  $("#ver").hidden = false;
}

// Consulta por WhatsApp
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
// Máximo de personas por habitación; sin elegir o con todo el departamento, el total de la casa.
const cupo = { 1: 2, 2: 2, 3: 4, 4: 2 };
const ajustar = () => {
  f.personas.max = cupo[f.habitacion.value] || 10;
  if (Number(f.personas.value) > Number(f.personas.max)) f.personas.value = f.personas.max;
};
f.habitacion.addEventListener("change", ajustar);
document.querySelectorAll("[data-elegir]").forEach((a) =>
  a.addEventListener("click", () => { f.habitacion.value = a.dataset.elegir; ajustar(); }));
f.addEventListener("submit", (e) => {
  e.preventDefault();
  const h = f.habitacion.value;
  const cuarto = h === "todo" ? "todo el departamento" : h === "4" ? "el monoambiente 4" : h ? `la habitación ${h}` : "una habitación";
  const p = Number(f.personas.value);
  const texto = `Hola, quisiera consultar ${cuarto} en D'Nandos Cusco del ${bonita(f.llegada.value)} al ${bonita(f.salida.value)} para ${p} ${p === 1 ? "persona" : "personas"}.`;
  if (!numero) {
    $("#estado").classList.add("error");
    $("#estado").textContent = `Falta el número de WhatsApp en config.js. El mensaje sería: «${texto}»`;
    return;
  }
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
});

// Visor de fotos: recorre las fotos de la misma habitación o sección.
const visor = $("#visor");
let grupo = [], i = 0;
const ver = () => {
  visor.querySelector("img").src = grupo[i].dataset.full;
  visor.querySelector("img").alt = grupo[i].querySelector("img").alt;
};
document.querySelectorAll(".foto").forEach((b) => b.addEventListener("click", () => {
  grupo = [...b.closest(".cuarto, .espacios").querySelectorAll(".foto")];
  i = grupo.indexOf(b);
  ver();
  visor.showModal();
}));
const ir = (d) => { i = (i + d + grupo.length) % grupo.length; ver(); };
visor.addEventListener("click", (e) => {
  if (e.target.dataset.ir) ir(Number(e.target.dataset.ir));
  else if (e.target === visor || "cerrar" in e.target.dataset) visor.close();
});
visor.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") ir(1);
  if (e.key === "ArrowLeft") ir(-1);
});
