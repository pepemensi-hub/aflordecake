/* ------------------------------------------------------------------
   A Flor de Cake — configuración del sitio
   Esto es lo único que hace falta tocar para operar la tienda.
   ------------------------------------------------------------------ */
window.AFDC_CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+", espacios ni guiones.
  // Ej: Argentina celular → 549 + característica sin 0 + número sin 15 → 5491123456789
  whatsapp: "5493484318043",

  instagram: "aflordecake",

  // Datos del local
  direccion: "Cesar Díaz 756, Local 2 (dentro de Buena Letra Libros), Belén de Escobar",
  horarios: "Lunes a sábado · 8 a 20 h · Domingo cerrado",

  // Horario de atención para el reloj del inicio (hora de Buenos Aires).
  // [apertura, cierre] en horas (se aceptan medias horas: 8.5 = 8:30). null = cerrado.
  timezone: "America/Argentina/Buenos_Aires",
  hours: {
    lunes: [8, 20],
    martes: [8, 20],
    miercoles: [8, 20],
    jueves: [8, 20],
    viernes: [8, 20],
    sabado: [8, 20],
    domingo: null
  },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=a+Flor+de+Cake&query_place_id=ChIJhwp8XgRhu5URdJziijlYq40",

  // Reseñas de Google
  google: {
    placeId: "ChIJhwp8XgRhu5URdJziijlYq40",
    // Con una API key de Google Maps (Places API New, restringida a tu dominio)
    // el puntaje y las últimas reseñas se cargan solos.
    apiKey: "",
    // Valores de respaldo mientras no haya API key (actualizar a mano de vez en cuando)
    rating: 4.6,
    reviewsCount: 353
  },
  // Pestaña opcional de la planilla con reseñas elegidas a mano (autor, texto, estrellas, fecha)
  reviewsTab: "resenas",

  // ID de la planilla de Google (lo que va entre /d/ y /edit en la URL).
  // La planilla tiene que estar compartida como "Cualquier persona con el enlace: Lector".
  // Si queda vacío, el sitio muestra la carta de ejemplo de abajo.
  sheetId: "",
  sheetTab: "productos",

  currency: "ARS",

  // Temporada navideña: nieve en el inicio, detalles rojos y la carta a Papá Noel.
  // Poner en false después de las fiestas.
  navidad: true,
  // Ideas que aparecen para tildar en la carta a Papá Noel
  navidadIdeas: ["Pan dulce", "Budín navideño", "Cookies de jengibre", "Tronco de Navidad", "Caja de macarons", "Mesa dulce para las fiestas"],

  // Anticipación mínima para encargos (en días)
  leadDays: 3
};

/* Carta de ejemplo: se usa sólo mientras no haya planilla conectada. */
window.AFDC_SAMPLE = [
  { nombre: "Pan dulce artesanal", categoria: "Navidad", descripcion: "Masa de fermentación lenta con frutos secos, frutas abrillantadas y glaseado de almendras.", precio: "24000", porciones: "1 kg", foto: "", destacado: "si", disponible: "si" },
  { nombre: "Tronco de Navidad", categoria: "Navidad", descripcion: "Bizcocho arrollado de chocolate, crema de avellanas y flores comestibles.", precio: "42000", porciones: "10 porciones", foto: "", destacado: "si", disponible: "si" },
  { nombre: "Cookies de jengibre", categoria: "Navidad", descripcion: "Decoradas a mano con glasé. Caja de 12, lista para regalar.", precio: "14000", porciones: "12 unidades", foto: "", destacado: "", disponible: "si" },
  { nombre: "Carrot cake", categoria: "Porciones y tartas", descripcion: "Bizcocho especiado con nuez, frosting de queso y naranja, cáscara confitada y violas.", precio: "6500", porciones: "Porción", foto: "assets/img/carrot-cake.webp", destacado: "si", disponible: "si" },
  { nombre: "Tarta de limón", categoria: "Porciones y tartas", descripcion: "Masa sablé, crema de limón y merengue italiano, con una flor comestible arriba.", precio: "5800", porciones: "Individual", foto: "", destacado: "si", disponible: "si" },
  { nombre: "Torta de chocolate y dulce de leche", categoria: "Tortas enteras", descripcion: "Capas de bizcocho de chocolate, dulce de leche y ganache, con flores y crocante.", precio: "52000", porciones: "12 porciones", foto: "", destacado: "si", disponible: "si" },
  { nombre: "Tarta de matcha y frutos rojos", categoria: "Tortas enteras", descripcion: "Crema de matcha sobre base de almendras, frutos rojos de estación.", precio: "38000", porciones: "8 porciones", foto: "", destacado: "", disponible: "si" },
  { nombre: "Caja de macarons", categoria: "Cookies y macarons", descripcion: "Doce macarons de sabores surtidos de la vitrina.", precio: "18000", porciones: "12 unidades", foto: "", destacado: "", disponible: "si" },
  { nombre: "Cookies de chocolate", categoria: "Cookies y macarons", descripcion: "Grandes, crocantes por fuera y blandas por dentro. Caja de 6.", precio: "12000", porciones: "6 unidades", foto: "", destacado: "", disponible: "si" },
  { nombre: "Pain au chocolat", categoria: "Panadería", descripcion: "Masa hojaldrada con manteca y dos barras de chocolate semiamargo.", precio: "3200", porciones: "Unidad", foto: "", destacado: "", disponible: "si" },
  { nombre: "Croissant de manteca", categoria: "Panadería", descripcion: "Hojaldrado a mano, horneado cada mañana.", precio: "2800", porciones: "Unidad", foto: "", destacado: "", disponible: "no" },
  { nombre: "Torta de autor con flores", categoria: "Por encargo", descripcion: "Diseñada para tu celebración: sabores, paleta y flores a elección.", precio: "", porciones: "A cotizar", foto: "", destacado: "", disponible: "si" }
];
