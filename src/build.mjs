// Genera el sitio estático en dist/ a partir de data/*.json. Sin dependencias.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { artFor } from "./art.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (p) => JSON.parse(readFileSync(join(raiz, p), "utf8"));
const minerales = leer("data/minerales.json").sort((a, b) => a.n - b.n);
const col = leer("data/coleccion.json");
const css = readFileSync(join(raiz, "src/styles.css"), "utf8");
const total = minerales.length;
const dist = join(raiz, "dist");
// BASE: carpeta bajo la que se publica el sitio. "" para un dominio propio, "/litoteca" para GitHub Pages.
const BASE = (process.env.BASE ?? col.base ?? "").replace(/\/+$/, "");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dos = (n) => String(n).padStart(2, "0");
const escribir = (ruta, html) => {
  const f = join(dist, ruta);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
};

const ABUND = ["", "Muy rara", "Escasa", "Frecuente", "Común", "Muy común"];
const VALOR = ["", "Muy accesible", "Accesible", "Precio medio", "Cara", "Muy cara"];

const pips = (n) => `<span class="pips" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}>$</i>`).join("")}</span>`;
const rombos = (n) => `<span class="rombos" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
const mohs = (d) =>
  `<ol class="mohs" aria-label="Dureza ${String(d).replace(".", ",")} en la escala de Mohs, de 1 a 10">` +
  Array.from({ length: 10 }, (_, k) => {
    const i = k + 1;
    const c = i <= Math.floor(d) ? "on" : i - 0.5 === d ? "medio" : "";
    return `<li${c ? ` class="${c}"` : ""}>${i}</li>`;
  }).join("") +
  `</ol>`;
const estilo = (m) => `--a:${m.color.a};--b:${m.color.b};--ink:${m.color.ink}`;

const pagina = ({ titulo, desc, cuerpo, extraHead = "", scripts = "" }) => `<!doctype html>
<html lang="${col.idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Cpath d=%27M16 2 30 16 16 30 2 16z%27 fill=%27%231d6f73%27/%3E%3Cpath d=%27M16 2 20 17 2 16z%27 fill=%27%23fff%27 opacity=%27.35%27/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600;800&display=swap" rel="stylesheet">
<style>${css}</style>${extraHead}
</head>
<body>
<nav class="barra"><a class="marca" href="${BASE}/">${esc(col.marca)}</a><a href="${BASE}/mi-coleccion/">Mi colección</a></nav>
<main>
${cuerpo}
</main>
${scripts}
</body>
</html>
`;

const carta = (m, h = "h1") => `<article class="carta" style="${estilo(m)}">
${mohs(m.dureza)}
<header>
<p class="num">N.º ${dos(m.n)} de ${total}</p>
<${h}>${esc(m.nombre)}</${h}>
<p class="apodo">${esc(m.apodo)}</p>
</header>
<div class="arte">${artFor(m.slug, "c")}</div>
<p class="linea"><span class="tipo">${esc(m.tipo)}</span><span class="formula">${esc(m.formula)}</span></p>
<dl class="stats">
<div><dt>Valor</dt><dd>${pips(m.valor.nivel)}</dd></div>
<div><dt>Abundancia</dt><dd>${rombos(m.abundancia.nivel)}</dd></div>
<div><dt>Dureza</dt><dd>${String(m.dureza).replace(".", ",")}</dd></div>
<div><dt>Cuidado</dt><dd>${m.toxicidad.nivel === "segura" ? "Segura" : "Atención"}</dd></div>
</dl>
</article>`;

const paises = (p) => {
  const conPct = p.lista.some((x) => x.pct != null);
  const max = Math.max(...p.lista.map((x) => x.pct || 0), 1);
  const filas = p.lista
    .map((x) =>
      conPct
        ? `<li><div class="fila"><span>${esc(x.n)}</span><span>${x.pct} %</span></div><div class="barra-p"><span style="width:${Math.round((x.pct / max) * 100)}%"></span></div>${x.nota ? `<small>${esc(x.nota)}</small>` : ""}</li>`
        : `<li><div class="fila"><span>${esc(x.n)}</span></div><small>${esc(x.nota || "")}</small></li>`
    )
    .join("");
  return `<p class="nota">${esc(p.tipo)}</p><ul class="paises">${filas}</ul>${p.extra ? `<p>${esc(p.extra)}</p>` : ""}<p class="nota">${esc(p.nota)}</p>`;
};
const lista = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

// ---------- Fichas ----------
minerales.forEach((m, i) => {
  const ant = minerales[(i - 1 + total) % total], sig = minerales[(i + 1) % total];
  const cuerpo = `<div class="ficha">
${carta(m)}
<div class="texto">
<p class="bajada">${esc(m.descripcion)}</p>
<p class="pieza">Tu pieza mide ${esc(m.pieza.largo)} y pesa ${esc(m.pieza.peso)}${m.pieza.frasco ? ". Va guardada en su placa de Petri" : ""}.</p>
<h2>De qué está hecha</h2><p>${esc(m.composicion)}</p><p class="nota">${esc(m.familia)}. Fórmula: ${esc(m.formula)}</p>
<h2>Cómo se forma</h2><p>${esc(m.formacion)}</p>
<h2>Cómo se extrae</h2><p>${esc(m.extraccion)}</p>
<h2>Dónde se encuentra</h2>${paises(m.paises)}
<h2>Cuánto vale</h2><p><span class="escala">${pips(m.valor.nivel)}</span>${VALOR[m.valor.nivel]}. ${esc(m.valor.texto)}</p>
<h2>Qué tan común es</h2><p><span class="escala">${rombos(m.abundancia.nivel)}</span> ${ABUND[m.abundancia.nivel]}. ${esc(m.abundancia.texto)}</p>
<h2>Para qué se usa</h2>${lista(m.usos)}
<h2>Datos curiosos</h2>${lista(m.particularidades)}
<h2>Textura y colores</h2><p>${esc(m.textura)}</p>
<h2>Dureza</h2><p>${String(m.dureza).replace(".", ",")} en la escala de Mohs, que va de 1 (talco, se raya con la uña) a 10 (diamante). La columna a la izquierda de la carta la muestra.</p>
<h2>Toxicidad y cuidados</h2><div class="cuidado ${m.toxicidad.nivel === "segura" ? "" : "cuidado-si"}"><strong>${esc(m.toxicidad.titulo)}</strong>${esc(m.toxicidad.texto)}</div>
<section class="probar"><h2>Probalo vos</h2><p>${esc(m.experimento)}</p></section>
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

// ---------- Índice ----------
escribir(
  "index.html",
  pagina({
    titulo: `${col.titulo} | ${col.marca}`,
    desc: col.bajada,
    cuerpo: `<section class="portada"><h1>${esc(col.titulo)}</h1><p>${esc(col.bajada)}</p></section>
<div class="grilla">
${minerales
  .map(
    (m) => `<a class="mini" href="${BASE}/m/${m.slug}/" style="${estilo(m)}"><div class="arte">${artFor(m.slug, "i")}</div><span class="num">N.º ${dos(m.n)}</span><strong>${esc(m.nombre)}</strong>${pips(m.valor.nivel)}</a>`
  )
  .join("\n")}
</div>
<p class="pie"><a href="${BASE}/mi-coleccion/">Sumar una piedra nueva con una foto</a><a href="${BASE}/etiquetas/">Imprimir etiquetas con QR</a></p>`,
  })
);

// ---------- Etiquetas ----------
const datosEtq = minerales.map((m) => ({ n: dos(m.n), nombre: m.nombre, formula: m.formula, a: m.color.a, frasco: m.pieza.frasco }));
escribir(
  "etiquetas/index.html",
  pagina({
    titulo: `Etiquetas | ${col.marca}`,
    desc: "Etiquetas con código QR para la caja y los estuches.",
    cuerpo: `<section class="no-imprimir">
<div class="portada"><h1>Etiquetas con QR</h1><p>Cada código lleva a la ficha de su pieza. Imprimí en papel autoadhesivo A4, al 100 % de escala (sin “ajustar a la página”), y recortá por la línea punteada.</p></div>
<div class="panel"><label for="base">Dirección del sitio que van a abrir los QR</label><input id="base" type="url" inputmode="url" placeholder="https://tu-sitio.vercel.app"><p class="nota">Tiene que ser la dirección definitiva: una vez impresas, las etiquetas no se pueden cambiar.</p><div class="acciones"><button id="imprimir">Imprimir etiquetas</button></div></div>
</section>
<div id="hojas"></div>`,
    scripts: `<script src="${BASE}/vendor/qrcode.js"></script>
<script>
const DATOS = ${JSON.stringify(datosEtq)};
const TITULO = ${JSON.stringify(col.titulo)};
const base = document.getElementById("base");
const guardada = (() => { try { return localStorage.getItem("litoteca-base"); } catch (e) { return null; } })();
base.value = guardada || (location.origin + ${JSON.stringify(BASE)});
function qr(texto, mm) {
  const q = qrcode(0, texto.length <= 42 ? "M" : "L"); q.addData(texto); q.make();
  const n = q.getModuleCount(), m = 3, t = n + m * 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + m) + "," + (r + m) + "h1v1h-1z";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + mm + 'mm" height="' + mm + 'mm" viewBox="0 0 ' + t + " " + t + '" shape-rendering="crispEdges" role="img" aria-label="Código QR"><rect width="' + t + '" height="' + t + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}
const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function dibujar() {
  const b = base.value.trim().replace(/\\/+$/, "");
  try { localStorage.setItem("litoteca-base", b); } catch (err) {}
  const caja = DATOS.map((m) => '<div class="etq etq-caja" style="--a:' + m.a + '"><i class="franja"></i>' + qr(b + "/q/" + m.n, 20) + '<div class="t"><span>N.º ' + m.n + "</span><b>" + e(m.nombre) + "</b><span>" + e(m.formula) + "</span></div></div>").join("");
  const frascos = DATOS.map((m) => '<div class="etq etq-frasco" style="--a:' + m.a + '"><i class="franja"></i>' + qr(b + "/q/" + m.n, 13) + '<div class="t"><span>N.º ' + m.n + "</span><b>" + e(m.nombre) + "</b></div></div>").join("");
  const petri = DATOS.map((m) => '<div class="etq etq-petri" style="--a:' + m.a + '">' + qr(b + "/q/" + m.n, 15) + '<div class="t"><b>' + m.n + " " + e(m.nombre) + "</b></div></div>").join("");
  const tapa = '<div class="etq etq-tapa">' + qr(b + "/", 40) + '<div class="t"><b>' + e(TITULO) + "</b><span>Escaneá este código para ver toda la colección. Cada pieza tiene además su propio código.</span></div></div>";
  document.getElementById("hojas").innerHTML =
    '<section class="grupo-etq"><h2>Tapa de la caja (95 × 55 mm)</h2><div class="hoja">' + tapa + "</div></section>" +
    '<section class="grupo-etq"><h2>Casilleros de la caja (50 × 30 mm)</h2><div class="hoja">' + caja + "</div></section>" +
    '<section class="grupo-etq"><h2>Tiras para celdas chicas o estuches (42 × 17 mm)</h2><div class="hoja">' + frascos + "</div></section>" +
    '<section class="grupo-etq"><h2>Redondas para placas de Petri de 35 mm (Ø 32 mm)</h2><div class="hoja">' + petri + "</div></section>";
}
base.addEventListener("input", dibujar);
document.getElementById("imprimir").addEventListener("click", () => window.print());
dibujar();
</script>`,
  })
);

// ---------- Mi colección ----------
escribir(
  "mi-coleccion/index.html",
  pagina({
    titulo: `Mi colección | ${col.marca}`,
    desc: "Sumá tus propias piedras con una foto.",
    cuerpo: `<section class="portada"><h1>Mi colección</h1><p>Sacale una foto a una piedra nueva, pedí ayuda para reconocerla y guardala junto a las demás.</p></section>
<div id="sin-config" class="aviso oculto"><strong>Falta conectar la base de datos.</strong> Completá la dirección y la clave pública de Supabase en el archivo config.js (está explicado en el LEEME).</div>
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
<h2 style="font-family:var(--display);margin-top:34px">Mis piedras</h2>
<p id="vacio" class="nota oculto">Todavía no sumaste ninguna. Sacale una foto a la primera.</p>
<div id="mios" class="mios"></div>
<p class="pie"><a href="${BASE}/">Ver las ${total} cartas de la colección</a><button class="sec" id="salir">Cerrar sesión</button></p>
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
writeFileSync(join(dist, "catalogo.json"), JSON.stringify(minerales.map((m) => ({ n: m.n, slug: m.slug, nombre: m.nombre }))));
console.log(`Listo: ${total} fichas en dist/`);
