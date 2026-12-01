# A Flor de Cake — La pastelería de Escobar

Sitio estático (HTML + CSS + JS, sin dependencias). La carta se carga desde una planilla de Google y todos los pedidos se cierran por WhatsApp. No hay pasarela de pago.

Estética: índigo como color dominante, celeste y verde salvia para detalles. En el inicio, un reloj muestra en vivo si el local está abierto y, debajo, cómo llegar. En temporada navideña suma nieve, detalles rojos y una carta a Papá Noel que llega por WhatsApp.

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
| `direccion`, `horarios`, `mapsUrl` | Datos del local (horarios vacío = no se muestra) |
| `timezone`, `hours` | Horario de cada día para el reloj del inicio: `[apertura, cierre]` en horas (8.5 = 8:30), `null` = cerrado |
| `navidad` | `true` activa nieve, detalles rojos y la carta a Papá Noel. Poner en `false` después de las fiestas |
| `navidadIdeas` | Opciones para tildar en la carta a Papá Noel |
| `sheetId` | ID de la planilla de Google (vacío = carta de ejemplo) |
| `sheetTab` | Nombre de la pestaña (por defecto `productos`) |
| `leadDays` | Días mínimos de anticipación para la fecha del pedido |
| `categorias` | Orden de las categorías de la tienda |

## Planilla de Google (tienda)

1. Crear una planilla nueva en Google Sheets, renombrar la pestaña a **productos** e importar `plantilla-productos.csv` (Archivo → Importar → Subir → *Reemplazar hoja actual*).
2. Seleccionar la columna **stock** (desde la fila 2) → Insertar → **Casilla de verificación**. Cada producto queda con su casilla: tildada = se vende, destildada = aparece como "Sin stock" con el link "Avisame cuando vuelva".
3. Compartir → *Cualquier persona con el enlace* → **Lector**.
4. Copiar el ID de la URL (`docs.google.com/spreadsheets/d/`**ESTE_ID**`/edit`) y pegarlo en `sheetId` de `config.js`.

Columnas: `categoria, producto, precio, stock` (obligatorias) y `descripcion, porciones, foto, destacado` (opcionales).
- `categoria`: Gifts & Box, Navidad, Big Cakes o Mini cakes. El orden de los botones sale de `categorias` en `config.js`; una categoría nueva aparece al final.
- `precio` vacío → "A cotizar" con botón de cotizar por WhatsApp.
- `stock` destildado (o `no`) → "Sin stock". Vacío cuenta como disponible.
- `destacado` = `si` → etiqueta "Favorito" y aparece primero.
- `foto`: link de Google Drive (compartido como "Cualquier persona con el enlace") o cualquier URL de imagen.

Los cambios en la planilla se ven al recargar el sitio (Google puede demorar 1–5 minutos).

## La carta del local

La sección **La carta** (`#la-carta` en `index.html`) muestra todo lo que se sirve en el local, sin precios, en cuatro pestañas: Cafetería, Té & bebidas, Pastelería y Salado. Se edita a mano en el HTML.

## Tipografía

**Alexandria FLF** (regular, bold y bold itálica). Copiar a `assets/fonts/`:

```
AlexandriaFLF.ttf
AlexandriaFLF-Bold.ttf
AlexandriaFLF-BoldItalic.ttf
```
Mientras no estén, se usa Arvo como respaldo.

## Publicar

Es un sitio estático. Dominio: https://aflordecake.com/ (Hostinger, desplegado desde la rama `main`). También queda una copia en GitHub Pages.

Si cambia el dominio, reemplazar `https://aflordecake.com/` en `index.html` (canonical, Open Graph y datos estructurados), `robots.txt` y `sitemap.xml`.

Caché: después de cada cambio en CSS o JS, subir el número `?v=` de `styles.css`, `config.js` y `app.js` en `index.html`. El `.htaccess` deja CSS y JS en caché sólo 10 minutos.

SEO: título y descripción locales, datos estructurados de negocio local (Bakery + cafetería con dirección y horarios), imagen para compartir `assets/img/og.jpg`, `sitemap.xml` y `robots.txt`. Después de publicar, conviene dar de alta el sitio en Google Search Console y cargar la URL en el perfil de Google del local.

## Reseñas de Google

La sección muestra el puntaje (en `config.js → google.rating / reviewsCount`) y links para ver todas las reseñas y dejar una nueva (usa el `placeId` del local, ya cargado).

Para mostrar reseñas completas hay dos opciones:

- **Automático (recomendado):** crear una API key en Google Cloud con *Places API (New)* habilitada, restringida por HTTP referrer al dominio del sitio, y pegarla en `google.apiKey`. El puntaje, la cantidad y las últimas reseñas se actualizan solos (Google devuelve hasta 5).
- **Manual:** agregar una pestaña **resenas** a la planilla (ver `plantilla-resenas.csv`) y copiar ahí reseñas reales de Google, textuales.

Se muestran sólo reseñas de 4 estrellas o más.
