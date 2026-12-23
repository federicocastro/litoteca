const CACHE = "litoteca-30eb832bef";
const RUTAS = ["/litoteca/album.js","/litoteca/catalogo.json","/litoteca/caza/","/litoteca/duelo/","/litoteca/duelo.js","/litoteca/fotos/agata-turritella.jpg","/litoteca/fotos/diamante-herkimer.jpg","/litoteca/fotos/fluorita-octaedrica.jpg","/litoteca/fotos/geoda-de-agata.jpg","/litoteca/fotos/labradorita.jpg","/litoteca/fotos/lapislazuli.jpg","/litoteca/fotos/mica-amarilla.jpg","/litoteca/fotos/obsidiana-nevada.jpg","/litoteca/fotos/ojo-de-tigre.jpg","/litoteca/fotos/pirita-cubica.jpg","/litoteca/fotos/rosa-del-desierto.jpg","/litoteca/fotos/selenita-tv.jpg","/litoteca/icono-180.png","/litoteca/icono-512.png","/litoteca/","/litoteca/m/agata-turritella/","/litoteca/m/amatista/","/litoteca/m/apatito/","/litoteca/m/baritina/","/litoteca/m/calcita/","/litoteca/m/celestina/","/litoteca/m/cobre-nativo/","/litoteca/m/corindon/","/litoteca/m/cuarzo-rosa/","/litoteca/m/diamante-herkimer/","/litoteca/m/fluorita-octaedrica/","/litoteca/m/geoda-de-agata/","/litoteca/m/granate-almandino/","/litoteca/m/granito/","/litoteca/m/hematita/","/litoteca/m/labradorita/","/litoteca/m/lapislazuli/","/litoteca/m/madera-petrificada/","/litoteca/m/magnetita/","/litoteca/m/malaquita/","/litoteca/m/meteorito-de-hierro/","/litoteca/m/mica-amarilla/","/litoteca/m/obsidiana-nevada/","/litoteca/m/ojo-de-tigre/","/litoteca/m/piedra-pomez/","/litoteca/m/pirita-cubica/","/litoteca/m/rodocrosita/","/litoteca/m/rosa-del-desierto/","/litoteca/m/selenita-tv/","/litoteca/m/talco/","/litoteca/m/topacio/","/litoteca/m/turmalina-negra/","/litoteca/manifest.webmanifest","/litoteca/mundo.svg","/litoteca/taller/"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(RUTAS.map((r) => c.add(r)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("litoteca-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const limpia = u.origin + u.pathname;
  // Primero la red (así llegan las novedades); si no hay señal, lo guardado.
  e.respondWith(
    fetch(e.request).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(limpia, copia)); } return r; })
      .catch(() => caches.match(limpia).then((r) => r || caches.match(limpia.replace(/\/?$/, "/")) ).then((r) => r || Response.error()))
  );
});
