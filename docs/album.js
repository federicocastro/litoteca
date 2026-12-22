// Álbum: recuerda en este dispositivo qué piezas se consiguieron y anima las cartas.
(function () {
  const CLAVE = "litoteca-conseguidas";
  const info = window.LITO || { total: 0, base: [] };
  const leer = () => {
    try { return JSON.parse(localStorage.getItem(CLAVE) || "[]"); } catch (e) { return []; }
  };
  const guardar = (lista) => {
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) {}
  };

  const EXP = "litoteca-experimentos";
  const leerExp = () => { try { return JSON.parse(localStorage.getItem(EXP) || "[]"); } catch (e) { return []; } };
  const orden = (info.piezas || []).map((p) => p[0]);
  const nombreDe = (s) => ((info.piezas || []).find((p) => p[0] === s) || [s, s])[1];
  const tengo = () => { const m = leer(); return orden.filter((s) => info.base.includes(s) || m.includes(s)); };
  const rangoDe = (n) => { let i = 0; (info.rangos || []).forEach((r, k) => { if (n >= r[0]) i = k; }); return i; };
  const recordDuelo = () => { try { return +localStorage.getItem("litoteca-duelo") || 0; } catch (e) { return 0; } };

  // ----- Misiones -----
  function estadoMision(m, mias, exps) {
    if (m.tipo === "todas") { const n = m.slugs.filter((s) => mias.includes(s)).length; return [n >= m.slugs.length, n + " de " + m.slugs.length]; }
    if (m.tipo === "alguna") { const s = m.slugs.find((x) => mias.includes(x)); return [!!s, s ? nombreDe(s) : "Todavía no"]; }
    if (m.tipo === "exp") return [exps.length >= m.n, Math.min(exps.length, m.n) + " de " + m.n];
    if (m.tipo === "duelo") { const r = recordDuelo(); return [r >= m.n, r ? "Tu récord: " + r : "Sin jugar"]; }
    return [false, ""];
  }
  const logradas = () => { const mias = tengo(), exps = leerExp(); return (info.misiones || []).filter((m) => estadoMision(m, mias, exps)[0]).map((m) => m.id); };

  // ----- Código de respaldo: 32 bits de piezas + 32 de experimentos, en letras -----
  const ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function codigo() {
    const mias = leer(), exps = leerExp();
    const bits = orden.map((s) => (mias.includes(s) ? 1 : 0)).concat(orden.map((s) => (exps.includes(s) ? 1 : 0)));
    while (bits.length % 5) bits.push(0);
    let txt = "", suma = 0;
    for (let i = 0; i < bits.length; i += 5) { const v = parseInt(bits.slice(i, i + 5).join(""), 2); suma = (suma * 7 + v + 3) % 32; txt += ABC[v]; }
    txt += ABC[suma];
    return "LT-" + txt.match(/.{1,4}/g).join("-");
  }
  function restaurar(texto) {
    const limpio = texto.toUpperCase().replace(/^LT/, "").replace(/[^A-Z2-9]/g, "");
    const largo = Math.ceil((orden.length * 2) / 5) + 1;
    if (limpio.length !== largo) return false;
    let suma = 0, bits = [];
    for (let i = 0; i < largo - 1; i++) { const v = ABC.indexOf(limpio[i]); if (v < 0) return false; suma = (suma * 7 + v + 3) % 32; bits = bits.concat(v.toString(2).padStart(5, "0").split("").map(Number)); }
    if (ABC[suma] !== limpio[largo - 1]) return false;
    const n = orden.length;
    const mias = new Set(leer()), exps = new Set(leerExp());
    orden.forEach((s, i) => { if (bits[i]) mias.add(s); if (bits[n + i]) exps.add(s); });
    guardar([...mias]);
    try { localStorage.setItem(EXP, JSON.stringify([...exps])); } catch (e) {}
    return true;
  }

  // ----- Aviso de logro -----
  function avisar(lineas) {
    let t = document.getElementById("logro");
    if (!t) { t = document.createElement("div"); t.id = "logro"; t.setAttribute("role", "status"); document.body.append(t); }
    t.innerHTML = "";
    lineas.forEach((l, i) => { const p = document.createElement(i ? "p" : "strong"); p.textContent = l; t.append(p); });
    t.classList.remove("ver"); void t.offsetWidth; t.classList.add("ver");
    clearTimeout(avisar.t); avisar.t = setTimeout(() => t.classList.remove("ver"), 5200);
  }
  function conLogros(accion, titulo) {
    const r0 = rangoDe(tengo().length), m0 = logradas();
    accion();
    pintar();
    const r1 = rangoDe(tengo().length), nuevas = logradas().filter((id) => !m0.includes(id));
    const lineas = [titulo];
    if (r1 > r0) lineas.push("Subiste de rango: ahora sos " + info.rangos[r1][1] + ".");
    nuevas.forEach((id) => lineas.push("Insignia nueva: " + info.misiones.find((m) => m.id === id).t + "."));
    avisar(lineas);
  }

  // ----- Fotos propias (quedan en el teléfono) -----
  const fotoDe = (s) => { try { return localStorage.getItem("litoteca-foto-" + s); } catch (e) { return null; } };
  function pintarFotos() {
    document.querySelectorAll("[data-foto]").forEach((caja) => {
      const s = caja.dataset.foto, url = fotoDe(s);
      const tira = document.querySelector(".fotos .tira");
      let fig = document.getElementById("mi-ejemplar");
      if (!url) { if (fig) fig.remove(); return; }
      if (!fig && tira) { fig = document.createElement("figure"); fig.id = "mi-ejemplar"; fig.className = "mia"; fig.innerHTML = '<img alt="Tu ejemplar"><figcaption><strong>Esta es la tuya.</strong> La foto la sacaste vos.</figcaption>'; tira.prepend(fig); }
      if (fig) fig.querySelector("img").src = url;
    });
    document.querySelectorAll(".caja .celda[data-slug]").forEach((c) => {
      const url = fotoDe(c.dataset.slug); if (!url) return;
      let im = c.querySelector("img"); const h = c.querySelector(".hueco");
      if (!im) { im = document.createElement("img"); im.alt = ""; c.prepend(im); }
      im.src = url; if (h) h.remove();
    });
  }
  document.addEventListener("change", (ev) => {
    const caja = ev.target.closest && ev.target.closest("[data-foto]");
    const f = caja && ev.target.files && ev.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      try { localStorage.setItem("litoteca-foto-" + caja.dataset.foto, c.toDataURL("image/jpeg", 0.78)); pintarFotos(); avisar(["Foto guardada", "Ya aparece primera en la galería y en el mapa de la caja."]); }
      catch (e) { avisar(["No se pudo guardar la foto", "El teléfono no tiene más lugar para este sitio."]); }
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  });

  function pintar() {
    const mias = leer(), exps = leerExp();
    document.querySelectorAll("[data-slug]").forEach((el) => {
      if (mias.includes(el.dataset.slug)) el.classList.remove("falta");
      else if (!info.base.includes(el.dataset.slug)) el.classList.add("falta");
    });
    document.querySelectorAll("[data-mision]").forEach((el) => el.classList.toggle("lograda", mias.includes(el.dataset.mision)));
    document.querySelectorAll("[data-exp-caja]").forEach((el) => el.classList.toggle("hecho-si", exps.includes(el.dataset.expCaja)));
    const todas = tengo(), n = todas.length;
    const num = document.getElementById("progreso-n"), barra = document.getElementById("progreso-fill");
    if (num) num.textContent = n;
    if (barra) barra.style.width = Math.round((n / info.total) * 100) + "%";
    const rn = document.getElementById("rango-nombre"), rs = document.getElementById("rango-sig");
    if (rn && info.rangos) {
      const i = rangoDe(n), sig = info.rangos[i + 1];
      rn.textContent = info.rangos[i][1];
      rs.textContent = sig ? "Te faltan " + (sig[0] - n) + (sig[0] - n === 1 ? " pieza" : " piezas") + " para ser " + sig[1] + "." : "Completaste la caja entera.";
    }
    document.querySelectorAll("[data-cuenta]").forEach((el) => {
      const sec = document.querySelector('[data-fila="' + el.dataset.cuenta + '"]');
      if (sec) el.textContent = sec.querySelectorAll(".mini:not(.falta)").length + " de " + sec.querySelectorAll(".mini").length;
    });
    (info.misiones || []).forEach((m) => {
      const el = document.querySelector('[data-insignia="' + m.id + '"]'); if (!el) return;
      const [ok, txt] = estadoMision(m, todas, exps);
      el.classList.toggle("lograda", ok);
      el.querySelector("[data-avance]").textContent = ok ? (m.tipo === "alguna" ? "Lograda con " + txt : "Lograda") : txt;
    });
    const presas = document.querySelectorAll("[data-presa]");
    if (presas.length) {
      let quedan = 0;
      presas.forEach((p) => { const ya = mias.includes(p.dataset.slug); p.hidden = ya; if (!ya) quedan++; });
      const cn = document.getElementById("caza-n"); if (cn) cn.textContent = quedan === 1 ? "Queda 1 pieza por cazar" : "Quedan " + quedan + " piezas por cazar";
      const fin = document.querySelector(".caza-fin"); if (fin) fin.hidden = quedan > 0;
    }
    const cod = document.getElementById("codigo"); if (cod && orden.length) cod.textContent = codigo();
    pintarFotos();
  }

  document.addEventListener("click", (ev) => {
    const si = ev.target.closest("[data-conseguir]"), no = ev.target.closest("[data-soltar]"), ex = ev.target.closest("[data-exp]");
    if (si) {
      const s = si.dataset.conseguir;
      conLogros(() => { const lista = leer(); if (!lista.includes(s)) lista.push(s); guardar(lista); }, "Pieza conseguida: " + nombreDe(s));
      const carta = document.querySelector(".ficha .carta");
      if (carta) { carta.classList.remove("festejo"); void carta.offsetWidth; carta.classList.add("festejo"); }
    } else if (no) {
      guardar(leer().filter((s) => s !== no.dataset.soltar));
      pintar();
    } else if (ex) {
      const s = ex.dataset.exp;
      conLogros(() => { const l = leerExp(); if (!l.includes(s)) l.push(s); try { localStorage.setItem(EXP, JSON.stringify(l)); } catch (e) {} }, "Experimento hecho");
    } else if (ev.target.id === "copiar-codigo") {
      const c = codigo();
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => avisar(["Código copiado", c])).catch(() => avisar(["Tu código", c]));
    } else if (ev.target.id === "restaurar-ya") {
      const campo = document.getElementById("restaurar"), msj = document.getElementById("respaldo-msj");
      if (restaurar(campo.value)) { pintar(); campo.value = ""; msj.textContent = "Listo: recuperaste tu progreso. Se sumó a lo que ya tenías en este teléfono."; avisar(["Progreso recuperado"]); }
      else msj.textContent = "Ese código no es válido. Revisá que esté completo: empieza con LT y tiene 14 letras y números.";
    }
  });

  if ("serviceWorker" in navigator && info.raiz != null && location.protocol === "https:") navigator.serviceWorker.register(info.raiz + "/sw.js", { scope: info.raiz + "/" }).catch(() => {});

  // La carta se inclina y el brillo sigue al dedo o al mouse.
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".ficha .carta").forEach((c) => {
    if (quieto) return;
    const mover = (ev) => {
      const r = c.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      c.style.setProperty("--rx", ((0.5 - y) * 14).toFixed(2) + "deg");
      c.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg");
      c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      c.classList.add("viva");
    };
    const soltar = () => {
      c.classList.remove("viva");
      c.style.setProperty("--rx", "0deg");
      c.style.setProperty("--ry", "0deg");
    };
    c.addEventListener("pointermove", mover);
    c.addEventListener("pointerleave", soltar);
    c.addEventListener("pointerup", soltar);
  });

  // Mapa del mundo: los puntos aparecen de a uno al entrar en pantalla; al tocar uno, cuenta qué sale de ahí.
  document.querySelectorAll(".mundo").forEach((fig) => {
    const info = fig.querySelector(".mundo-info");
    const lista = fig.parentElement.querySelector(".paises");
    const elegir = (i, texto) => {
      fig.querySelectorAll("[data-i]").forEach((el) => el.classList.toggle("activo", el.dataset.i === i));
      if (lista) lista.querySelectorAll("li").forEach((li) => li.classList.toggle("activo", li.dataset.i === i));
      if (texto) info.textContent = texto;
    };
    fig.querySelectorAll(".punto").forEach((p) => {
      const ir = () => elegir(p.dataset.i, p.dataset.t);
      p.addEventListener("click", ir);
      p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } });
    });
    if (lista) lista.querySelectorAll("li[data-i]").forEach((li) => li.addEventListener("click", () => {
      const p = fig.querySelector('.punto[data-i="' + li.dataset.i + '"]');
      if (p) { elegir(li.dataset.i, p.dataset.t); fig.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    }));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fig.classList.add("vivo"); io.disconnect(); } }), { threshold: 0.35 });
      io.observe(fig);
    } else fig.classList.add("vivo");
  });

  pintar();
})();
