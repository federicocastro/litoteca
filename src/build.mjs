// Genera el sitio estático en dist/ a partir de data/*.json. Sin dependencias.
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { artFor } from "./art.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (p) => JSON.parse(readFileSync(join(raiz, p), "utf8"));
const minerales = leer("data/minerales.json").sort((a, b) => a.n - b.n);
const col = leer("data/coleccion.json");
const css = readFileSync(join(raiz, "src/styles.css"), "utf8");
const total = minerales.length;
const dist = join(raiz, "dist");
// BASE: carpeta bajo la que se publica el sitio. "" para un dominio propio o Vercel, "/litoteca" para GitHub Pages.
const BASE = (process.env.BASE ?? col.base ?? "").replace(/\/+$/, "");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dos = (n) => String(n).padStart(2, "0");
const coma = (n) => String(n).replace(".", ",");
const escribir = (ruta, html) => {
  const f = join(dist, ruta);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
};

const ABUND = ["", "Muy rara", "Escasa", "Frecuente", "Común", "Muy común"];
const VALOR = ["", "Muy accesible", "Accesible", "Precio medio", "Cara", "Muy cara"];
const RAREZA = { 5: ["Común", 1], 4: ["Común", 1], 3: ["Poco común", 2], 2: ["Rara", 3], 1: ["Épica", 4] };
const FILAS = ["", "Metales y óxidos", "Haluros, carbonatos y fosfatos", "Sulfatos", "Familia del cuarzo", "Silicatos", "Rocas"];
// Escala de Mohs: qué pieza de la colección ocupa cada escalón.
const MOHS = [
  [1, "Talco", "talco"], [2, "Yeso", "selenita-tv"], [3, "Calcita", "calcita"], [4, "Fluorita", "fluorita-octaedrica"], [5, "Apatito", "apatito"],
  [6, "Feldespato", "labradorita"], [7, "Cuarzo", "diamante-herkimer"], [8, "Topacio", "topacio"], [9, "Corindón", "corindon"], [10, "Diamante", null],
];
const tengo = minerales.filter((m) => m.estado === "tengo");
const FAM_COLOR = ["", "#d9b24a", "#62c2a2", "#e6d3ad", "#b094e6", "#7fb0d2", "#9a6243"];
const FILA_CORTA = ["", "Metales", "Carbonatos", "Sulfatos", "Cuarzos", "Silicatos", "Rocas"];
const MISIONES = [
  ...[1, 2, 3, 4, 5, 6].map((f) => ({ id: "fam" + f, g: "Familias", t: FILA_CORTA[f], d: "Completá toda la columna.", tipo: "todas", c: FAM_COLOR[f], slugs: minerales.filter((m) => m.fila === f).map((m) => m.slug) })),
  { id: "volcan", g: "Poderes", t: "Hija de un volcán", d: "Una roca que nació de la lava.", tipo: "alguna", slugs: ["obsidiana-nevada", "piedra-pomez"] },
  { id: "fosil", g: "Poderes", t: "La que estuvo viva", d: "Un fósil: algo que fue un ser vivo.", tipo: "alguna", slugs: ["agata-turritella", "madera-petrificada"] },
  { id: "luz", g: "Poderes", t: "La de la luz", d: "El mineral que le dio nombre a la fluorescencia.", tipo: "alguna", slugs: ["fluorita-octaedrica"] },
  { id: "iman", g: "Poderes", t: "La que siente el imán", d: "Una pieza a la que un imán atrae.", tipo: "alguna", slugs: ["magnetita", "meteorito-de-hierro", "granate-almandino"] },
  { id: "flota", g: "Poderes", t: "La que flota", d: "Una roca que no se hunde en el agua.", tipo: "alguna", slugs: ["piedra-pomez"] },
  { id: "espacio", g: "Poderes", t: "La que cayó del cielo", d: "Una pieza que vino del espacio.", tipo: "alguna", slugs: ["meteorito-de-hierro"] },
  { id: "lab3", g: "Laboratorio", t: "Ayudante de laboratorio", d: "Hacé 3 experimentos.", tipo: "exp", n: 3 },
  { id: "lab10", g: "Laboratorio", t: "Científico de campo", d: "Hacé 10 experimentos.", tipo: "exp", n: 10 },
  { id: "lab20", g: "Laboratorio", t: "Jefe de laboratorio", d: "Hacé 20 experimentos.", tipo: "exp", n: 20 },
  { id: "duelo", g: "Laboratorio", t: "Ojo de geólogo", d: "Acertá 8 de 10 en el duelo.", tipo: "duelo", n: 8 },
];
const RANGOS = [[0, "Aprendiz"], [12, "Explorador"], [18, "Geólogo de campo"], [25, "Maestro de minerales"], [total, "Leyenda de la litoteca"]];

const rareza = (m) => RAREZA[m.abundancia.nivel];
const pips = (n) => `<span class="pips" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}>$</i>`).join("")}</span>`;
const rombos = (n) => `<span class="rombos" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
const mohs = (d) =>
  `<ol class="mohs" aria-label="Dureza ${coma(d)} en la escala de Mohs, de 1 a 10">` +
  Array.from({ length: 10 }, (_, k) => {
    const i = k + 1;
    const c = i <= Math.floor(d) ? "on" : i - 0.5 === d ? "medio" : "";
    return `<li${c ? ` class="${c}"` : ""}>${i}</li>`;
  }).join("") +
  `</ol>`;
const estilo = (m) => `--a:${m.color.a};--b:${m.color.b};--ink:${m.color.ink}`;
const clases = (m) => `r${rareza(m)[1]}${m.estado === "falta" ? " falta" : ""}`;
const sello = (m) => `<span class="sello">${rareza(m)[0]}</span>`;

const pagina = ({ titulo, desc, cuerpo, scripts = "" }) => `<!doctype html>
<html lang="${col.idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Cpath d=%27M16 2 30 16 16 30 2 16z%27 fill=%27%231d6f73%27/%3E%3Cpath d=%27M16 2 20 17 2 16z%27 fill=%27%23fff%27 opacity=%27.35%27/%3E%3C/svg%3E">
<link rel="manifest" href="${BASE}/manifest.webmanifest">
<meta name="theme-color" content="#0f171c">
<link rel="apple-touch-icon" href="${BASE}/icono-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600;800&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<nav class="barra"><a class="marca" href="${BASE}/"><svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path d="M16 2 30 13 16 30 2 13z" fill="#6fd9c8"/><path d="M16 2 21 13 16 30 11 13z" fill="#fff" opacity=".45"/><path d="M2 13h28" stroke="#0f171c" stroke-width="1.2"/></svg>${esc(col.marca)}</a><span class="pestanas"><a href="${BASE}/#caja">La caja</a><a href="${BASE}/#misiones">Misiones</a><a href="${BASE}/caza/">Caza</a><a href="${BASE}/duelo/">Duelo</a><a href="${BASE}/taller/">Taller</a></span></nav>
<main>
${cuerpo}
</main>
<script>window.LITO = ${JSON.stringify({ total, base: tengo.map((m) => m.slug), rangos: RANGOS, piezas: minerales.map((m) => [m.slug, m.nombre]), misiones: MISIONES.map(({ id, t, tipo, slugs, n }) => ({ id, t, tipo, slugs, n })), raiz: BASE })};</script>
<script src="${BASE}/album.js"></script>
${scripts}
</body>
</html>
`;

const carta = (m, h = "h1") => `<article class="carta ${clases(m)}" data-slug="${m.slug}" style="${estilo(m)}">
${mohs(m.dureza)}
<header>
<p class="num">N.º ${dos(m.n)} de ${total}</p>
<${h}>${esc(m.nombre)}</${h}>
<p class="apodo">${esc(m.apodo)}</p>
</header>
<div class="arte">${artFor(m.slug, "c", m.color.a)}${sello(m)}<span class="incognita" aria-hidden="true">?</span></div>
<p class="linea"><span class="tipo">${esc(m.tipo)}</span><span class="formula">${esc(m.formula)}</span></p>
<dl class="stats">
<div><dt>Valor</dt><dd>${pips(m.valor.nivel)}</dd></div>
<div><dt>Abundancia</dt><dd>${rombos(m.abundancia.nivel)}</dd></div>
<div><dt>Dureza</dt><dd>${coma(m.dureza)}</dd></div>
<div><dt>Cuidado</dt><dd>${m.toxicidad.nivel === "segura" ? "Segura" : "Atención"}</dd></div>
</dl>
</article>`;

const MUNDO = JSON.parse(readFileSync(new URL("../data/mundo.json", import.meta.url), "utf8"));
const paisesDe = (nombre) => nombre.split(/,| y | e /).map((t) => t.trim()).filter((t) => MUNDO.es[t]);
const paises = (p) => {
  const conPct = p.lista.some((x) => x.pct != null);
  const max = Math.max(...p.lista.map((x) => x.pct || 0), 1);
  const filas = p.lista
    .map((x, i) =>
      conPct
        ? `<li data-i="${i}"><div class="fila"><span>${esc(x.n)}</span><span>${x.pct} %</span></div><div class="barra-p"><span style="width:${Math.round((x.pct / max) * 100)}%"></span></div>${x.nota ? `<small>${esc(x.nota)}</small>` : ""}</li>`
        : `<li data-i="${i}"><div class="fila"><span>${esc(x.n)}</span></div><small>${esc(x.nota || "")}</small></li>`
    )
    .join("");
  // Mapa: países iluminados y un punto que late por cada origen.
  let formas = "", puntos = "", k = 0;
  const vistos = new Set();
  p.lista.forEach((x, i) => {
    paisesDe(x.n).forEach((nom) => {
      const g = MUNDO.es[nom];
      if (!vistos.has(nom)) { formas += `<path class="pais" data-i="${i}" d="${g.d}"/>`; vistos.add(nom); }
      const r = x.pct != null ? Math.round(9 + Math.sqrt(x.pct) * 2.2) : 12;
      const texto = `${nom}${x.pct != null ? ` (${x.pct} %)` : ""}${x.nota ? `: ${x.nota}` : ""}`;
      puntos += `<g class="punto" data-i="${i}" data-t="${esc(texto)}" tabindex="0" role="button" aria-label="${esc(texto)}" style="--k:${k++}" transform="translate(${g.x} ${g.y})"><circle class="toque" r="34"/><circle class="onda" r="${r}"/><circle class="nucleo" r="${r}"/></g>`;
    });
  });
  const n = vistos.size;
  const mapa = n
    ? `<figure class="mundo"><div class="mundo-lienzo"><img src="${BASE}/mundo.svg" alt="" loading="lazy" width="1000" height="500"><svg viewBox="0 0 ${MUNDO.w} ${MUNDO.h}" role="group" aria-label="Mapa del mundo con ${n} ${n === 1 ? "país marcado" : "países marcados"}">${formas}${puntos}</svg></div><figcaption class="mundo-info" aria-live="polite">Tocá un punto para saber qué sale de ahí.</figcaption></figure>`
    : "";
  return `<p class="nota">${esc(p.tipo)}${n ? `: ${n} ${n === 1 ? "país" : "países"} en el mapa` : ""}</p>${mapa}<ul class="paises">${filas}</ul>${p.extra ? `<p>${esc(p.extra)}</p>` : ""}<p class="nota">${esc(p.nota)}</p>`;
};
const lista = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

// ---------- Fotos reales (Wikimedia Commons, con licencia libre y crédito) ----------
const FOTOS = JSON.parse(readFileSync(new URL("../data/fotos.json", import.meta.url), "utf8"));
const commons = (f) => "https://commons.wikimedia.org/wiki/";
const galeria = (m) => {
  const fs_ = FOTOS[m.slug] || [];
  const propia = existsSync(new URL(`../public/fotos/${m.slug}.jpg`, import.meta.url));
  if (!fs_.length && !propia) return "";
  const mia = propia
    ? `<figure class="mia"><img src="${BASE}/fotos/${m.slug}.jpg" alt="Tu ${esc(m.nombre)}, la pieza de la caja" decoding="async"><figcaption><strong>Esta es la tuya.</strong> La pieza n.º ${dos(m.n)} de tu caja, fotografiada antes de guardarla.</figcaption></figure>`
    : "";
  const figs = mia + fs_
    .map((x, i) => {
      const src = `${commons()}Special:FilePath/${encodeURIComponent(x.f)}?width=960`;
      const pag = `${commons()}File:${encodeURIComponent(x.f.replace(/ /g, "_"))}`;
      return `<figure><a href="${pag}" target="_blank" rel="noopener"><img src="${src}" alt="${esc(m.nombre)}: ${esc(x.t)}" loading="${i ? "lazy" : "eager"}" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('figure').remove()"></a><figcaption>${esc(x.t)}<small>Foto: ${esc(x.by)}, ${esc(x.lic)}, vía Wikimedia Commons</small></figcaption></figure>`;
    })
    .join("");
  return `<section class="fotos" aria-label="Fotos reales"><h2>Así se ve de verdad</h2><p class="nota">${propia ? "Primero tu pieza; después, otros ejemplares en museos, colecciones y en el lugar donde aparecen. Compará." : m.estado === "tengo" ? "Fotos de otros ejemplares, en museos, colecciones y en el lugar donde aparecen. La tuya es única: comparala." : "Fotos de ejemplares en museos, colecciones y en el lugar donde aparecen, para que la reconozcas cuando la encuentres."} Deslizá para ver más.</p><div class="tira" tabindex="0">${figs}</div></section>`;
};

const USOS_F = JSON.parse(readFileSync(new URL("../data/usos-fotos.json", import.meta.url), "utf8"));
const usosGaleria = (m) => {
  const fotos = USOS_F[m.slug] || {};
  if (!Object.keys(fotos).length) return lista(m.usos);
  const figs = m.usos
    .map((u, i) => {
      const x = fotos[i];
      if (!x) return `<figure class="sin-foto"><div class="rombo" aria-hidden="true"></div><figcaption>${esc(u)}</figcaption></figure>`;
      const src = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(x.f)}?width=960`;
      const pag = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.f.replace(/ /g, "_"))}`;
      return `<figure><a href="${pag}" target="_blank" rel="noopener"><img src="${src}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('figure').classList.add('sin-foto');this.closest('a').outerHTML='<div class=rombo></div>'"></a><figcaption>${esc(u)}<small>Foto: ${esc(x.by)}, ${esc(x.lic)}, vía Wikimedia Commons</small></figcaption></figure>`;
    })
    .join("");
  return `<div class="tira usos" tabindex="0">${figs}</div>`;
};

// ---------- Fichas ----------
minerales.forEach((m, i) => {
  const ant = minerales[(i - 1 + total) % total], sig = minerales[(i + 1) % total];
  const lugar = `N.º ${dos(m.n)} de la caja, en la fila de ${FILAS[m.fila].toLowerCase()}`;
  const subir = existsSync(new URL(`../public/fotos/${m.slug}.jpg`, import.meta.url))
    ? ""
    : `<div class="mi-foto si-tengo" data-foto="${m.slug}"><label class="boton sec">Sacale una foto a la tuya<input type="file" accept="image/*" capture="environment" hidden></label><p class="nota">La foto queda guardada en este teléfono y aparece primera en la galería.</p></div>`;
  const estado =
    m.estado === "tengo"
      ? `<p class="pieza">Tu pieza mide ${esc(m.pieza.largo)} y pesa ${esc(m.pieza.peso)}${m.pieza.frasco ? ". Va guardada en su placa de Petri" : ""}. Su lugar es el ${lugar}.</p>`
      : `<section class="mision" data-mision="${m.slug}">
<h2>Misión: conseguirla</h2>
<p class="si-falta">Su lugar es el ${lugar}. Buscá una de hasta 2,5 cm, que es lo que entra en la celda.</p>
<p class="si-falta">${esc(m.buscar)}</p>
<p class="si-tengo">Conseguida. Ya ocupa su lugar, el ${lugar}.</p>
<div class="acciones"><button type="button" class="si-falta" data-conseguir="${m.slug}">Ya la conseguí</button><button type="button" class="sec si-tengo" data-soltar="${m.slug}">Me equivoqué, todavía no</button></div>
${subir}
</section>`;
  const plegable = (titulo, html, abierto = false) => `<details class="plegable"${abierto ? " open" : ""}><summary><h2>${titulo}</h2></summary><div class="plegable-cuerpo">${html}</div></details>`;
  const cuidado = `<div class="cuidado ${m.toxicidad.nivel === "segura" ? "" : "cuidado-si"}"><strong>${esc(m.toxicidad.titulo)}</strong>${esc(m.toxicidad.texto)}</div>`;
  const cuerpo = `<div class="ficha" style="--a:${m.color.a}">
${carta(m)}
<div class="texto">
<p class="bajada">${esc(m.descripcion)}</p>
${m.toxicidad.nivel === "segura" ? "" : cuidado}
${estado}
<section class="probar" data-exp-caja="${m.slug}"><h2>Probalo vos</h2><p>${esc(m.experimento)}</p><div class="acciones"><button type="button" class="no-hecho" data-exp="${m.slug}">Lo hice</button><span class="hecho">Experimento hecho. Suma para tus misiones de laboratorio.</span></div></section>
<h2>Datos que sorprenden</h2>${lista(m.particularidades)}
${galeria(m)}
<h2 class="mas-titulo">Para saber más</h2>
${plegable("De qué está hecha", `<p>${esc(m.composicion)}</p><p class="nota">${esc(m.familia)}. Fórmula: ${esc(m.formula)}. En inglés: ${esc(m.en)}.</p>`)}
${plegable("Cómo se forma y cómo se extrae", `<p>${esc(m.formacion)}</p><p>${esc(m.extraccion)}</p>`)}
${plegable("Dónde se encuentra", paises(m.paises))}
${plegable("Para qué se usa", usosGaleria(m))}
${plegable("Cuánto vale y qué tan común es", `<p><span class="escala">${pips(m.valor.nivel)}</span>${VALOR[m.valor.nivel]}. ${esc(m.valor.texto)}</p><p><span class="escala">${rombos(m.abundancia.nivel)}</span> ${ABUND[m.abundancia.nivel]}. ${esc(m.abundancia.texto)}</p>`)}
${plegable("Textura, colores y dureza", `<p>${esc(m.textura)}</p><p>Dureza: ${coma(m.dureza)} en la escala de Mohs, que va de 1 (talco, se raya con la uña) a 10 (diamante). La columna a la izquierda de la carta la muestra.</p>`)}
${m.toxicidad.nivel === "segura" ? plegable("Cuidados", cuidado) : ""}
<nav class="vecinos" aria-label="Otras piezas"><a href="${BASE}/m/${ant.slug}/">Anterior: ${esc(ant.nombre)}</a><a href="${BASE}/m/${sig.slug}/">Siguiente: ${esc(sig.nombre)}</a></nav>
</div>
</div>`;
  escribir(`m/${m.slug}/index.html`, pagina({ titulo: `${m.nombre} | ${col.marca}`, desc: m.descripcion, cuerpo }));
  // Dirección corta y estable para los QR: /q/07 → /m/<slug>/
  escribir(
    `q/${dos(m.n)}/index.html`,
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(m.nombre)}</title><meta http-equiv="refresh" content="0; url=${BASE}/m/${m.slug}/"><link rel="canonical" href="${BASE}/m/${m.slug}/"></head><body><p><a href="${BASE}/m/${m.slug}/">Ver ${esc(m.nombre)}</a></p><script>location.replace("${BASE}/m/${m.slug}/")</script></body></html>`
  );
});

// ---------- Índice: la caja, fila por fila ----------
const mini = (m) =>
  `<a class="mini ${clases(m)}" data-slug="${m.slug}" href="${BASE}/m/${m.slug}/" style="${estilo(m)}"><div class="arte">${artFor(m.slug, "i", m.color.a)}<span class="incognita" aria-hidden="true">?</span></div><span class="num">N.º ${dos(m.n)} <em>${rareza(m)[0]}</em></span><strong>${esc(m.nombre)}</strong></a>`;
const filasHtml = [1, 2, 3, 4, 5, 6]
  .map((f) => `<section class="fila-caja" id="fila-${f}" data-fila="${f}" style="--c:${FAM_COLOR[f]}"><h2>${FILAS[f]}</h2><div class="grilla">${minerales.filter((m) => m.fila === f).map(mini).join("\n")}</div></section>`)
  .join("\n");
// ---------- Mapa de la caja: bisagra arriba, una columna por familia ----------
const mapaCaja = (() => {
  const cols = [1, 2, 3, 4, 5, 6]
    .map((f) => {
      const celdas = minerales
        .filter((m) => m.fila === f)
        .map((m) => {
          const propia = existsSync(new URL(`../public/fotos/${m.slug}.jpg`, import.meta.url));
          const dentro = propia ? `<img src="${BASE}/fotos/${m.slug}.jpg" alt="" loading="lazy">` : `<span class="hueco" aria-hidden="true">?</span>`;
          return `<a class="celda${m.estado === "falta" ? " falta" : ""}" data-slug="${m.slug}" href="${BASE}/m/${m.slug}/" style="--a:${m.color.a};grid-row:span ${m.celdas}">${dentro}<span class="rot"><b>${dos(m.n)}</b> ${esc(m.nombre)}${m.pieza && m.pieza.frasco ? " <i>en Petri</i>" : ""}</span></a>`;
        })
        .join("");
      const libres = 6 - minerales.filter((m) => m.fila === f).reduce((a, m) => a + m.celdas, 0);
      const extra = Array.from({ length: Math.max(libres, 0) }, () => `<a class="celda libre" href="${BASE}/taller/"><span class="hueco" aria-hidden="true">+</span><span class="rot">Lugar libre: tu hallazgo</span></a>`).join("");
      return `<div class="col"><h3>${FILA_CORTA[f]}</h3><div class="celdas">${celdas}${extra}</div></div>`;
    })
    .join("");
  const quitar = [1, 2, 3, 4, 5, 6].map((f) => `${FILA_CORTA[f]}: ${minerales.filter((m) => m.fila === f).reduce((a, m) => a + m.celdas - 1, 0)}`).join(" · ");
  return `<section class="mapa" id="caja"><h2>El mapa de la caja</h2><p>Así va cada pieza, con la bisagra arriba y la traba hacia vos. Cada columna es una familia; adentro, las piezas van por número desde la bisagra. Las fotos son las que ya tenés; los signos de pregunta, piezas por conseguir; el signo más, un lugar libre para algo que encuentres vos. Para sumar una pieza, seguí la guía del <a href="${BASE}/taller/">taller</a>.</p>
<div class="caja"><div class="bisagra">bisagra</div><div class="cols">${cols}</div><div class="traba">traba · frente</div></div>
<p class="nota">La selenita y las dos placas de Petri ocupan dos celdas cada una: para eso se sacan paletitas divisorias. Las paletitas que sobraron vienen en una bolsita, por si querés volver a dividir alguna celda.</p></section>`;
})();

const rangoDe = (n) => {
  let i = 0;
  RANGOS.forEach((r, k) => { if (n >= r[0]) i = k; });
  const sig = RANGOS[i + 1];
  return [RANGOS[i][1], sig ? `Te faltan ${sig[0] - n} ${sig[0] - n === 1 ? "pieza" : "piezas"} para ser ${sig[1]}.` : "Completaste la caja entera."];
};
const abanico = ["fluorita-octaedrica", "lapislazuli", "ojo-de-tigre"]
  .map((sl) => minerales.find((m) => m.slug === sl))
  .filter(Boolean)
  .map((m) => `<a href="${BASE}/m/${m.slug}/" aria-label="${esc(m.nombre)}">${carta(m, "h3").replace(/url\(#c/g, "url(#h").replace(/id="c/g, 'id="h')}</a>`)
  .join("");
const estratos = [1, 2, 3, 4, 5, 6]
  .map((f) => {
    const todos = minerales.filter((m) => m.fila === f);
    return `<a href="#fila-${f}" style="--c:${FAM_COLOR[f]}"><span>${FILAS[f]}</span><span data-cuenta="${f}">${todos.filter((m) => m.estado === "tengo").length} de ${todos.length}</span></a>`;
  })
  .join("");
const escalera = MOHS.map(([n, nombre, slug]) => {
  const m = slug && minerales.find((x) => x.slug === slug);
  return m
    ? `<li class="${m.estado === "falta" ? "falta" : ""}" data-slug="${slug}"><a href="${BASE}/m/${slug}/"><b>${n}</b><span>${nombre}</span></a></li>`
    : `<li class="imposible"><span><b>${n}</b><span>${nombre}</span></span></li>`;
}).join("");

escribir(
  "index.html",
  pagina({
    titulo: `${col.titulo} | ${col.marca}`,
    desc: col.bajada,
    cuerpo: `<section class="portada heroe"><div class="hero-txt"><h1>${esc(col.titulo)}</h1><p>${esc(col.bajada)}</p>
<div class="rango"><svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path d="M24 3 45 19 24 45 3 19z" fill="#e7c65a"/><path d="M24 3 31 19 24 45 17 19z" fill="#fff" opacity=".5"/><path d="M3 19h42M24 3 17 19M24 3l7 16" stroke="#3a2c05" stroke-width="1.4" fill="none"/></svg><div><b id="rango-nombre">${rangoDe(tengo.length)[0]}</b><span id="rango-sig">${rangoDe(tengo.length)[1]}</span></div></div>
<div class="progreso" aria-live="polite"><div class="progreso-barra"><span id="progreso-fill" style="width:${Math.round((tengo.length / total) * 100)}%"></span></div><p><strong id="progreso-n">${tengo.length}</strong> de ${total} piezas conseguidas</p></div>
</div><div class="abanico">${abanico}</div>
</section>
<aside class="dedicatoria"><p>Thiago: esta caja la armamos entre todos para vos. Doce piezas son el comienzo; el resto de la colección la vas a ir encontrando vos. Que la disfrutes mucho.</p><p class="firma">Fede, Mar, Mely, Noe y Mariano</p></aside>
<nav class="estratos" aria-label="Las seis familias de la caja">${estratos}</nav>
${mapaCaja}
<section class="mohs-mision"><h2>Misión: completar la escala de Mohs</h2><p>Diez escalones de dureza, del mineral más blando al más duro. Cada uno raya a todos los anteriores. El diamante es el único que no tiene lugar en la caja: ese queda para algún día.</p><ol class="escalera">${escalera}</ol></section>
<section class="misiones" id="misiones"><h2>Misiones</h2><p>Cada insignia se enciende sola cuando cumplís lo que pide. Algunas ya las ganaste con las piezas que vinieron en la caja.</p>${["Familias", "Poderes", "Laboratorio"].map((g) => `<h3>${g}</h3><ul class="insignias">${MISIONES.filter((x) => x.g === g).map((x) => `<li class="insignia" data-insignia="${x.id}"${x.c ? ` style="--c:${x.c}"` : ""}><span class="gema" aria-hidden="true"></span><div><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em data-avance></em></div></li>`).join("")}</ul>`).join("")}</section>
${filasHtml}
<section class="respaldo" id="respaldo"><h2>Tu progreso, a salvo</h2><p>Lo que conseguís se guarda en este teléfono. Si lo cambiás o se borra, este código lo trae de vuelta: anotalo en un papel dentro de la caja o mandátelo por mensaje cada tanto.</p>
<div class="panel"><p class="codigo" id="codigo" aria-live="polite">…</p><div class="acciones"><button type="button" id="copiar-codigo">Copiar código</button></div>
<label for="restaurar">¿Teléfono nuevo? Escribí acá tu código</label><input id="restaurar" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="LT-XXXX-XXXX-XXXX-XX"><div class="acciones"><button type="button" class="sec" id="restaurar-ya">Recuperar mi progreso</button></div><p class="nota" id="respaldo-msj">El código guarda piezas y experimentos. Las fotos que saques quedan solo en el teléfono.</p></div></section>
<p class="pie"><a href="${BASE}/etiquetas/">Imprimir etiquetas con QR</a></p>`,
  })
);

// ---------- Lista de caza: lo que falta, pensado para llevar a la tienda ----------
const caza = minerales
  .filter((m) => m.estado === "falta")
  .map(
    (m) => `<li class="presa" data-slug="${m.slug}" data-presa style="--a:${m.color.a}">
<div class="presa-cab"><span class="presa-n">${dos(m.n)}</span><div><h2><a href="${BASE}/m/${m.slug}/">${esc(m.nombre)}</a></h2><p class="en">En inglés: <strong>${esc(m.en)}</strong></p></div></div>
<p>${esc(m.buscar)}</p>
<p class="nota">Tamaño: hasta 2,5 cm (1 pulgada). Precio orientativo: ${esc(m.usd)} dólares.</p>
<div class="acciones"><button type="button" data-conseguir="${m.slug}">Ya la conseguí</button></div>
</li>`
  )
  .join("\n");
escribir(
  "caza/index.html",
  pagina({
    titulo: `Lista de caza | ${col.marca}`,
    desc: "Las piezas que faltan, con su nombre en inglés y cómo reconocerlas.",
    cuerpo: `<section class="portada"><h1>Lista de caza</h1><p>Las piezas que todavía no tenés, listas para llevar a una tienda de minerales o a un museo. Funciona sin conexión una vez que abriste el sitio.</p></section>
<div class="panel caza-tips"><p><strong>Para pedir en la tienda:</strong> «Do you have a small piece of…?» y el nombre en inglés. Tiene que entrar en una celda: una pulgada como mucho.</p><p><strong>Antes de pagar:</strong> preguntá de dónde viene («Where is it from?») y anotalo. Un buen coleccionista siempre sabe el origen de sus piezas.</p><p class="nota">Los precios son una guía aproximada para piezas chicas; cambian según la tienda y la calidad.</p></div>
<p class="caza-cuenta" aria-live="polite"><strong id="caza-n"></strong></p>
<ol class="presas">${caza}</ol>
<p class="caza-fin" hidden>No queda nada por cazar: la caja está completa.</p>`,
  })
);

// ---------- Taller: guía de manos a la obra, también para imprimir ----------
const paso = (n, t, html) => `<li class="paso"><span class="paso-n">${n}</span><div><h3>${t}</h3>${html}</div></li>`;
escribir(
  "taller/index.html",
  pagina({
    titulo: `Taller | ${col.marca}`,
    desc: "Cómo sumar una pieza a la caja: espuma, cúter, placas de Petri y etiquetas.",
    cuerpo: `<section class="portada taller-cab"><div><h1>Manos a la obra</h1><p>La caja no está terminada: la terminás vos. Esta guía explica cómo darle su lugar a cada pieza nueva con los materiales que vienen en las bolsitas.</p></div><div class="taller-qr solo-imprimir" id="taller-qr"></div></section>
<div class="taller">
<section class="hoja"><h2>Qué hay en las bolsitas</h2>
<ul class="kit">
<li><b>Espuma gris</b>La misma que tiene la caja. Las celdas vacías ya traen la suya; los trozos sueltos son de repuesto.</li>
<li><b>Plancha de goma EVA</b>Tu mesa de corte. Todo lo que cortes, cortalo encima.</li>
<li><b>Paletitas divisorias</b>Las que se sacaron para unir celdas. Se vuelven a poner cuando quieras.</li>
<li><b>Etiquetas con QR</b>Una por cada pieza que falta, con su número.</li>
<li><b>Placas de Petri</b>Cajitas redondas de 35 mm para piezas muy chicas o frágiles.</li>
</ul>
<p class="nota">Lo que tenés que conseguir: un cúter de hoja nueva, una regla de metal, un lápiz blanco o una birome plateada y cinta doble faz. El pegamento para goma EVA es opcional.</p></section>

<section class="hoja reglas"><h2>Las reglas del taller</h2>
<ol>
<li><b>El cúter se usa con un adulto al lado.</b> Siempre, aunque ya te salga bien.</li>
<li><b>Se corta sobre la goma EVA.</b> Nunca sobre la mesa, la caja o la mano.</li>
<li><b>La mano que sostiene va detrás de la hoja.</b> Si la hoja se escapa, que no encuentre dedos en el camino.</li>
<li><b>Varias pasadas suaves.</b> Apretar tuerce el corte y hace saltar la hoja.</li>
<li><b>La hoja se guarda después de cada corte.</b> Un cúter abierto sobre la mesa es un accidente esperando.</li>
<li><b>Las piedras, lejos.</b> El polvo de espuma y el pegamento las manchan.</li>
</ol></section>

<section class="hoja"><h2>Cómo sumar una pieza nueva</h2>
<ol class="pasos">
${paso(1, "Encontrá su lugar", `<p>Abrí el mapa de la caja (el QR de la tapa) y buscá el número de tu pieza. Cada columna es una familia y los números van desde la bisagra hacia la traba.</p>`)}
${paso(2, "Probá el tamaño", `<p>Apoyala en su celda y cerrá la tapa sin forzar.</p><ul><li><b>Entra:</b> seguí al paso 3.</li><li><b>Es más larga que la celda:</b> sacá la paletita de al lado tirando hacia arriba y usá dos celdas.</li><li><b>Es muy chica, se desgrana o se deshoja:</b> va en una placa de Petri, que ocupa dos celdas.</li></ul>`)}
${paso(3, "Prepará la espuma", `<p>Sacá el bloque de espuma de esa celda. Si necesitás uno nuevo, medí la celda, marcá la espuma de repuesto y cortala con regla, uno o dos milímetros más grande, para que entre a presión.</p>`)}
${paso(4, "Hacele el nido", `<p>Apoyá la piedra sobre el bloque y marcá el contorno. Después elegí:</p><ul><li><b>Tajo en cruz:</b> dos cortes que se cruzan en el centro. Empujás la piedra y la espuma la abraza. Es lo más fácil.</li><li><b>Calado:</b> cortás el contorno dos milímetros por dentro de la línea y sacás el tapón. Queda más prolijo.</li></ul><p>Para las piezas frágiles, cortá justo sobre la línea: tienen que entrar sin presión.</p>`)}
${paso(5, "Probá antes de seguir", `<p>Bloque en la celda, piedra en el nido, tapa cerrada. Dale vuelta a la caja despacio: nada tiene que moverse ni hacer ruido. Si la tapa no cierra sola, el nido necesita más profundidad.</p>`)}
${paso(6, "Pegá la etiqueta", `<p>Buscá la etiqueta con su número. Limpiá el plástico y pegala por fuera, en la base de la caja, justo debajo de su celda. Así se escanea dando vuelta la caja, sin sacar nada.</p>`)}
${paso(7, "Anotala en la litoteca", `<p>Escaneá su QR, tocá «Ya la conseguí» y sacale una foto. Vas a ver subir tu progreso y, con suerte, una insignia nueva.</p>`)}
</ol></section>

<section class="hoja"><h2>Trucos de corte</h2>
<ul>
<li><b>Cortes rectos:</b> regla de metal del lado de la pieza que te quedás, hoja bien vertical y tres o cuatro pasadas por la misma ranura.</li>
<li><b>Curvas:</b> girá la espuma, no la mano.</li>
<li><b>Hoja nueva:</b> cuando arrastra en vez de deslizar, partí un segmento. La espuma la desafila rápido.</li>
<li><b>Si dudás, cortá de menos.</b> Agrandar un hueco es fácil; achicarlo, no.</li>
</ul></section>

<section class="hoja"><h2>Cómo armar una placa de Petri</h2>
<ol>
<li>Cortá un círculo de goma EVA usando la base de la placa como molde y apoyalo en el fondo.</li>
<li>Poné la pieza en el centro. Si rueda, hacele un tajo chiquito a la goma EVA para que calce.</li>
<li>Tapá y dale una vuelta de cinta transparente por el borde, para que no se abra en un viaje.</li>
<li>Hacele a la espuma de la caja un hueco redondo del tamaño de la placa, en un bloque de dos celdas.</li>
</ol></section>

<section class="hoja"><h2>Paletitas, pegamento y arreglos</h2>
<ul>
<li><b>Volver a dividir una celda:</b> la paletita entra de arriba hacia abajo por las ranuras, hasta hacer tope. Cortá la espuma en dos para que quede un bloque de cada lado.</li>
<li><b>Pegar dos capas:</b> cinta doble faz, que pega al instante y no tiene olor. Si usás pegamento para goma EVA, poné poco, con la ventana abierta, y dejá secar con un libro encima antes de guardar.</li>
<li><b>El hueco quedó grande:</b> rellenalo con una tirita de espuma contra la piedra.</li>
<li><b>El corte salió torcido:</b> ese bloque sirve para una celda más chica. Guardalo.</li>
<li><b>Se arruinó una etiqueta:</b> se pueden volver a imprimir desde la litoteca, en la página de etiquetas.</li>
</ul></section>

<section class="hoja"><h2>Para viajar</h2>
<ul>
<li>Antes de cerrar, poné una plancha de espuma del tamaño de la caja sobre todas las piezas.</li>
<li>La caja viaja mejor acostada y entre ropa.</li>
<li>El cúter y el pegamento no van en el equipaje de mano.</li>
</ul></section>
</div>`,
    scripts: `<script src="${BASE}/vendor/qrcode.js"></script><script>(function(){var q=qrcode(0,"M");q.addData("https://federicocastro.github.io${BASE}/taller/");q.make();document.getElementById("taller-qr").innerHTML=q.createSvgTag({cellSize:3,margin:0,scalable:true})+"<span>Esta guía, en el teléfono</span>";})();</script>`,
  })
);

// ---------- Duelo: ¿cuál gana? ----------
const duelo = minerales.map((m) => ({ s: m.slug, n: m.nombre, d: m.dureza, v: m.valor.nivel, a: m.abundancia.nivel }));
escribir(
  "duelo/index.html",
  pagina({
    titulo: `Duelo | ${col.marca}`,
    desc: "Dos cartas, una pregunta: ¿cuál gana?",
    cuerpo: `<section class="portada"><h1>Duelo</h1><p>Dos cartas y una pregunta. Diez rondas. Para ganar hay que conocer la colección: la respuesta está en los números de cada carta.</p></section>
<section class="duelo" id="duelo">
<p class="duelo-marcador"><span id="duelo-ronda">Ronda 1 de 10</span><span id="duelo-puntos">0 aciertos</span><span id="duelo-record"></span></p>
<h2 id="duelo-pregunta" aria-live="polite"></h2>
<div class="duelo-mesa"><button type="button" class="duelo-carta" id="duelo-a"></button><span class="duelo-vs" aria-hidden="true">vs</span><button type="button" class="duelo-carta" id="duelo-b"></button></div>
<p class="duelo-veredicto" id="duelo-veredicto" aria-live="polite"></p>
<div class="acciones"><button type="button" id="duelo-sig" hidden>Siguiente ronda</button></div>
</section>
<div hidden id="duelo-cartas">${minerales.map((m) => `<div data-carta="${m.slug}" class="mini r${rareza(m)[1]}" style="${estilo(m)}"><div class="arte">${artFor(m.slug, "d", m.color.a)}</div><strong>${esc(m.nombre)}</strong></div>`).join("")}</div>`,
    scripts: `<script>window.DUELO = ${JSON.stringify(duelo)};</script><script src="${BASE}/duelo.js" defer></script>`,
  })
);

// ---------- Etiquetas ----------
const datosEtq = minerales.map((m) => ({ n: dos(m.n), nombre: m.nombre, a: m.color.a, petri: !!(m.pieza && m.pieza.frasco), falta: m.estado === "falta", art: artFor(m.slug, "e", m.color.a) }));
escribir(
  "etiquetas/index.html",
  pagina({
    titulo: `Etiquetas | ${col.marca}`,
    desc: "Etiquetas con código QR para la caja.",
    cuerpo: `<section class="no-imprimir">
<div class="portada"><h1>Etiquetas con QR</h1><p>Un sticker para el fondo de cada celda: a color las piezas que ya están, en gris las que faltan. Imprimí en papel autoadhesivo A4, al 100 % de escala (sin “ajustar a la página”) y con los gráficos de fondo activados.</p></div>
<div class="panel"><label for="base">Dirección del sitio que van a abrir los QR</label><input id="base" type="url" inputmode="url" placeholder="https://tu-sitio.vercel.app"><p class="nota">Tiene que ser la dirección definitiva: una vez impresas, las etiquetas no se pueden cambiar.</p><div class="acciones"><button id="imprimir">Imprimir etiquetas</button></div></div>
</section>
<div id="hojas"></div>`,
    scripts: `<script src="${BASE}/vendor/qrcode.js"></script>
<script>
const DATOS = ${JSON.stringify(datosEtq)};
const TITULO = ${JSON.stringify(col.titulo)};
const NOMBRE = new URLSearchParams(location.search).get("nombre") || "";
const base = document.getElementById("base");
const guardada = (() => { try { return localStorage.getItem("litoteca-base"); } catch (e) { return null; } })();
base.value = guardada || (location.origin + ${JSON.stringify(BASE)});
function qr(texto, mm) {
  const q = qrcode(0, texto.length <= 42 ? "M" : "L"); q.addData(texto); q.make();
  const n = q.getModuleCount(), m = 3, t = n + m * 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + m) + "," + (r + m) + "h1v1h-1z";
  return '<svg class="qr" xmlns="http://www.w3.org/2000/svg" width="' + mm + 'mm" height="' + mm + 'mm" viewBox="0 0 ' + t + " " + t + '" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="' + t + '" height="' + t + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}
const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function dibujar() {
  const b = base.value.trim().replace(/\\/+$/, "");
  try { localStorage.setItem("litoteca-base", b); } catch (err) {}
  const celdas = DATOS.map((m) => '<div class="etq etq-celda' + (m.falta ? " falta" : "") + '" style="--a:' + m.a + '"><div class="izq"><div class="fig">' + m.art + (m.falta ? '<span class="incognita">?</span>' : "") + '</div><div class="t"><span>N.º ' + m.n + (m.falta ? " por conseguir" : "") + "</span><b>" + e(m.nombre) + "</b></div></div>" + qr(b + "/q/" + m.n, 15) + "</div>").join("");
  const petri = DATOS.filter((m) => m.petri).map((m) => '<div class="etq etq-petri" style="--a:' + m.a + '">' + qr(b + "/q/" + m.n, 15) + '<div class="t"><b>' + m.n + " " + e(m.nombre) + "</b></div></div>").join("");
  const tapa = '<div class="etq etq-tapa">' + qr(b + "/", 40) + '<div class="t"><b>' + e(TITULO) + "</b>" + (NOMBRE ? "<i>Colección de " + e(NOMBRE) + "</i>" : "") + "<span>" + DATOS.length + " lugares, " + DATOS.filter((m) => !m.falta).length + " piezas para empezar. Escaneá este código para ver la caja completa y lo que falta conseguir.</span></div></div>";
  document.getElementById("hojas").innerHTML =
    '<section class="grupo-etq"><h2>Tapa de la caja (95 × 55 mm)</h2><div class="hoja">' + tapa + "</div></section>" +
    '<section class="grupo-etq"><h2>Fondo de cada celda (40 × 24 mm)</h2><div class="hoja">' + celdas + "</div></section>" +
    '<section class="grupo-etq"><h2>Redondas para la base de las placas de Petri (Ø 32 mm)</h2><div class="hoja">' + petri + "</div></section>";
}
base.addEventListener("input", dibujar);
document.getElementById("imprimir").addEventListener("click", () => window.print());
dibujar();
</script>`,
  })
);

// ---------- Mis hallazgos (Supabase) ----------
escribir(
  "mi-coleccion/index.html",
  pagina({
    titulo: `Mis hallazgos | ${col.marca}`,
    desc: "Sumá piedras que no están en la lista, con una foto.",
    cuerpo: `<section class="portada"><h1>Mis hallazgos</h1><p>Para las piedras que no están en la caja: sacales una foto, pedí ayuda para reconocerlas y guardalas en tu colección.</p></section>
<div id="sin-config" class="aviso oculto"><strong>Esta parte todavía no está conectada.</strong> Las cartas y la caja funcionan igual. Para activar los hallazgos con foto hay que completar los datos de Supabase en config.js (está explicado en el LEEME).</div>
<section id="acceso" class="panel oculto">
<h2>Entrar</h2>
<form id="form-acceso">
<label for="email">Correo</label><input id="email" type="email" autocomplete="email" required>
<label for="clave">Contraseña</label><input id="clave" type="password" autocomplete="current-password" minlength="8" required>
<div class="acciones"><button type="submit" id="entrar">Entrar</button><button type="button" class="sec" id="crear">Crear cuenta</button></div>
<p id="msg-acceso" class="nota" role="status"></p>
</form>
</section>
<section id="app" class="oculto">
<div class="panel">
<h2>Sumar una piedra</h2>
<label for="foto">Foto de la piedra</label>
<input id="foto" type="file" accept="image/*" capture="environment">
<img id="previa" class="vista-previa oculto" alt="Foto elegida">
<div class="acciones"><button id="identificar" disabled>Pedir ayuda para reconocerla</button></div>
<p id="msg-ia" class="nota" role="status"></p>
<ul id="candidatos" class="candidatos"></ul>
<div id="guardar" class="oculto">
<label for="nombre">Nombre</label><input id="nombre" type="text" maxlength="80">
<label for="lugar">Dónde la encontraste o conseguiste</label><input id="lugar" type="text" maxlength="120">
<label for="notas">Notas</label><textarea id="notas" rows="3" maxlength="600"></textarea>
<div class="acciones"><button id="btn-guardar">Guardar en mi colección</button></div>
</div>
</div>
<h2 class="titulo-seccion">Mis piedras</h2>
<p id="vacio" class="nota oculto">Todavía no sumaste ninguna. Sacale una foto a la primera.</p>
<div id="mios" class="mios"></div>
<p class="pie"><a href="${BASE}/">Ver la caja completa</a><button class="sec" id="salir">Cerrar sesión</button></p>
</section>`,
    scripts: `<script src="${BASE}/config.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>
<script src="${BASE}/coleccion.js"></script>`,
  })
);

// ---------- Archivos estáticos ----------
mkdirSync(join(dist, "vendor"), { recursive: true });
cpSync(join(raiz, "vendor/qrcode.js"), join(dist, "vendor/qrcode.js"));
cpSync(join(raiz, "public"), dist, { recursive: true });
writeFileSync(join(dist, "mundo.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MUNDO.w} ${MUNDO.h}"><path d="${MUNDO.tierra}${Object.values(MUNDO.es).map((g) => g.d).join("")}" fill="#2c3f48" stroke="#0f171c" stroke-width=".7" stroke-linejoin="round"/></svg>`);
writeFileSync(join(dist, "catalogo.json"), JSON.stringify(minerales.map((m) => ({ n: m.n, slug: m.slug, nombre: m.nombre, estado: m.estado }))));
writeFileSync(join(dist, "manifest.webmanifest"), JSON.stringify({ name: col.titulo, short_name: "Litoteca", start_url: `${BASE}/`, scope: `${BASE}/`, display: "standalone", background_color: "#0f171c", theme_color: "#0f171c", lang: "es", icons: [{ src: `${BASE}/icono-180.png`, sizes: "180x180", type: "image/png" }, { src: `${BASE}/icono-512.png`, sizes: "512x512", type: "image/png", purpose: "any maskable" }] }));
// Sin conexión: el service worker guarda todo el sitio la primera vez que se abre.
const archivos = [];
const andar = (dir) => readdirSync(dir).forEach((f) => { const p = join(dir, f); statSync(p).isDirectory() ? andar(p) : archivos.push(p); });
andar(dist);
const rutas = archivos
  .map((p) => "/" + relative(dist, p).split("\\").join("/"))
  .filter((r) => !r.startsWith("/q/") && !r.startsWith("/etiquetas/") && !r.startsWith("/mi-coleccion/") && r !== "/sw.js" && !r.endsWith("coleccion.js") && !r.endsWith("config.js") && !r.endsWith("qrcode.js"))
  .map((r) => BASE + r.replace(/index\.html$/, ""));
const huella = createHash("sha1");
archivos.filter((p) => !p.endsWith("sw.js")).sort().forEach((p) => huella.update(readFileSync(p)));
writeFileSync(
  join(dist, "sw.js"),
  `const CACHE = "litoteca-${huella.digest("hex").slice(0, 10)}";
const RUTAS = ${JSON.stringify(rutas)};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(RUTAS.map((r) => c.add(r)))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("litoteca-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const limpia = u.origin + u.pathname;
  // Primero la red (así llegan las novedades); si no hay señal, lo guardado.
  e.respondWith(
    fetch(e.request).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(limpia, copia)); } return r; })
      .catch(() => caches.match(limpia).then((r) => r || caches.match(limpia.replace(/\\/?$/, "/")) ).then((r) => r || Response.error()))
  );
});
`
);
console.log(`Listo: ${total} fichas en dist/`);
