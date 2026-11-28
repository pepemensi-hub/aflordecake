/* ------------------------------------------------------------------
   A Flor de Cake — configuración del sitio
   Esto es lo único que hace falta tocar para operar la tienda.
   ------------------------------------------------------------------ */
window.AFDC_CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+", espacios ni guiones.
  // Ej: Argentina celular → 549 + característica sin 0 + número sin 15 → 5491123456789
  whatsapp: "5491100000000",

  instagram: "aflordecake",

  // ID de la planilla de Google (lo que va entre /d/ y /edit en la URL).
  // La planilla tiene que estar compartida como "Cualquier persona con el enlace: Lector".
  // Si queda vacío, el sitio muestra el catálogo de ejemplo de abajo.
  sheetId: "",

  // Nombres de las pestañas de la planilla
  sheets: {
    productos: "productos",
    workshops: "workshops"
  },

  // Moneda para mostrar precios
  currency: "ARS",

  // Anticipación mínima para encargos (en días). Se usa en el selector de fecha del pedido.
  leadDays: 3
};

/* Catálogo de ejemplo: se usa sólo mientras no haya planilla conectada. */
window.AFDC_SAMPLE = {
  productos: [
    { nombre: "Torta Lambeth", categoria: "Tortas de autor", descripcion: "Bizcocho de vainilla y frambuesa, buttercream de merengue suizo y decoración vintage con boquilla.", precio: "68000", foto: "", destacado: "si", disponible: "si", porciones: "15 porciones" },
    { nombre: "Ramo de buttercream", categoria: "Tortas de autor", descripcion: "Peonías, ranúnculos y hojas modeladas a mano sobre torta de chocolate semiamargo y dulce de leche.", precio: "82000", foto: "", destacado: "si", disponible: "si", porciones: "20 porciones" },
    { nombre: "Bento cake", categoria: "Bento & mini", descripcion: "Torta para dos en caja individual. Elegís bizcocho, relleno y una frase.", precio: "24000", foto: "", destacado: "", disponible: "si", porciones: "2 porciones" },
    { nombre: "Box de flores comestibles", categoria: "Bento & mini", descripcion: "Doce mini tartas de frutas de estación con pensamientos y violas cristalizadas.", precio: "36000", foto: "", destacado: "si", disponible: "si", porciones: "12 unidades" },
    { nombre: "Entremet pistacho & frutos rojos", categoria: "Entremets", descripcion: "Mousse de pistacho, inserto de frutos rojos, crocante de almendras y glaseado espejo.", precio: "58000", foto: "", destacado: "", disponible: "si", porciones: "10 porciones" },
    { nombre: "Tarta de limón y lavanda", categoria: "Tartas", descripcion: "Masa sablé, crema de limón infusionada con lavanda y merengue italiano flameado.", precio: "32000", foto: "", destacado: "", disponible: "si", porciones: "8 porciones" },
    { nombre: "Cookies prensadas", categoria: "Petit fours", descripcion: "Galletas de manteca con flores secas prensadas. Caja de 16.", precio: "18000", foto: "", destacado: "", disponible: "no", porciones: "16 unidades" },
    { nombre: "Mesa dulce floral", categoria: "Eventos", descripcion: "Torta principal, petit fours y tartas para 30 a 80 personas. Se cotiza según el evento.", precio: "", foto: "", destacado: "", disponible: "si", porciones: "A cotizar" }
  ],
  workshops: [
    { nombre: "Flores de buttercream", fecha: "Sábado 13 de diciembre · 10 a 14 h", descripcion: "Rosas, peonías y hojas con boquillas rusas y coreanas. Te llevás tu torta decorada.", precio: "75000", cupos: "8", estado: "abierto" },
    { nombre: "Lambeth vintage", fecha: "Sábado 20 de diciembre · 10 a 14 h", descripcion: "Técnica de capas de piping inglesa, de cero a una torta completa.", precio: "75000", cupos: "8", estado: "abierto" },
    { nombre: "Flores comestibles y prensado", fecha: "Enero 2027 · fecha a confirmar", descripcion: "Selección, secado y aplicación de flores comestibles en tortas, cookies y tartas.", precio: "", cupos: "", estado: "lista de espera" }
  ]
};
