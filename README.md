# Yely Beauty Studio — Landing / Tienda

Landing page premium para **Yely Beauty Studio**, con enfoque en contar la historia
de la marca antes de vender el **Aceite de Romero 100% natural (30 ml)**.
Venta inicial por **WhatsApp**, preparada para crecer hacia carrito y pasarela de pago.

## Estructura

```
yely/
├── index.html            → Página completa (una sola página, con anclas)
├── css/
│   └── styles.css        → Sistema de diseño y estilos
├── js/
│   ├── config.js         → ⭐ CONFIGURACIÓN (edita aquí tus datos)
│   └── main.js           → Lógica: menú, WhatsApp, animaciones
├── assets/
│   └── img/              → Imágenes optimizadas (webp + jpg)
└── README.md
```

> La carpeta original `img/` (imágenes en alta resolución) es temporal y **no** hace
> falta subirla al hosting. Las versiones optimizadas ya están en `assets/img/`.

## ⚙️ Configuración rápida

Todo lo editable está en **`js/config.js`**:

1. **Número de WhatsApp** → campo `whatsapp` (ya configurado: `50375226399`).
2. **Correo** → campo `email` (ya configurado).
3. **Redes sociales** → URLs de `instagram`, `facebook`, `tiktok` y `youtube` (ya configuradas).
4. **Precio** → `product.price`. Déjalo en `null` para mostrar
   *"Consulta el precio por WhatsApp"*; pon un número cuando quieras mostrarlo.
5. **Mensajes de WhatsApp** → textos prellenados según cada botón.

## 🚀 Cómo verla

Es HTML/CSS/JS puro, sin dependencias ni build. Opciones:

- Abrir `index.html` directamente en el navegador, **o**
- Servirla localmente:
  ```bash
  python3 -m http.server 8080
  # luego abre http://localhost:8080
  ```

## 🛒 Preparada para tienda online

El código ya deja la base para escalar:

- `js/config.js` centraliza el producto (`id`, `name`, `volume`, `price`).
- `js/main.js` incluye el objeto `Order` (producto + cantidad) — punto natural
  para conectar un carrito y, más adelante, una pasarela de pago (Wompi, Stripe, etc.).
- El selector de cantidad ya alimenta el mensaje de WhatsApp.

## 🎨 Marca

- **Paleta (variante cálida dorada / miel):** crema miel `#FBF3E4`, arena dorada `#EFDFC4`,
  dorado `#BE8836`, cacao cálido `#453224`, oliva `#67744E` / fondo oliva `#6F7C57`,
  salvia `#AAB58E`, ámbar `#935420`, marfil `#FFFCF5`, franja caramelo y footer
  marrón cálido `#5F4938`. Todas definidas como variables CSS en `:root` (fáciles de ajustar).
- **Tipografías:** Playfair Display (títulos), Cormorant Garamond (acentos),
  Montserrat (texto), Parisienne (firma/detalles).
- Diseño responsive *mobile-first*, animaciones sobrias y respeto por
  `prefers-reduced-motion`.
