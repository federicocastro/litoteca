// Mi colección: acceso, foto, ayuda de la IA y guardado en Supabase.
(function () {
  const $ = (id) => document.getElementById(id);
  const ver = (el, si) => el.classList.toggle("oculto", !si);
  const cfg = window.LITOTECA || {};

  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) {
    ver($("sin-config"), true);
    return;
  }
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  let usuario = null;
  let fotoBlob = null;
  let ultimaIA = null;

  // ---------- Acceso ----------
  sb.auth.onAuthStateChange((_evento, sesion) => {
    usuario = sesion ? sesion.user : null;
    ver($("acceso"), !usuario);
    ver($("app"), !!usuario);
    if (usuario) cargar();
  });

  const credenciales = () => ({ email: $("email").value.trim(), password: $("clave").value });
  const errorAcceso = (e) => {
    const m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return "El correo o la contraseña no coinciden.";
    if (/already registered/i.test(m)) return "Ese correo ya tiene cuenta. Probá con Entrar.";
    if (/at least/i.test(m)) return "La contraseña tiene que tener al menos 8 caracteres.";
    return "No se pudo completar. Revisá los datos y la conexión, y probá de nuevo.";
  };

  $("form-acceso").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    $("msg-acceso").textContent = "Entrando…";
    const { error } = await sb.auth.signInWithPassword(credenciales());
    $("msg-acceso").textContent = error ? errorAcceso(error) : "";
  });

  $("crear").addEventListener("click", async () => {
    if (!$("form-acceso").reportValidity()) return;
    $("msg-acceso").textContent = "Creando la cuenta…";
    const { data, error } = await sb.auth.signUp(credenciales());
    if (error) $("msg-acceso").textContent = errorAcceso(error);
    else if (!data.session) $("msg-acceso").textContent = "Cuenta creada. Abrí el correo que te enviamos para confirmarla y después entrá.";
    else $("msg-acceso").textContent = "";
  });

  $("salir").addEventListener("click", () => sb.auth.signOut());

  // ---------- Foto ----------
  function achicar(archivo, lado = 1024) {
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, lado / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo leer la foto"))), "image/jpeg", 0.85);
      };
      img.onerror = () => mal(new Error("No se pudo leer la foto"));
      img.src = URL.createObjectURL(archivo);
    });
  }
  const aBase64 = (blob) =>
    new Promise((ok, mal) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result).split(",")[1]);
      r.onerror = mal;
      r.readAsDataURL(blob);
    });

  $("foto").addEventListener("change", async () => {
    const f = $("foto").files[0];
    $("candidatos").replaceChildren();
    ultimaIA = null;
    if (!f) return;
    try {
      fotoBlob = await achicar(f);
      $("previa").src = URL.createObjectURL(fotoBlob);
      ver($("previa"), true);
      ver($("guardar"), true);
      $("identificar").disabled = false;
      $("msg-ia").textContent = "Podés pedir ayuda para reconocerla o escribir el nombre vos.";
    } catch (e) {
      $("msg-ia").textContent = "No se pudo leer esa foto. Probá con otra.";
    }
  });

  // ---------- Ayuda de la IA ----------
  $("identificar").addEventListener("click", async () => {
    if (!fotoBlob) return;
    $("identificar").disabled = true;
    $("msg-ia").textContent = "Mirando la foto…";
    $("candidatos").replaceChildren();
    try {
      const imagen = await aBase64(fotoBlob);
      const { data, error } = await sb.functions.invoke("identificar", { body: { imagen, mime: "image/jpeg" } });
      if (error) {
        const estado = error.context && error.context.status;
        $("msg-ia").textContent =
          estado === 429
            ? "Llegaste al tope de consultas de hoy. Mañana podés seguir; mientras tanto, escribí el nombre vos."
            : "La ayuda no está disponible en este momento. Podés escribir el nombre vos y guardarla igual.";
        return;
      }
      ultimaIA = data;
      mostrarCandidatos(data);
    } catch (e) {
      $("msg-ia").textContent = "No se pudo consultar. Revisá la conexión y probá de nuevo.";
    } finally {
      $("identificar").disabled = false;
    }
  });

  function mostrarCandidatos(d) {
    const ul = $("candidatos");
    if (!d || d.es_piedra === false || !Array.isArray(d.candidatos) || !d.candidatos.length) {
      $("msg-ia").textContent = (d && d.aviso) || "No pude reconocer una piedra en la foto. Probá con más luz y fondo liso.";
      return;
    }
    $("msg-ia").textContent = d.aviso || "Una foto no alcanza para estar seguro. Estas son las opciones más probables:";
    d.candidatos.slice(0, 3).forEach((c) => {
      const li = document.createElement("li");
      const t = document.createElement("strong");
      t.textContent = c.nombre + " (confianza " + (c.confianza || "baja") + ")";
      const p = document.createElement("div");
      p.textContent = c.por_que || "";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sec";
      b.textContent = "Usar este nombre";
      b.addEventListener("click", () => {
        $("nombre").value = c.nombre;
        $("nombre").focus();
      });
      li.append(t, p, b);
      ul.append(li);
    });
    if (Array.isArray(d.pruebas) && d.pruebas.length) {
      const li = document.createElement("li");
      const t = document.createElement("strong");
      t.textContent = "Pruebas para confirmarlo";
      const l = document.createElement("ul");
      d.pruebas.slice(0, 4).forEach((x) => {
        const i = document.createElement("li");
        i.textContent = x;
        l.append(i);
      });
      li.append(t, l);
      ul.append(li);
    }
  }

  // ---------- Guardar ----------
  $("btn-guardar").addEventListener("click", async () => {
    const nombre = $("nombre").value.trim();
    if (!nombre) {
      $("msg-ia").textContent = "Ponele un nombre antes de guardarla.";
      $("nombre").focus();
      return;
    }
    $("btn-guardar").disabled = true;
    $("msg-ia").textContent = "Guardando…";
    try {
      let foto_path = null;
      if (fotoBlob) {
        foto_path = usuario.id + "/" + crypto.randomUUID() + ".jpg";
        const { error: e1 } = await sb.storage.from("fotos").upload(foto_path, fotoBlob, { contentType: "image/jpeg" });
        if (e1) throw e1;
      }
      const { error: e2 } = await sb.from("ejemplares").insert({
        nombre,
        lugar: $("lugar").value.trim() || null,
        notas: $("notas").value.trim() || null,
        foto_path,
        ia: ultimaIA,
      });
      if (e2) throw e2;
      ["nombre", "lugar", "notas", "foto"].forEach((id) => ($(id).value = ""));
      fotoBlob = null;
      ultimaIA = null;
      ver($("previa"), false);
      ver($("guardar"), false);
      $("candidatos").replaceChildren();
      $("identificar").disabled = true;
      $("msg-ia").textContent = "Guardada en tu colección.";
      cargar();
    } catch (e) {
      $("msg-ia").textContent = "No se pudo guardar. Revisá la conexión y probá de nuevo.";
    } finally {
      $("btn-guardar").disabled = false;
    }
  });

  // ---------- Lista ----------
  async function cargar() {
    const { data, error } = await sb.from("ejemplares").select("id,nombre,lugar,notas,foto_path,creado").order("creado", { ascending: false });
    const cont = $("mios");
    cont.replaceChildren();
    if (error) {
      ver($("vacio"), true);
      $("vacio").textContent = "No se pudo cargar tu colección. Revisá la conexión y recargá la página.";
      return;
    }
    ver($("vacio"), !data.length);
    const rutas = data.map((x) => x.foto_path).filter(Boolean);
    const urls = {};
    if (rutas.length) {
      const { data: firmadas } = await sb.storage.from("fotos").createSignedUrls(rutas, 3600);
      (firmadas || []).forEach((f) => (urls[f.path] = f.signedUrl));
    }
    data.forEach((x) => {
      const art = document.createElement("article");
      art.className = "mio";
      const img = document.createElement("img");
      img.alt = "Foto de " + x.nombre;
      img.loading = "lazy";
      if (x.foto_path && urls[x.foto_path]) img.src = urls[x.foto_path];
      const d = document.createElement("div");
      const n = document.createElement("strong");
      n.textContent = x.nombre;
      const s = document.createElement("small");
      s.textContent = [x.lugar, new Date(x.creado).toLocaleDateString("es-AR")].filter(Boolean).join(", ");
      const q = document.createElement("button");
      q.type = "button";
      q.className = "sec";
      q.style.cssText = "margin-top:8px;padding:4px 12px;font-size:.85rem";
      q.textContent = "Quitar";
      q.addEventListener("click", async () => {
        if (q.dataset.listo !== "1") {
          q.dataset.listo = "1";
          q.textContent = "Tocá de nuevo para quitarla";
          return;
        }
        q.disabled = true;
        if (x.foto_path) await sb.storage.from("fotos").remove([x.foto_path]);
        await sb.from("ejemplares").delete().eq("id", x.id);
        cargar();
      });
      d.append(n, s, document.createElement("br"), q);
      art.append(img, d);
      cont.append(art);
    });
  }
})();
