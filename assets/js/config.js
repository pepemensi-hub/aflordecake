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

  // Orden de las categorías en la tienda (las que no estén acá van al final)
  categorias: ["Gifts & Box", "Navidad", "Big Cakes", "Mini cakes"],

  // Temporada navideña: nieve en el inicio, detalles rojos y la carta a Papá Noel.
  // Poner en false después de las fiestas.
  navidad: true,
  // Ideas que aparecen para tildar en la carta a Papá Noel
  navidadIdeas: ["Pan dulce", "Budín navideño", "Cookies de jengibre", "Tronco de Navidad", "Caja de macarons", "Mesa dulce para las fiestas"],

  // Anticipación mínima para pedidos (en días): fecha mínima del formulario del pedido
  leadDays: 3
};

/* Tienda de ejemplo: se usa sólo mientras no haya planilla conectada.
   Mismas columnas que la planilla: categoria, producto, precio, stock (casilla), descripcion, porciones, foto. */
window.AFDC_SAMPLE = [
  { categoria: "Gifts & Box", producto: "Caja de macarons", precio: "18000", stock: "TRUE", descripcion: "Doce macarons surtidos: frambuesa y rosa, lima, maracuyá, chocolate amargo, dulce de leche y café.", porciones: "12 unidades", foto: "", destacado: "si" },
  { categoria: "Gifts & Box", producto: "Box de cookies", precio: "12000", stock: "TRUE", descripcion: "Cookie Levain con nuez y Soy Fea pero Rica, lista para regalar.", porciones: "6 unidades", foto: "" },
  { categoria: "Navidad", producto: "Pan dulce artesanal", precio: "24000", stock: "TRUE", descripcion: "Masa de fermentación lenta con frutos secos, frutas abrillantadas y glaseado de almendras.", porciones: "1 kg", foto: "", destacado: "si" },
  { categoria: "Navidad", producto: "Tronco de Navidad", precio: "42000", stock: "TRUE", descripcion: "Bizcocho arrollado de chocolate, crema de avellanas y flores comestibles.", porciones: "10 porciones", foto: "", destacado: "si" },
  { categoria: "Navidad", producto: "Cookies de jengibre", precio: "14000", stock: "TRUE", descripcion: "Decoradas a mano con glasé. Caja de 12, lista para regalar.", porciones: "12 unidades", foto: "" },
  { categoria: "Big Cakes", producto: "Torta de chocolate y dulce de leche", precio: "52000", stock: "TRUE", descripcion: "Capas de bizcocho de chocolate, dulce de leche y ganache, con flores y crocante.", porciones: "12 porciones", foto: "", destacado: "si" },
  { categoria: "Big Cakes", producto: "Tarta de matcha y frutos rojos", precio: "38000", stock: "TRUE", descripcion: "Crema de matcha sobre base de almendras, frutos rojos de estación.", porciones: "8 porciones", foto: "" },
  { categoria: "Big Cakes", producto: "Torta de autor con flores", precio: "", stock: "TRUE", descripcion: "Diseñada para tu celebración: sabores, paleta y flores a elección.", porciones: "A cotizar", foto: "" },
  { categoria: "Mini cakes", producto: "Torta de peras y almendras", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: "" },
  { categoria: "Mini cakes", producto: "Torta reina de nuez", precio: "9500", stock: "TRUE", descripcion: "Con dulce de leche, crema y frutillas.", porciones: "Individual", foto: "", destacado: "si" },
  { categoria: "Mini cakes", producto: "Lemon pie", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: "" },
  { categoria: "Mini cakes", producto: "Cheesecake frutos rojos", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: "" },
  { categoria: "Mini cakes", producto: "Lingote carrot cake", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: "assets/img/carrot-cake.webp" },
  { categoria: "Mini cakes", producto: "Tiramisú", precio: "8500", stock: "FALSE", descripcion: "", porciones: "Individual", foto: "" }
];
