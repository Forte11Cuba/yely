/* =========================================================
   YELY BEAUTY STUDIO — Lógica de la interfaz
   ========================================================= */
(function () {
  "use strict";

  const CFG = window.YELY_CONFIG || {};
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------
     Idioma (i18n) — ES / EN
     --------------------------------------------------------- */
  const I18N = window.YELY_I18N || { es: {}, en: {} };
  let LANG = "es";
  const t  = (key) => (I18N[LANG] && I18N[LANG][key]) ?? (I18N.es && I18N.es[key]) ?? key;
  const tPrice = () => (I18N[LANG] && I18N[LANG]._price) || (I18N.es && I18N.es._price) || {};

  function detectLang() {
    let saved = null;
    try { saved = localStorage.getItem("yely_lang"); } catch (e) {}
    if (saved === "es" || saved === "en") return saved;
    const nav = (navigator.language || "es").toLowerCase();
    return nav.startsWith("en") ? "en" : "es";
  }

  function applyI18n() {
    $$("[data-i18n]").forEach((el) => {
      const v = t(el.getAttribute("data-i18n"));
      if (v != null) el.textContent = v;
    });
    $$("[data-i18n-html]").forEach((el) => {
      const v = t(el.getAttribute("data-i18n-html"));
      if (v != null) el.innerHTML = v;
    });
    $$("[data-i18n-attr]").forEach((el) => {
      el.getAttribute("data-i18n-attr").split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (attr && key) { const v = t(key); if (v != null) el.setAttribute(attr, v); }
      });
    });
  }

  function setLang(lang) {
    LANG = lang === "en" ? "en" : "es";
    try { localStorage.setItem("yely_lang", LANG); } catch (e) {}
    document.documentElement.lang = LANG;
    const title = t("_title");
    if (title && title !== "_title") document.title = title;
    applyI18n();
    renderPrice();       // reaplica precio/total con las etiquetas del idioma
    $$(".lang__btn").forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-lang") === LANG));
  }

  function wireLang() {
    $$(".lang__btn").forEach((b) =>
      b.addEventListener("click", () => setLang(b.getAttribute("data-lang")))
    );
  }

  /* ---------------------------------------------------------
     Estado del pedido (base para futuro carrito / pasarela)
     --------------------------------------------------------- */
  const Order = {
    qty: 1,
    get product() { return CFG.product || { name: "Aceite de Romero" }; },
    get hasPrice() { const p = this.product.price; return p != null && p !== ""; },
    get unit() { return Number(this.product.price) || 0; },
    get total() { return this.unit * this.qty; },
    setQty(n) {
      this.qty = Math.max(1, Math.min(99, n | 0 || 1));
      const input = $("#qty");
      if (input) input.value = this.qty;
      updateTotal();
      return this.qty;
    }
  };

  // Formatea un importe con el símbolo de moneda configurado (ej. $20).
  function money(amount) {
    const cur = (CFG.product && CFG.product.currency) || "$";
    const n = Number(amount) || 0;
    // sin decimales si es entero; con 2 decimales si no.
    const val = Number.isInteger(n) ? n : n.toFixed(2);
    return `${cur}${val}`;
  }

  /* ---------------------------------------------------------
     WhatsApp: construcción del enlace
     --------------------------------------------------------- */
  function buildWhatsAppURL(key) {
    const number = (CFG.whatsapp || "").replace(/\D/g, "");
    const waMsgs = (I18N[LANG] && I18N[LANG]._wa) || (I18N.es && I18N.es._wa) || {};
    const tpl = waMsgs[key] || waMsgs.hero || "Hola Yely!";
    const productName = (I18N[LANG] && I18N[LANG]._productName) || Order.product.name;
    const precio = Order.hasPrice ? money(Order.unit)  : (tPrice().def || "");
    const total  = Order.hasPrice ? money(Order.total) : (tPrice().def || "");
    const msg = tpl
      .replaceAll("{cantidad}", Order.qty)
      .replaceAll("{producto}", productName)
      .replaceAll("{precio}", precio)
      .replaceAll("{total}", total);
    return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
  }

  // Asignar destino a todos los botones de WhatsApp (se actualiza en cada click,
  // así la cantidad del producto siempre va al día).
  function wireWhatsApp() {
    $$("[data-whatsapp]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        // Al comprar un aceite, resalta el precio para que quede a la vista.
        if (el.hasAttribute("data-buy")) flashPrice();
        const key = el.getAttribute("data-whatsapp");
        window.open(buildWhatsAppURL(key), "_blank", "noopener");
      });
    });
  }

  // Efecto de resalte del precio (se dispara al pulsar "Comprar").
  function flashPrice() {
    const node = $("[data-price]");
    if (!node || !Order.hasPrice) return;
    node.classList.remove("is-flash");
    void node.offsetWidth; // reinicia la animación
    node.classList.add("is-flash");
  }

  /* ---------------------------------------------------------
     Redes sociales
     --------------------------------------------------------- */
  function wireSocial() {
    $$("[data-social]").forEach((el) => {
      const net = el.getAttribute("data-social");
      const url = CFG.social && CFG.social[net];
      if (url) el.setAttribute("href", url);
    });
  }

  /* ---------------------------------------------------------
     Correo electrónico (mailto)
     --------------------------------------------------------- */
  function wireEmail() {
    if (!CFG.email) return;
    $$("[data-email]").forEach((el) => {
      el.setAttribute("href", "mailto:" + CFG.email);
      if (!el.textContent.trim()) el.textContent = CFG.email;
    });
  }

  /* ---------------------------------------------------------
     Precio del producto (solo si está configurado)
     --------------------------------------------------------- */
  function renderPrice() {
    const node = $("[data-price]");
    if (!node) return;
    const p = CFG.product || {};
    if (Order.hasPrice) {
      // precio grande + volumen en pequeño
      node.innerHTML = `${money(Order.unit)}<span class="price-vol">· ${p.volume || "30 ml"}</span>`;
    } else {
      node.textContent = tPrice().def || node.textContent;
    }
    updateTotal();
  }

  /* ---------------------------------------------------------
     Total según la cantidad (se muestra al elegir 2+ unidades)
     --------------------------------------------------------- */
  function updateTotal() {
    const node = $("[data-total]");
    if (!node) return;
    if (Order.hasPrice) {
      const P = tPrice();
      const u = Order.qty === 1 ? (P.unit || "unidad") : (P.units || "unidades");
      const totalWord = P.total || "Total";
      node.innerHTML = `${Order.qty} ${u} · ${totalWord} <strong>${money(Order.total)}</strong>`;
      node.hidden = false;
    } else {
      node.hidden = true;
    }
  }

  /* ---------------------------------------------------------
     Selector de cantidad
     --------------------------------------------------------- */
  function wireQty() {
    const dec = $('[data-qty="dec"]');
    const inc = $('[data-qty="inc"]');
    const input = $("#qty");
    if (!input) return;
    dec && dec.addEventListener("click", () => Order.setQty(Order.qty - 1));
    inc && inc.addEventListener("click", () => Order.setQty(Order.qty + 1));
    input.addEventListener("input", () => Order.setQty(parseInt(input.value, 10)));
  }

  /* ---------------------------------------------------------
     Navegación móvil
     --------------------------------------------------------- */
  function wireNav() {
    const toggle = $("#nav-toggle");
    const nav = $("#primary-nav");
    const backdrop = $("#nav-backdrop");
    if (!toggle || !nav) return;

    const open = () => {
      nav.classList.add("is-open");
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add("is-open"));
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", t("a11y.closeMenu"));
      document.body.style.overflow = "hidden";
    };
    const close = () => {
      nav.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      setTimeout(() => (backdrop.hidden = true), 320);
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", t("a11y.openMenu"));
      document.body.style.overflow = "";
    };
    const isOpen = () => nav.classList.contains("is-open");

    toggle.addEventListener("click", () => (isOpen() ? close() : open()));
    backdrop.addEventListener("click", close);
    $$(".nav__link", nav).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) close(); });
  }

  /* ---------------------------------------------------------
     Header: sombra al hacer scroll
     --------------------------------------------------------- */
  function wireHeaderScroll() {
    const header = $("[data-header]");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------
     Scroll spy: resalta el enlace de la sección activa
     --------------------------------------------------------- */
  function wireScrollSpy() {
    const links = $$(".nav__link");
    const map = new Map();
    links.forEach((l) => {
      const id = l.getAttribute("href");
      if (id && id.startsWith("#")) {
        const sec = $(id);
        if (sec) map.set(sec, l);
      }
    });
    if (!map.size) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.remove("is-active"));
            const active = map.get(entry.target);
            active && active.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    map.forEach((_, sec) => obs.observe(sec));
  }

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  function wireReveal() {
    const items = $$(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            // pequeño escalonado entre hermanos visibles
            const delay = Math.min(i * 90, 360);
            el.style.transitionDelay = `${delay}ms`;
            el.classList.add("is-visible");
            o.unobserve(el);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach((el) => obs.observe(el));
  }

  /* ---------------------------------------------------------
     Año dinámico en el footer
     --------------------------------------------------------- */
  function setYear() {
    const node = $("[data-year]");
    if (node) node.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  function init() {
    wireLang();
    setLang(detectLang());   // aplica traducciones + precio/total
    wireSocial();
    wireEmail();
    wireQty();
    wireWhatsApp();
    wireNav();
    wireHeaderScroll();
    wireScrollSpy();
    wireReveal();
    setYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
