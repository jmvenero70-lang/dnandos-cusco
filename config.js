// DATOS DE D'NANDOS: este es el único archivo que hay que editar para completar la web.
// Lo que quede vacío ("") sale como "Pendiente" mientras borrador sea true.
// Con borrador en false, lo vacío se oculta. Sin whatsapp se oculta también todo lo de reservar;
// al escribir el número, el formulario y los botones aparecen solos.
window.DNANDOS = {
  borrador: false,
  whatsapp: "",        // con código de país y solo números, ej. 51XXXXXXXXX
  direccion: "Calle Meloq 445, interior B, Cusco",       // calle, número y barrio
  mapa: "https://www.google.com/maps/search/?api=1&query=Ni%C3%B1os%20Hotel%20Meloc%2C%20Cusco%2C%20Per%C3%BA",            // enlace de Google Maps (hoy, el hotel de enfrente)
  entrada: "Desde las 15:00",         // hora de check-in
  salida: "Hasta las 11:00",          // hora de check-out
  precios: {           // por noche, ej. "S/ 000"
    1: "",
    2: "",
    3: "",
    4: ""
  }
};
