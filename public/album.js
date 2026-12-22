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

  function pintar() {
    const mias = leer();
    document.querySelectorAll("[data-slug]").forEach((el) => {
      if (mias.includes(el.dataset.slug)) el.classList.remove("falta");
      else if (!info.base.includes(el.dataset.slug)) el.classList.add("falta");
    });
    document.querySelectorAll("[data-mision]").forEach((el) => el.classList.toggle("lograda", mias.includes(el.dataset.mision)));
    const n = info.base.length + mias.filter((s) => !info.base.includes(s)).length;
    const num = document.getElementById("progreso-n"), barra = document.getElementById("progreso-fill");
    if (num) num.textContent = n;
    if (barra) barra.style.width = Math.round((n / info.total) * 100) + "%";
    const rn = document.getElementById("rango-nombre"), rs = document.getElementById("rango-sig");
    if (rn && info.rangos) {
      let i = 0;
      info.rangos.forEach((r, k) => { if (n >= r[0]) i = k; });
      const sig = info.rangos[i + 1];
      rn.textContent = info.rangos[i][1];
      rs.textContent = sig ? "Te faltan " + (sig[0] - n) + (sig[0] - n === 1 ? " pieza" : " piezas") + " para ser " + sig[1] + "." : "Completaste la caja entera.";
    }
    document.querySelectorAll("[data-cuenta]").forEach((el) => {
      const sec = document.querySelector('[data-fila="' + el.dataset.cuenta + '"]');
      if (sec) el.textContent = sec.querySelectorAll(".mini:not(.falta)").length + " de " + sec.querySelectorAll(".mini").length;
    });
  }

  document.addEventListener("click", (ev) => {
    const si = ev.target.closest("[data-conseguir]"), no = ev.target.closest("[data-soltar]");
    if (si) {
      const lista = leer();
      if (!lista.includes(si.dataset.conseguir)) lista.push(si.dataset.conseguir);
      guardar(lista);
      pintar();
      const carta = document.querySelector(".carta");
      if (carta) {
        carta.classList.remove("festejo");
        void carta.offsetWidth;
        carta.classList.add("festejo");
      }
    } else if (no) {
      guardar(leer().filter((s) => s !== no.dataset.soltar));
      pintar();
    }
  });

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
