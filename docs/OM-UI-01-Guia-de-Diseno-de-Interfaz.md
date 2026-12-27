# OMNARA

### Guía de diseño de interfaz · Versión 1.1

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 26/12/2026 | 1.1 |

La interfaz sigue el diseño llamado **«Nexo»**, aplicado a las pantallas públicas y al panel. Los valores de esta guía salen de `src/app/globals.css`; si difieren, manda el código.

## 1. Principios

1. **Confianza visible:** quién vende, condición del artículo y políticas se ven antes de pagar.
2. **Lo funcional es rápido y discreto:** el movimiento expresivo se reserva para banners y héroes, nunca para flujos transaccionales.
3. **Un solo sistema:** componentes `ui/` compartidos por tienda, cuenta y panel.
4. **Accesible por defecto:** foco visible, contraste, teclado y reducción de movimiento.
5. **Adaptable:** pensado para celular y computadora, en español e inglés, con tema claro y oscuro.

## 2. Identidad

- **Logo:** cuadrado de esquinas redondeadas en el color de acento con el ícono de una bolsa de compras y «Omnara» en seminegrita.
- **Acento:** verde esmeralda en tema claro y lima en tema oscuro. El tema por defecto es **oscuro** y respeta el del sistema (`next-themes`, atributo `class`).

## 3. Color (OKLCH)

| Token | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--background` | `oklch(0.982 0.004 155)` | `oklch(0.145 0 0)` | Fondo de página |
| `--foreground` | `oklch(0.2 0.01 160)` | `oklch(0.97 0 0)` | Texto |
| `--primary` | `oklch(0.72 0.16 163)` (esmeralda) | `oklch(0.9 0.21 128)` (lima) | Acento, botones primarios, anillo de foco |
| `--primary-foreground` | `oklch(0.2 0.03 163)` | `oklch(0.2 0.04 128)` | Texto sobre el acento |
| `--muted` | `oklch(0.96 0.006 155)` | `oklch(0.25 0 0)` | Superficies secundarias |
| `--border`, `--input` | `oklch(0.92 0.006 155)` | — | Bordes y campos |
| `--brand-soft` | `oklch(0.96 0.035 165)` | — | Fondos suaves de marca |
| `--brand-strong` | `oklch(0.5 0.13 165)` | — | Texto de marca sobre fondo claro |
| `--brand-red` | `oklch(0.577 0.215 27)` | — | Ofertas, errores y acciones destructivas |
| `--brand-purple` | `oklch(0.52 0.22 307)` | — | Acento secundario |
| `--card`, `--popover` | — | `oklch(0.2 0 0)` | Tarjetas y menús en oscuro |

Los colores se usan por **token** (`bg-primary`, `text-muted-foreground`…), nunca con valores fijos, para que ambos temas funcionen.

## 4. Tipografía

| Rol | Fuente | Variable |
| --- | --- | --- |
| Títulos | Rubik | `--font-rubik` → `--font-heading` |
| Texto | Nunito Sans | `--font-nunito-sans` → `--font-sans` |
| Código y números técnicos | Geist Mono | `--font-geist-mono` → `--font-mono` |

Las fuentes se cargan con `next/font/google`; Geist Mono no se precarga para acelerar la primera pantalla. Los `h1`–`h6` usan `font-heading` y el resto `font-sans`.

## 5. Movimiento

| Token | Valor | Uso |
| --- | --- | --- |
| `--duration-fast` | 150 ms | Hover, foco, pulsaciones |
| `--duration-normal` | 250 ms | Menús, paneles |
| `--duration-expressive` | 400 ms | Solo héroes y banners |
| `--ease-functional` | `cubic-bezier(0.4, 0, 0.2, 1)` | Interfaz funcional |
| `--ease-expressive` | `cubic-bezier(0.6, 0, 0.1, 1)` | Contenido expresivo |

`prefers-reduced-motion: reduce` desactiva animaciones y transiciones.

## 6. Componentes

Primitivos en `src/components/ui/` (shadcn/ui sobre Base UI): `accordion`, `avatar`, `badge`, `breadcrumb`, `button`, `card`, `checkbox`, `dialog`, `dropdown-menu`, `field`, `input`, `label`, `radio-group`, `select`, `separator`, `sheet`, `skeleton`, `sonner` (avisos), `table`, `tabs`, `textarea`. Se combinan con `cn()` (clsx + tailwind-merge) y `class-variance-authority`.

Piezas propias reutilizadas:

| Pieza | Dónde | Detalle |
| --- | --- | --- |
| Tarjeta de producto (`product-card`) | Catálogo, tiendas, relacionados | Muestra «Vendido por», condición, precio anterior y estado de favoritos y comparar |
| Galería y *lightbox* (`product-gallery`, `product-lightbox`) | Ficha | Zoom y navegación por teclado |
| Precio (`product-price`, `use-display-price`) | Todo el sitio | Recalcula según la moneda activa |
| Pasos del pago (`checkout-stepper`) | Checkout | Pago en dos pasos |
| Estado del pedido (`order-status-stepper`, `shipment-tracker`) | Pedido | Línea de tiempo por paquete |
| Aviso de cambios del carrito (`cart-price-alert`) | Carrito y checkout | Aviso + un botón que actualiza |
| Aviso de demostración (`demo-banner`) | Checkout y confirmación | Deja claro que no hay cobro real |
| Campana (`notifications-bell`) | Encabezado | Cuenta de no leídos, consulta cada 60 s con la pestaña visible |
| Selectores de idioma, moneda y tema | Encabezado | `locale-switcher`, `currency-switcher`, `theme-provider` |
| Barra y botón de comparar | Catálogo | Hasta 4 productos |
| Navegación del panel y gráfica de barras | Panel | `admin-nav`, `simple-bar-chart` |

## 7. Patrones por pantalla

| Pantalla | Patrón |
| --- | --- |
| Inicio | Carrusel principal, bloques de categorías, ofertas, tiendas y novedades |
| Categoría y búsqueda | Filtros (color, talla, género, vendedor) en etiquetas con su conteo, orden y tarjetas |
| Producto | Galería, selector de variante, contador de urgencia de stock, acordeón (descripción, envíos y devoluciones, características), tienda con calificación, preguntas, reseñas y relacionados |
| Tienda | Banner, logo, lema, sello de verificación, ubicación, seguidores, políticas y productos |
| Carrito | Líneas agrupadas por vendedor, aviso de cambios, resumen |
| Checkout | Dirección guardada o nueva, paquetes con envío y fecha estimada, cupón, resumen |
| Cuenta | Navegación lateral: pedidos (agrupados por estado), devoluciones, direcciones, privacidad, seguridad |
| Verificación en dos pasos | Pantalla de acceso (`/verificacion`) con un solo campo para el código de 6 dígitos |
| Panel | Navegación por rol; el vendedor ve solo las secciones que le corresponden |
| Formularios largos | Pasos numerados (solicitud de vendedor en tres pasos) con validación por paso |

## 8. Accesibilidad

- Objetivo **WCAG 2.1 AA**, con un escaneo automático axe-core sobre las páginas públicas (`e2e/a11y.spec.ts`).
- Anillo de foco visible con el color de acento; teclado completo en galería, diálogos y menús.
- Estados de carga con `skeleton` y avisos con `sonner`.
- Imágenes con texto alternativo (`product_images.alt_text`).
- Reducción de movimiento respetada.
- Las pruebas automáticas no sustituyen una revisión manual con lector de pantalla, que no se ha hecho.

## 9. Responsive

Tailwind CSS v4 con puntos de quiebre por clase (`sm:`, `md:`, `lg:`). El componente `sheet` está disponible para paneles laterales. No hay una revisión sistemática del diseño en dispositivos reales: está pendiente.

**Instalable:** el sitio tiene manifiesto e iconos para agregarlo a la pantalla de inicio y abrirlo sin la barra del navegador. No funciona sin conexión.

## 10. Idioma y moneda

- `/es` y `/en`, con selector en el encabezado; el texto de la base es JSONB `{es, en}`.
- MXN por defecto y USD con una sola tasa de cambio; los precios se muestran con `formatPrice(cents, currency, locale)`.
- Estado de la traducción: parcial (ver [OM-ARQ-01](OM-ARQ-01-Arquitectura.md) §5).

## 11. Tono de los textos

Lenguaje sencillo y directo, sin jerga. Cuando la interfaz habla de dinero o envíos, aclara si es simulado. Los términos técnicos se explican la primera vez que aparecen.
