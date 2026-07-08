/* =========================================================
   YELY BEAUTY STUDIO — Configuración central
   ---------------------------------------------------------
   >> Edita SOLO este archivo para actualizar los datos de
      contacto, redes sociales y el producto.
      No hace falta tocar el resto del código.
   ========================================================= */

window.YELY_CONFIG = {

  /* --- WhatsApp ---
     Formato internacional SIN el "+", sin espacios ni guiones.
     El Salvador usa el código de país 503. */
  whatsapp: "50375226399",

  /* --- Correo de contacto --- */
  email: "yelianisviamonteescobar@gmail.com",

  /* --- Redes sociales ---
     URL completa de cada perfil. */
  social: {
    instagram: "https://instagram.com/yelylacubanitaoficial",
    facebook:  "https://facebook.com/share/1DPeaxGcP8",
    tiktok:    "https://tiktok.com/@yelylacubanita2",
    youtube:   "https://www.youtube.com/@yelylacubanita"
  },

  /* --- Producto principal ---
     Preparado para crecer hacia un catálogo / carrito.
     price: déjalo en null para mostrar "Consulta el precio por WhatsApp".
            Cuando tengas precio, pon el número (ej. 12) y el símbolo. */
  product: {
    id: "aceite-romero-30ml",
    name: "Aceite de Romero",
    volume: "30 ml",
    price: 20,
    currency: "$"
  }

  /* --- Mensajes de WhatsApp (ES / EN) ---
     Ahora viven en js/i18n.js (clave "_wa" de cada idioma), porque
     cambian según el idioma seleccionado. Edítalos allí. */
};
