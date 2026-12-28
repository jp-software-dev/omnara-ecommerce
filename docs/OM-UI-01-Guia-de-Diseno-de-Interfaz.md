# OMNARA

### Guía de diseño de interfaz · Versión 1.2

| Responsable elaboración | Responsable aprobación | Fecha | Versión |
| --- | --- | --- | --- |
| Juan Pablo Mercado | NA (No aplica) | 27/12/2026 | 1.2 |

La interfaz usa un estilo **editorial de pasarela** (blanco, tinta y líneas finas) con un **carrusel 3D** como pieza principal del catálogo. Se aplica a la tienda, la cuenta y el panel. Los valores salen de `src/app/globals.css`; si difieren, manda el código.

## 1. Principios

1. **Confianza visible:** quién vende, condición del artículo y políticas se ven antes de pagar.
2. **El producto es el protagonista:** fondo blanco, poco color y el movimiento 3D en catálogo y fichas, nunca en los pasos de pago.
3. **Un solo sistema:** componentes `ui/` compartidos por tienda, cuenta y panel.
4. **Accesible por defecto:** foco visible, contraste, teclado y reducción de movimiento.
5. **Adaptable:** celular y computadora, en español e inglés.

## 2. Identidad

- **Logo:** cuadrado en tinta con el ícono de una bolsa de compras y «OMNARA» en mayúsculas con letras espaciadas. En pantallas menores de 420 px se muestra solo el ícono.
- **Tema:** solo claro.
- **Esquinas:** rectas (`--radius: 0`).

## 3. Color

| Token | Valor | Uso |
| --- | --- | --- |
| `--background`, `--card` | `#ffffff` | Fondo y tarjetas |
| `--foreground`, `--primary`, `--brand` | `#151413` (tinta) | Texto, botones principales, foco |
| `--muted-foreground` | `#66625c` | Texto secundario |
| `--muted` | `#f4f3f1` | Superficies secundarias |
| `--border` | `#e4e4e4` | Líneas |
| `--input` | `#c8c8c8` | Borde de campos |
| `--destructive` | `#c81e1e` | Errores y acciones destructivas |

## 4. Tipografía

Inter para títulos y texto (los `h1` y `h2` principales en peso 400) y Geist Mono para números técnicos. Se sirven desde el propio dominio con `next/font`.

## 5. Movimiento

| Efecto | Dónde | Detalle |
| --- | --- | --- |
| Carrusel 3D en anillo | Inicio y categorías | Avanza solo cada 5 s, con pausa, flechas, marcadores y arrastre. En celular pasa a una fila en diagonal |
| Panel «En este look» / «En esta selección» | Junto al carrusel | Productos numerados con precio; el «+» abre la ficha |
| Inclinación 3D (`.tilt-3d`) | Tarjetas y galería | Solo con ratón |
| Aparición al hacer scroll (`.reveal-3d`) | Tarjetas | Solo transformaciones |
| Transición de foto | Galería del producto | Tipo cortina |

El carrusel se pausa con el puntero o el foco sobre el panel, fuera de pantalla y en pestañas ocultas. Con las animaciones del sistema apagadas sigue avanzando, pero sin girar: cada cambio entra con un fundido.

## 6. Componentes

Primitivos en `src/components/ui/` (shadcn/ui sobre Base UI). Piezas propias: `showcase-3d`, `tilt-effects`, `product-card`, `product-gallery`, `product-lightbox`, `page-skeleton`, `compare-bar`, `checkout-stepper`, `shipment-tracker` y `demo-banner`.

## 7. Patrones por pantalla

| Pantalla | Patrón |
| --- | --- |
| Inicio | Carrusel 3D, categorías, ofertas, tiendas y novedades |
| Categoría | Carrusel 3D, filtros, orden y tarjetas (24 y «Ver más») |
| Búsqueda | Filtros con conteo y resultados en páginas de 24 |
| Producto | Galería, variantes, tienda, preguntas, reseñas y relacionados |
| Carrito y checkout | Líneas por vendedor, aviso de cambios, resumen |
| Cuenta y panel | Navegación lateral por rol |
| Página no encontrada (404) | Encabezado y pie, mensaje en el idioma del sitio y botones al inicio y a los productos |

## 8. Accesibilidad

- Objetivo **WCAG 2.1 AA** con axe-core sobre las páginas públicas (`e2e/a11y.spec.ts`).
- El carrusel tiene botón de pausa, flechas y marcadores con nombre.
- No se ha hecho revisión manual con lector de pantalla.

## 9. Responsive, idioma y tono

Tailwind CSS v4, comprobado en 360 px (falta probar en teléfonos físicos). `/es` y `/en`, también en el título de la pestaña; MXN por defecto y USD. Lenguaje sencillo; el pie dice: «Proyecto de demostración. Ningún producto real se vende realmente.»
