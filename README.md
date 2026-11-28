# A Flor de Cake — sitio web

Pastelería flowermade & workshops · Escobar.
Sitio estático (HTML + CSS + JS, sin dependencias). La tienda se carga desde una planilla de Google y todos los pedidos se cierran por WhatsApp. No hay pasarela de pago.

## Ver en local

```
node server.js
```
Abrir http://localhost:5173

## Configuración — `assets/js/config.js`

| Campo | Qué es |
|---|---|
| `whatsapp` | Número en formato internacional sin `+` (ej. `5491123456789`) |
| `instagram` | Usuario de Instagram |
| `sheetId` | ID de la planilla de Google (vacío = catálogo de ejemplo) |
| `leadDays` | Días mínimos de anticipación para encargos |

## Planilla de Google

1. Crear una planilla con dos pestañas: **productos** y **workshops** (se pueden importar `plantilla-productos.csv` y `plantilla-workshops.csv`).
2. Compartir → *Cualquier persona con el enlace* → **Lector**.
3. Copiar el ID de la URL (`docs.google.com/spreadsheets/d/`**ESTE_ID**`/edit`) y pegarlo en `sheetId`.

**productos**: `nombre, categoria, descripcion, precio, porciones, foto, destacado, disponible, orden`
- `precio` vacío → muestra "A cotizar" y el botón pasa a "Cotizar".
- `disponible` = `no` → "Sin stock" con botón "Avisame".
- `destacado` = `si` → etiqueta "De estación" y aparece primero.
- `foto`: link de Google Drive (la foto compartida como "Cualquier persona con el enlace") o cualquier URL de imagen.

**workshops**: `nombre, fecha, descripcion, precio, cupos, estado` (`abierto`, `completo` o `lista de espera`).

Los cambios en la planilla se ven al recargar el sitio (Google puede demorar 1–5 minutos).

## Tipografía

El sitio usa **Alexandria FLF** (regular, bold y bold itálica). Copiar los archivos a `assets/fonts/` con estos nombres:

```
AlexandriaFLF.ttf
AlexandriaFLF-Bold.ttf
AlexandriaFLF-BoldItalic.ttf
```
Mientras no estén, se usa Arvo como respaldo.

## Fotos fijas

- `assets/img/hero.jpg` — foto principal (formato vertical 4:5).
- `assets/img/atelier.jpg` — foto del taller (cuadrada).

Si no existen, se muestra el emblema de los batidores.

## Publicar

Es un sitio estático: se puede publicar tal cual en GitHub Pages, Netlify o Vercel.
