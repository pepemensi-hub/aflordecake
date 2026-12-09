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
  // Si queda vacío (o Google no responde), el sitio muestra la carta de respaldo de abajo.
  sheetId: "12gwWb4fSncXL5yOiQ1Iri58bfi3mz-2O_y8hTRXNUaA",
  // Pestaña de productos: se lee la primera pestaña de la planilla (o la de este gid)
  sheetGid: null,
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

/* Fotos de productos guardadas en el sitio. Si la planilla no trae foto,
   se usa la de acá buscando por nombre (no importan mayúsculas, tildes ni espacios).
   Si el mismo nombre está en dos categorías, se puede usar "Categoría: Nombre". */
var AFDC_IMG = "assets/img/productos/";
/* Nombres que la web muestra distinto a como están en la planilla: "nombre en la planilla": "nombre en la web" */
window.AFDC_NOMBRES = {
  "Caja X 5 galletitas decoradas": "Box de galletitas 5 deseos 🌟",
  "Cajade 12 macarons": "Caja de 12 macarons"
};

window.AFDC_FOTOS = {
  "Blooming box": AFDC_IMG + "blooming-box.webp",
  "Sunshine box": AFDC_IMG + "sunshine-box.webp",
  // Varias fotos = galería deslizable en la tarjeta
  "Caja X 5 galletitas decoradas": ["box-galletitas-5-deseos", "galletita-jengibre", "galletita-papa-noel", "galletita-estrella", "galletita-arbolito"].map((f) => AFDC_IMG + f + ".webp"),
  "Box de galletitas 5 deseos": ["box-galletitas-5-deseos", "galletita-jengibre", "galletita-papa-noel", "galletita-estrella", "galletita-arbolito"].map((f) => AFDC_IMG + f + ".webp"),
  "Galletita decorada x u": ["galletita-papa-noel", "galletita-jengibre", "galletita-estrella", "galletita-arbolito"].map((f) => AFDC_IMG + f + ".webp"),
  "Garrapiñada de nueces pecan borla": AFDC_IMG + "borla-garrapinadas.webp",
  "Chupetin papa noel": AFDC_IMG + "chupetin-papa-noel.webp",
  "Chupetin jengibre": AFDC_IMG + "chupetin-jengibre-solo.webp",
  "Baston de caramelo con tarjeta": AFDC_IMG + "baston-caramelo-tarjeta.webp",
  "Baston de caramelo con tarejta": AFDC_IMG + "baston-caramelo-tarjeta.webp",
  "Paquete de biscottis": [AFDC_IMG + "biscottis-paquete.webp", AFDC_IMG + "biscottis-plato.webp"],
  "Stollen de frutos secos": AFDC_IMG + "stollen-frutos-secos.webp",
  "Stollen de chocolate": AFDC_IMG + "stollen-chocolate.webp",
  "Pavlova frutal": AFDC_IMG + "pavlova.webp",
  "Tarta de frutillas": AFDC_IMG + "tarta-frutal.webp",
  "Brownie con merengue": AFDC_IMG + "brownie-merengue.webp",
  "Mousse 2 chocolates": AFDC_IMG + "mousse-2-chocolates.webp",
  "Mousse 2 chocos": AFDC_IMG + "mousse-2-chocolates.webp",
  "Cheese cake": AFDC_IMG + "cheesecake.webp",
  "Cheesecake frutos rojos": AFDC_IMG + "cheesecake.webp",
  "Carrot cake": AFDC_IMG + "carrot-cake.webp",
  "Lingote carrot cake": AFDC_IMG + "lingote-carrot-cake.webp",
  "Rogel": AFDC_IMG + "rogel.webp",
  "Lemon pie": AFDC_IMG + "lemon-pie.webp",
  "Torta de cumple merengue": AFDC_IMG + "torta-cumple-merengue.webp",
  "Torta de cumple ganache": AFDC_IMG + "torta-cumple-ganache.webp",
  "Torta de cumpleaños": AFDC_IMG + "mini-torta-cumpleanos.webp",
  "Lingote brownie": AFDC_IMG + "lingote-brownie.webp",
  "Torta de lima": AFDC_IMG + "torta-de-lima.webp",
  "Tiramisú": AFDC_IMG + "tiramisu.webp",
  "Brownie cheesecake": AFDC_IMG + "brownie-cheesecake.webp",
  "Caja de 12 macarons": [AFDC_IMG + "macarons-12-a.webp", AFDC_IMG + "macarons-12-b.webp"],
  "Caja de 5 macarons": [AFDC_IMG + "macarons-5-a.webp", AFDC_IMG + "macarons-5-b.webp"],
  "Apple crumble": AFDC_IMG + "apple-crumble.webp",
  "Torta reina de nuez": AFDC_IMG + "torta-reina-de-nuez.webp",
  "Cheesecake maracuyá": AFDC_IMG + "cheesecake-maracuya.webp",
  "Lingote chocoavellanas": AFDC_IMG + "lingote-chocoavellanas.webp",
  // "Categoría: Nombre" = foto sólo para esa categoría
  "Mini cakes: Torta de peras y almendras": [AFDC_IMG + "mini-peras-almendras-a.webp", AFDC_IMG + "mini-peras-almendras-b.webp"]
};

/* Carta de respaldo: se muestra si no hay planilla o si Google no responde (copia del 2026-12-09). */
window.AFDC_SAMPLE = [
  // Gifts & Box
  { categoria: "Gifts & Box", producto: "Blooming Box", precio: "65000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "blooming-box.webp", destacado: "si" },
  { categoria: "Gifts & Box", producto: "Sunshine Box", precio: "60000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "sunshine-box.webp" },
  { categoria: "Gifts & Box", producto: "Caja de 12 macarons", precio: "37200", stock: "TRUE", descripcion: "", porciones: "12 unidades", foto: AFDC_IMG + "macarons-12-a.webp " + AFDC_IMG + "macarons-12-b.webp" },
  { categoria: "Gifts & Box", producto: "Caja de 5 macarons", precio: "15500", stock: "TRUE", descripcion: "", porciones: "5 unidades", foto: AFDC_IMG + "macarons-5-a.webp " + AFDC_IMG + "macarons-5-b.webp" },
  // Navidad
  { categoria: "Navidad", producto: "Box de galletitas 5 deseos 🌟", precio: "15000", stock: "TRUE", descripcion: "", porciones: "5 unidades", foto: ["box-galletitas-5-deseos", "galletita-jengibre", "galletita-papa-noel", "galletita-estrella", "galletita-arbolito"].map((f) => AFDC_IMG + f + ".webp").join(" "), destacado: "si" },
  { categoria: "Navidad", producto: "Galletita decorada", precio: "4000", stock: "TRUE", descripcion: "", porciones: "Por unidad", foto: ["galletita-papa-noel", "galletita-jengibre", "galletita-estrella", "galletita-arbolito"].map((f) => AFDC_IMG + f + ".webp").join(" "), destacado: "si" },
  { categoria: "Navidad", producto: "Borla de garrapiñada de nueces pecan", precio: "6500", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "borla-garrapinadas.webp" },
  { categoria: "Navidad", producto: "Chupetín Papá Noel", precio: "2100", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "chupetin-papa-noel.webp", destacado: "si" },
  { categoria: "Navidad", producto: "Chupetín jengibre", precio: "2100", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "chupetin-jengibre-solo.webp" },
  { categoria: "Navidad", producto: "Bastón de caramelo con tarjeta", precio: "2500", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "baston-caramelo-tarjeta.webp" },
  { categoria: "Navidad", producto: "Paquete de biscottis", precio: "8000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "biscottis-paquete.webp " + AFDC_IMG + "biscottis-plato.webp" },
  { categoria: "Navidad", producto: "Stollen de frutos secos", precio: "", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "stollen-frutos-secos.webp" },
  { categoria: "Navidad", producto: "Stollen de chocolate", precio: "", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "stollen-chocolate.webp" },
  // Big Cakes
  { categoria: "Big Cakes", producto: "Pavlova frutal", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "pavlova.webp" },
  { categoria: "Big Cakes", producto: "Tarta de frutillas", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "tarta-frutal.webp" },
  { categoria: "Big Cakes", producto: "Brownie con merengue", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "brownie-merengue.webp" },
  { categoria: "Big Cakes", producto: "Mousse 2 chocolates", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "mousse-2-chocolates.webp" },
  { categoria: "Big Cakes", producto: "Cheesecake de maracuyá", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: "" },
  { categoria: "Big Cakes", producto: "Cheesecake", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "cheesecake.webp" },
  { categoria: "Big Cakes", producto: "Cheese brownie", precio: "56000", stock: "TRUE", descripcion: "", porciones: "", foto: "" },
  { categoria: "Big Cakes", producto: "Carrot cake", precio: "55000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "carrot-cake.webp" },
  { categoria: "Big Cakes", producto: "Rogel", precio: "55000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "rogel.webp" },
  { categoria: "Big Cakes", producto: "Lemon pie", precio: "55000", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "lemon-pie.webp" },
  { categoria: "Big Cakes", producto: "Torta de peras y almendras", precio: "54000", stock: "TRUE", descripcion: "", porciones: "", foto: "" },
  { categoria: "Big Cakes", producto: "Torta de cumple con merengue", precio: "", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "torta-cumple-merengue.webp" },
  { categoria: "Big Cakes", producto: "Torta de cumple con ganache", precio: "", stock: "TRUE", descripcion: "", porciones: "", foto: AFDC_IMG + "torta-cumple-ganache.webp" },
  // Mini cakes
  { categoria: "Mini cakes", producto: "Mini torta de peras y almendras", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "mini-peras-almendras-a.webp " + AFDC_IMG + "mini-peras-almendras-b.webp" },
  { categoria: "Mini cakes", producto: "Apple crumble", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "apple-crumble.webp" },
  { categoria: "Mini cakes", producto: "Torta reina de nuez", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "torta-reina-de-nuez.webp", destacado: "si" },
  { categoria: "Mini cakes", producto: "Mini lemon pie", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "lemon-pie.webp" },
  { categoria: "Mini cakes", producto: "Torta de lima", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "torta-de-lima.webp" },
  { categoria: "Mini cakes", producto: "Mini rogel", precio: "9000", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "rogel.webp" },
  { categoria: "Mini cakes", producto: "Cheesecake frutos rojos", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "cheesecake.webp" },
  { categoria: "Mini cakes", producto: "Mini cheesecake maracuyá", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "cheesecake-maracuya.webp" },
  { categoria: "Mini cakes", producto: "Brownie cheesecake", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "brownie-cheesecake.webp" },
  { categoria: "Mini cakes", producto: "Mini mousse 2 chocolates", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "mousse-2-chocolates.webp" },
  { categoria: "Mini cakes", producto: "Lingote carrot cake", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "lingote-carrot-cake.webp" },
  { categoria: "Mini cakes", producto: "Lingote chocoavellanas", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "lingote-chocoavellanas.webp" },
  { categoria: "Mini cakes", producto: "Lingote brownie", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "lingote-brownie.webp" },
  { categoria: "Mini cakes", producto: "Mini torta de cumpleaños", precio: "9500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "mini-torta-cumpleanos.webp" },
  { categoria: "Mini cakes", producto: "Tiramisú", precio: "8500", stock: "TRUE", descripcion: "", porciones: "Individual", foto: AFDC_IMG + "tiramisu.webp" }
];
