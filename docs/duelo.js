// Duelo: dos cartas, una pregunta, diez rondas.
(function () {
  const D = window.DUELO || [];
  const $ = (id) => document.getElementById(id);
  const PREG = [
    { t: "¿Cuál raya a la otra?", k: "d", mayor: true, por: (x) => "dureza " + String(x.d).replace(".", ",") },
    { t: "¿Cuál vale más?", k: "v", mayor: true, por: (x) => "valor " + "$".repeat(x.v) },
    { t: "¿Cuál es más difícil de encontrar?", k: "a", mayor: false, por: (x) => "abundancia " + x.a + " de 5" },
  ];
  const RONDAS = 10, CLAVE = "litoteca-duelo";
  let ronda = 0, puntos = 0, actual = null, abierto = false;
  const record = () => { try { return +localStorage.getItem(CLAVE) || 0; } catch (e) { return 0; } };
  const carta = (btn, x) => { btn.innerHTML = ""; btn.append(document.querySelector('[data-carta="' + x.s + '"]').cloneNode(true)); btn.className = "duelo-carta"; btn.disabled = false; };
  const pintarRecord = () => { $("duelo-record").textContent = record() ? "Tu récord: " + record() + " de " + RONDAS : ""; };

  function nueva() {
    if (ronda >= RONDAS) return fin();
    let a, b, p, n = 0;
    do {
      p = PREG[Math.floor(Math.random() * PREG.length)];
      a = D[Math.floor(Math.random() * D.length)];
      b = D[Math.floor(Math.random() * D.length)];
    } while ((a === b || a[p.k] === b[p.k]) && ++n < 200);
    actual = { a, b, p };
    abierto = true;
    ronda++;
    $("duelo-ronda").textContent = "Ronda " + ronda + " de " + RONDAS;
    $("duelo-puntos").textContent = puntos + (puntos === 1 ? " acierto" : " aciertos");
    $("duelo-pregunta").textContent = p.t;
    $("duelo-veredicto").textContent = "";
    $("duelo-sig").hidden = true;
    carta($("duelo-a"), a);
    carta($("duelo-b"), b);
  }
  function elegir(lado) {
    if (!abierto) return;
    abierto = false;
    const { a, b, p } = actual;
    const ganaA = p.mayor ? a[p.k] > b[p.k] : a[p.k] < b[p.k];
    const bien = (lado === "a") === ganaA;
    if (bien) puntos++;
    $("duelo-a").classList.add(ganaA ? "gana" : "pierde");
    $("duelo-b").classList.add(ganaA ? "pierde" : "gana");
    $("duelo-a").disabled = $("duelo-b").disabled = true;
    const g = ganaA ? a : b, q = ganaA ? b : a;
    $("duelo-veredicto").textContent = (bien ? "Bien. " : "No. ") + g.n + " (" + p.por(g) + ") le gana a " + q.n + " (" + p.por(q) + ").";
    $("duelo-puntos").textContent = puntos + (puntos === 1 ? " acierto" : " aciertos");
    const s = $("duelo-sig");
    s.hidden = false;
    s.textContent = ronda >= RONDAS ? "Ver resultado" : "Siguiente ronda";
    s.focus();
  }
  function fin() {
    const antes = record();
    if (puntos > antes) { try { localStorage.setItem(CLAVE, String(puntos)); } catch (e) {} }
    $("duelo-pregunta").textContent = "Acertaste " + puntos + " de " + RONDAS + ".";
    $("duelo-veredicto").textContent = puntos > antes ? "Nuevo récord." + (puntos >= 8 && antes < 8 ? " Ganaste la insignia Ojo de geólogo." : "") : puntos >= 8 ? "Ojo de geólogo." : "Las respuestas están en las cartas: repasalas y volvé.";
    $("duelo-a").innerHTML = $("duelo-b").innerHTML = "";
    $("duelo-a").disabled = $("duelo-b").disabled = true;
    document.querySelector(".duelo-mesa").hidden = true;
    const s = $("duelo-sig");
    s.hidden = false;
    s.textContent = "Jugar de nuevo";
    ronda = RONDAS + 1;
    pintarRecord();
  }
  $("duelo-a").addEventListener("click", () => elegir("a"));
  $("duelo-b").addEventListener("click", () => elegir("b"));
  $("duelo-sig").addEventListener("click", () => {
    if (ronda > RONDAS) { ronda = 0; puntos = 0; document.querySelector(".duelo-mesa").hidden = false; }
    nueva();
  });
  pintarRecord();
  nueva();
})();
