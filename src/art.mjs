// Ilustraciones originales en SVG, una por pieza. viewBox 0 0 300 200.
// Cada función recibe un prefijo para que los ids de degradados no choquen
// cuando hay varias cartas en la misma página.

const wrap = (inner, label) => `<!--L:${label}-->` + inner;

const cube = (x, y, s) => {
  const h = s * 0.5, w = s * 0.87;
  const top = `${x},${y - s} ${x + w},${y - s + h} ${x},${y} ${x - w},${y - s + h}`;
  const left = `${x - w},${y - s + h} ${x},${y} ${x},${y + s} ${x - w},${y + h}`;
  const right = `${x + w},${y - s + h} ${x},${y} ${x},${y + s} ${x + w},${y + h}`;
  let stri = "";
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    stri += `<line x1="${x - w + w * t}" y1="${y - s + h + h * t}" x2="${x - w + w * t}" y2="${y + h + h * t}" stroke="#6d5512" stroke-width=".8" opacity=".45"/>`;
    stri += `<line x1="${x + w * t}" y1="${y + s * t - h * t + h * t}" x2="${x + w}" y2="${y - s + h + s * t}" stroke="#4d3b08" stroke-width=".8" opacity="0"/>`;
    stri += `<line x1="${x - w * (1 - t)}" y1="${y - s + h * (1 - t) + h * 0}" x2="${x + w * t}" y2="${y - s + h + h * (1 - t)}" stroke="#fff" stroke-width=".8" opacity=".35"/>`;
  }
  return `<polygon points="${top}" fill="#f1dc8a"/><polygon points="${left}" fill="#c9a53a"/><polygon points="${right}" fill="#9a7a1f"/>${stri}`;
};

const blob = (cx, cy, rx, ry, k = 0) => {
  // contorno irregular de canto rodado
  const p = [];
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 1 + 0.07 * Math.sin(i * 2.3 + k) + 0.05 * Math.cos(i * 3.7 + k * 2);
    p.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    d += i === 0 ? `M${mx.toFixed(1)},${my.toFixed(1)}` : "";
    const c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += ` Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${((c[0] + e[0]) / 2).toFixed(1)},${((c[1] + e[1]) / 2).toFixed(1)}`;
  }
  return d + "Z";
};

const art = {
  "pirita-cubica": () =>
    wrap(cube(118, 112, 44) + cube(196, 126, 34) + cube(158, 74, 26), "Tres cubos dorados de pirita"),

  "geoda-de-agata": (id) => {
    const rings = [
      [92, 70, "#6b5a4c"], [84, 63, "#e9edf0"], [75, 56, "#7fa6bd"], [66, 49, "#c9d9e2"],
      [57, 42, "#5f8aa3"], [47, 34, "#eef2f4"], [37, 26, "#9bbccd"],
    ];
    let s = "";
    rings.forEach(([rx, ry, c], i) => (s += `<path d="${blob(150, 100, rx, ry, i * 0.6)}" fill="${c}"/>`));
    s += `<path d="${blob(150, 100, 26, 17, 3)}" fill="#22313a"/>`;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, x = 150 + Math.cos(a) * 24, y = 100 + Math.sin(a) * 15;
      const ix = 150 + Math.cos(a) * 12, iy = 100 + Math.sin(a) * 7;
      s += `<polygon points="${x - 5},${y} ${x + 5},${y} ${ix},${iy}" fill="#fff" opacity=".8" transform="rotate(${(a * 180) / Math.PI + 90} ${x} ${y})"/>`;
    }
    return wrap(s, "Geoda de ágata cortada, con bandas celestes y hueco con cristales");
  },

  "fluorita-octaedrica": (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a3ea"/><stop offset=".55" stop-color="#7c5fc7"/><stop offset="1" stop-color="#4fae9a"/></linearGradient></defs>` +
        `<polygon points="150,22 232,100 150,178 68,100" fill="url(#${id}g)"/>` +
        `<polygon points="150,22 180,108 68,100" fill="#fff" opacity=".28"/>` +
        `<polygon points="150,22 232,100 180,108" fill="#fff" opacity=".1"/>` +
        `<polygon points="150,178 180,108 232,100" fill="#000" opacity=".18"/>` +
        `<polygon points="150,178 68,100 180,108" fill="#000" opacity=".06"/>` +
        `<polyline points="68,100 180,108 232,100" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>` +
        `<line x1="150" y1="22" x2="180" y2="108" stroke="#fff" stroke-width="1" opacity=".6"/><line x1="150" y1="178" x2="180" y2="108" stroke="#fff" stroke-width="1" opacity=".3"/>`,
      "Octaedro violeta y verde de fluorita"
    ),

  "rosa-del-desierto": () => {
    let s = "";
    const petals = [
      [150, 112, 70, 20, -18, "#c9965f"], [150, 108, 66, 19, 38, "#d9aa74"], [150, 104, 60, 18, 86, "#b9834d"],
      [150, 104, 56, 17, 128, "#e3bb8a"], [150, 100, 44, 14, 12, "#efd0a6"], [150, 98, 38, 12, 66, "#cf9f68"],
      [150, 96, 26, 9, 108, "#f3dcb9"],
    ];
    petals.forEach(([cx, cy, rx, ry, r, c]) => {
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" stroke="#8c5f30" stroke-width="1" transform="rotate(${r} ${cx} ${cy})"/>`;
    });
    for (let i = 0; i < 40; i++) {
      const x = 95 + ((i * 37) % 110), y = 60 + ((i * 53) % 85);
      s += `<circle cx="${x}" cy="${y}" r=".9" fill="#7a5126" opacity=".45"/>`;
    }
    return wrap(s, "Rosa del desierto: pétalos de yeso color arena");
  },

  "diamante-herkimer": (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfe9f1"/><stop offset="1" stop-color="#8fc3d3"/></linearGradient></defs>` +
        `<g transform="rotate(-24 150 100)">` +
        `<polygon points="150,14 196,58 196,142 150,186 104,142 104,58" fill="url(#${id}g)" stroke="#5c97a8" stroke-width="1.2"/>` +
        `<polygon points="150,14 172,62 128,62" fill="#fff" opacity=".7"/>` +
        `<polygon points="150,186 172,138 128,138" fill="#5c97a8" opacity=".25"/>` +
        `<path d="M128,62V138M172,62V138M104,58 128,62M196,58 172,62M104,142 128,138M196,142 172,138" stroke="#5c97a8" stroke-width="1" fill="none" opacity=".7"/>` +
        `<rect x="132" y="70" width="8" height="56" fill="#fff" opacity=".65"/></g>` +
        `<path d="M238,40l4,10 10,4-10,4-4,10-4-10-10-4 10-4z" fill="#fff"/><path d="M66,138l3,7 7,3-7,3-3,7-3-7-7-3 7-3z" fill="#fff" opacity=".8"/>`,
      "Cristal transparente de cuarzo con dos puntas"
    ),

  "ojo-de-tigre": (id) => {
    const d = blob(150, 100, 92, 62, 1.4);
    let bands = "";
    const cols = ["#4a2a08", "#8a5514", "#d59a2c", "#f3cf6b", "#c8891f", "#6d3f0c", "#b97a1c", "#3d2206"];
    cols.forEach((c, i) => {
      const y = 30 + i * 19;
      bands += `<path d="M40,${y} C100,${y - 14} 200,${y + 16} 262,${y - 4} V${y + 22} C200,${y + 36} 100,${y + 8} 40,${y + 22}Z" fill="${c}"/>`;
    });
    return wrap(
      `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff6cf" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
        `<g clip-path="url(#${id}c)">${bands}<rect x="112" y="20" width="34" height="170" fill="url(#${id}s)" transform="rotate(14 150 100)"/></g>` +
        `<path d="${d}" fill="none" stroke="#2b1703" stroke-width="1.5"/>`,
      "Canto rodado de ojo de tigre con bandas doradas"
    );
  },

  labradorita: (id) => {
    const d = blob(150, 100, 90, 60, 4.2);
    return wrap(
      `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath>` +
        `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b4fd8"/><stop offset=".4" stop-color="#22b8c9"/><stop offset=".7" stop-color="#7fd35c"/><stop offset="1" stop-color="#f0c33c"/></linearGradient></defs>` +
        `<path d="${d}" fill="#4a5a63"/>` +
        `<g clip-path="url(#${id}c)"><path d="M70,150 C90,60 170,30 250,60 C220,120 150,170 70,150Z" fill="url(#${id}g)" opacity=".92"/>` +
        `<path d="M60,80 L250,140M80,50 L260,110M50,120 L220,170" stroke="#2c3940" stroke-width="1.2" opacity=".5"/>` +
        `<path d="M96,62 C120,48 150,44 176,48" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/></g>` +
        `<path d="${d}" fill="none" stroke="#1f2b31" stroke-width="1.5"/>`,
      "Labradorita gris con destello azul, verde y dorado"
    );
  },

  "obsidiana-nevada": (id) => {
    const body = "62,128 84,58 150,30 222,52 246,112 208,160 118,166";
    let flakes = "";
    const pts = [[112, 84, 13], [168, 64, 10], [198, 112, 14], [140, 128, 11], [96, 124, 7], [178, 146, 7], [222, 84, 6], [136, 56, 6]];
    pts.forEach(([x, y, r], i) => {
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + i, rr = r * (0.45 + ((k * 31 + i * 7) % 10) / 22);
        flakes += `<circle cx="${(x + Math.cos(a) * r * 0.55).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.5).toFixed(1)}" r="${rr.toFixed(1)}" fill="#d9dde0" opacity=".9"/>`;
      }
    });
    return wrap(
      `<defs><clipPath id="${id}c"><polygon points="${body}"/></clipPath></defs>` +
        `<polygon points="${body}" fill="#15181b"/>` +
        `<g clip-path="url(#${id}c)">${flakes}` +
        `<polygon points="84,58 150,30 222,52 150,70" fill="#fff" opacity=".12"/>` +
        `<path d="M62,128 Q110,112 118,166M246,112 Q214,118 208,160" stroke="#fff" stroke-width="1.2" opacity=".3" fill="none"/></g>` +
        `<polygon points="${body}" fill="none" stroke="#000" stroke-width="1.5"/>`,
      "Trozo negro de obsidiana con copos grises"
    );
  },

  "agata-turritella": (id) => {
    const d = blob(150, 100, 92, 60, 2.6);
    const snail = (x, y, s, r) =>
      `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><polygon points="0,-22 9,14 -9,14" fill="#f1e7d6"/><path d="M-3,-10H3M-5,-2H5M-7,6H7" stroke="#4b3220" stroke-width="1.6"/></g>`;
    const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f1e7d6" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#f1e7d6"/>`;
    return wrap(
      `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#3a261a"/>` +
        `<g clip-path="url(#${id}c)">${snail(104, 92, 1.2, 28)}${snail(176, 74, 1, -52)}${snail(196, 128, 1.3, 100)}${snail(132, 138, 0.9, -15)}${ring(150, 100, 9)}${ring(88, 124, 6)}${ring(222, 92, 7)}${ring(140, 58, 5)}</g>` +
        `<path d="${d}" fill="none" stroke="#1d120b" stroke-width="1.5"/>`,
      "Ágata marrón con caracoles fósiles blancos"
    );
  },

  lapislazuli: (id) => {
    const body = "58,62 236,46 250,132 74,156";
    let gold = "";
    for (let i = 0; i < 26; i++) {
      const x = 70 + ((i * 47) % 170), y = 56 + ((i * 29) % 90);
      gold += `<rect x="${x}" y="${y}" width="${2 + (i % 3)}" height="${2 + ((i + 1) % 3)}" fill="#e8c24a" transform="rotate(${i * 23} ${x} ${y})"/>`;
    }
    return wrap(
      `<defs><clipPath id="${id}c"><polygon points="${body}"/></clipPath></defs>` +
        `<polygon points="74,156 250,132 252,146 78,170" fill="#142a66"/><polygon points="${body}" fill="#2448ad"/>` +
        `<g clip-path="url(#${id}c)"><path d="M50,110 C100,96 130,128 180,104 S240,84 260,96" stroke="#e9eefb" stroke-width="6" fill="none" opacity=".85"/>` +
        `<path d="M120,40 C128,70 110,90 124,120" stroke="#e9eefb" stroke-width="3" fill="none" opacity=".7"/>${gold}` +
        `<polygon points="58,62 236,46 238,60 60,78" fill="#fff" opacity=".14"/></g>` +
        `<polygon points="${body}" fill="none" stroke="#0c1c47" stroke-width="1.5"/>`,
      "Placa azul de lapislázuli con vetas blancas y puntos dorados"
    );
  },

  "mica-amarilla": () => {
    let s = "";
    for (let i = 0; i < 7; i++) {
      const y = 140 - i * 13, dx = ((i * 17) % 11) - 5;
      const c = ["#b9a437", "#d6c455", "#e9db7e", "#cdb945", "#f2e89e", "#dccb60", "#f7f0b8"][i];
      s += `<polygon points="${78 + dx},${y} ${116 + dx},${y - 22} ${190 + dx},${y - 22} ${226 + dx},${y} ${188 + dx},${y + 20} ${114 + dx},${y + 20}" fill="${c}" stroke="#7d6c14" stroke-width="1" opacity=".93"/>`;
    }
    s += `<polygon points="150,40 214,30 240,52 196,70 132,66" fill="#fbf6cf" stroke="#7d6c14" stroke-width="1" opacity=".75"/>`;
    s += `<path d="M124,52 L186,44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    return wrap(s, "Pila de láminas amarillas de mica");
  },

  "selenita-tv": (id) => {
    let fib = "";
    for (let i = 0; i < 22; i++) {
      const x = 84 + i * 6.2;
      fib += `<line x1="${x}" y1="74" x2="${x}" y2="160" stroke="#8fa1aa" stroke-width="${i % 3 === 0 ? 1.2 : 0.6}" opacity=".7"/>`;
    }
    return wrap(
      `<polygon points="80,74 220,74 220,160 80,160" fill="#eef3f5"/>${fib}` +
        `<polygon points="80,74 110,44 250,44 220,74" fill="#ffffff" stroke="#8fa1aa" stroke-width="1"/>` +
        `<polygon points="220,74 250,44 250,130 220,160" fill="#cfd9de" stroke="#8fa1aa" stroke-width="1"/>` +
        `<rect x="80" y="74" width="140" height="86" fill="none" stroke="#8fa1aa" stroke-width="1"/>` +
        `<text x="165" y="66" font-family="Georgia,serif" font-size="19" font-weight="700" text-anchor="middle" fill="#1c2a30" transform="skewX(-45) translate(64 0)">ABC</text>` +
        `<rect x="92" y="80" width="10" height="74" fill="#fff" opacity=".7"/>`,
      "Bloque fibroso blanco con letras que aparecen en su cara superior"
    );
  },
};


// ---------- Piezas por conseguir ----------
const hexPrism = (cx, top, bot, w, c1, c2, c3, stroke) =>
  `<polygon points="${cx - w},${top + 14} ${cx - w / 2},${top} ${cx + w / 2},${top} ${cx + w},${top + 14} ${cx + w / 2},${top + 28} ${cx - w / 2},${top + 28}" fill="${c1}" stroke="${stroke}" stroke-width="1.2"/>` +
  `<polygon points="${cx - w},${top + 14} ${cx - w / 2},${top + 28} ${cx - w / 2},${bot + 14} ${cx - w},${bot}" fill="${c3}" stroke="${stroke}" stroke-width="1.2"/>` +
  `<polygon points="${cx - w / 2},${top + 28} ${cx + w / 2},${top + 28} ${cx + w / 2},${bot + 14} ${cx - w / 2},${bot + 14}" fill="${c2}" stroke="${stroke}" stroke-width="1.2"/>` +
  `<polygon points="${cx + w / 2},${top + 28} ${cx + w},${top + 14} ${cx + w},${bot} ${cx + w / 2},${bot + 14}" fill="${c3}" stroke="${stroke}" stroke-width="1.2" opacity=".8"/>` +
  `<rect x="${cx - w / 2 + 5}" y="${top + 34}" width="7" height="${bot - top - 30}" fill="#fff" opacity=".35"/>`;

Object.assign(art, {
  "cobre-nativo": (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c08f"/><stop offset=".5" stop-color="#c8703a"/><stop offset="1" stop-color="#7d3a14"/></linearGradient></defs>` +
        `<path d="M70,150 C60,120 92,112 100,92 C104,70 86,58 104,44 C124,30 140,52 150,66 C162,48 186,36 200,54 C214,72 196,86 206,100 C224,96 244,112 236,134 C230,152 206,146 196,160 C176,172 150,158 132,164 C108,172 82,170 70,150Z" fill="url(#${id}g)" stroke="#4d2208" stroke-width="1.5"/>` +
        `<path d="M104,92 C120,96 128,84 150,66M150,66 C160,90 180,96 206,100M132,164 C140,140 170,134 196,160" stroke="#4d2208" stroke-width="1.2" fill="none" opacity=".6"/>` +
        `<path d="M112,58 C122,50 132,54 138,64M168,56 C178,48 190,52 194,62" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/>` +
        `<circle cx="222" cy="126" r="9" fill="#5fae8f" opacity=".85"/><circle cx="88" cy="140" r="6" fill="#5fae8f" opacity=".8"/>`,
      "Pepita ramificada de cobre nativo con manchas verdes"
    ),

  hematita: (id) => {
    const d = blob(150, 92, 84, 54, 0.8);
    return wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ecef"/><stop offset=".35" stop-color="#8d9299"/><stop offset="1" stop-color="#2d3035"/></linearGradient></defs>` +
        `<path d="M58,168 C100,160 150,172 242,162" stroke="#b3261e" stroke-width="7" stroke-linecap="round" fill="none"/>` +
        `<path d="${d}" fill="url(#${id}g)" stroke="#16181b" stroke-width="1.5"/>` +
        `<path d="M92,66 C116,46 156,42 186,52" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>` +
        `<ellipse cx="196" cy="118" rx="18" ry="7" fill="#fff" opacity=".18"/>`,
      "Canto rodado gris metálico de hematita con su raya roja"
    );
  },

  magnetita: (id) => {
    let clips = "";
    [[74, 92, -30], [226, 86, 28], [96, 150, 18], [210, 148, -22], [150, 30, 90]].forEach(([x, y, r]) => {
      clips += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-13" y="-5" width="26" height="10" rx="5" fill="none" stroke="#cfd6de" stroke-width="2"/><rect x="-8" y="-2.5" width="18" height="5" rx="2.5" fill="none" stroke="#cfd6de" stroke-width="1.4"/></g>`;
    });
    return wrap(
      `<polygon points="150,34 214,100 150,166 86,100" fill="#23262b" stroke="#05070a" stroke-width="1.5"/>` +
        `<polygon points="150,34 172,106 86,100" fill="#5b616b"/><polygon points="150,34 214,100 172,106" fill="#3a3f47"/>` +
        `<polygon points="150,166 172,106 214,100" fill="#15171a"/>` +
        `<line x1="150" y1="34" x2="172" y2="106" stroke="#aab2bd" stroke-width="1"/><polyline points="86,100 172,106 214,100" fill="none" stroke="#aab2bd" stroke-width="1"/>` +
        clips,
      "Octaedro negro de magnetita con clips pegados"
    );
  },

  corindon: () =>
    wrap(hexPrism(150, 36, 142, 62, "#f08aa2", "#c8324f", "#8c1a33", "#4a0a1a") +
      `<path d="M96,70 L204,70M96,98 L204,98M96,124 L204,124" stroke="#4a0a1a" stroke-width="1" opacity=".35"/>`,
      "Cristal de corindón rojo en forma de barril de seis lados"),

  "meteorito-de-hierro": (id) => {
    const body = "66,112 84,62 138,40 204,48 240,92 226,142 164,164 98,152";
    let hatch = "";
    for (let i = 0; i < 9; i++) hatch += `<line x1="${150 + i * 12}" y1="60" x2="${120 + i * 12}" y2="170" stroke="#eef2fb" stroke-width="1" opacity=".55"/><line x1="${130 + i * 12}" y1="60" x2="${178 + i * 12}" y2="170" stroke="#eef2fb" stroke-width="1" opacity=".45"/>`;
    return wrap(
      `<defs><clipPath id="${id}c"><polygon points="164,164 226,142 240,92 204,48 176,96"/></clipPath></defs>` +
        `<path d="M20,28 L92,70M34,14 L104,56M10,50 L78,88" stroke="#ffd27a" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
        `<polygon points="${body}" fill="#3a3028" stroke="#0e0a07" stroke-width="1.5"/>` +
        `<polygon points="164,164 226,142 240,92 204,48 176,96" fill="#9aa3b0"/><g clip-path="url(#${id}c)">${hatch}</g>` +
        `<ellipse cx="108" cy="92" rx="15" ry="10" fill="#1c1611" opacity=".7"/><ellipse cx="128" cy="130" rx="13" ry="8" fill="#1c1611" opacity=".7"/><ellipse cx="142" cy="68" rx="10" ry="6" fill="#1c1611" opacity=".6"/>` +
        `<path d="M86,70 C100,56 120,48 138,46" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".3"/>`,
      "Meteorito de hierro con hoyuelos y una cara cortada con bandas cruzadas"
    );
  },

  calcita: (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9c2"/><stop offset="1" stop-color="#e79a35"/></linearGradient></defs>` +
        `<polygon points="70,82 176,60 236,98 130,122" fill="#fff3da" stroke="#8a4f0c" stroke-width="1.3"/>` +
        `<polygon points="70,82 130,122 118,170 58,130" fill="url(#${id}g)" stroke="#8a4f0c" stroke-width="1.3"/>` +
        `<polygon points="130,122 236,98 224,146 118,170" fill="#f2b65c" stroke="#8a4f0c" stroke-width="1.3" opacity=".92"/>` +
        `<text x="150" y="98" font-family="Georgia,serif" font-size="20" font-weight="700" text-anchor="middle" fill="#5a3206" opacity=".8" transform="rotate(-8 150 98)">ABC</text>` +
        `<text x="157" y="103" font-family="Georgia,serif" font-size="20" font-weight="700" text-anchor="middle" fill="#5a3206" opacity=".4" transform="rotate(-8 157 103)">ABC</text>` +
        `<path d="M84,84 L170,66" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
      "Romboedro de calcita color miel que duplica las letras"
    ),

  malaquita: (id) => {
    const d = blob(150, 100, 90, 60, 5.1);
    const cols = ["#0d4a35", "#1f7a58", "#7fd4b0", "#2f9b72", "#0d4a35", "#57bf96", "#16624a", "#a8e6cc"];
    let rings = "";
    cols.forEach((c, i) => (rings += `<ellipse cx="${118 + i * 2}" cy="${96 + i}" rx="${96 - i * 12}" ry="${70 - i * 9}" fill="${c}"/>`));
    let r2 = "";
    ["#1f7a58", "#7fd4b0", "#0d4a35", "#57bf96"].forEach((c, i) => (r2 += `<circle cx="214" cy="118" r="${34 - i * 8}" fill="${c}"/>`));
    return wrap(
      `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="300" height="200" fill="#16624a"/>${rings}${r2}</g>` +
        `<path d="${d}" fill="none" stroke="#052b1d" stroke-width="1.5"/><path d="M92,62 C118,46 152,42 180,50" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>`,
      "Malaquita pulida con anillos verdes concéntricos"
    );
  },

  apatito: () =>
    wrap(hexPrism(150, 30, 150, 50, "#9fe6f0", "#2aa9bd", "#11707f", "#06303a") +
      `<polygon points="100,150 125,164 175,164 200,150 175,176 125,176" fill="#0c5562" stroke="#06303a" stroke-width="1.2"/>`,
      "Cristal de apatito azul de seis lados"),

  rodocrosita: (id) => {
    const d = blob(150, 100, 88, 62, 2.2);
    const cols = ["#b5375a", "#f3a9bb", "#fdecef", "#e06d8c", "#fbd3dc", "#c9486a", "#fdecef", "#e88aa0"];
    let rings = "";
    cols.forEach((c, i) => (rings += `<path d="${blob(150, 100, 92 - i * 11, 66 - i * 8, 2.2 + i * 0.9)}" fill="${c}"/>`));
    return wrap(
      `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id}c)">${rings}</g>` +
        `<path d="${d}" fill="none" stroke="#5a1027" stroke-width="1.5"/><path d="M90,60 C118,44 156,40 186,50" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>`,
      "Rodaja de rodocrosita con anillos rosas y blancos"
    );
  },

  celestina: () => {
    const blade = (x, top, w, c1, c2) =>
      `<polygon points="${x},166 ${x},${top + 16} ${x + w / 2},${top} ${x + w},${top + 16} ${x + w},166" fill="${c1}" stroke="#2a5d86" stroke-width="1.2"/><polygon points="${x + w / 2},${top} ${x + w},${top + 16} ${x + w},166 ${x + w / 2},166" fill="${c2}" opacity=".7"/><rect x="${x + 4}" y="${top + 22}" width="4" height="${150 - top - 22}" fill="#fff" opacity=".6"/>`;
    return wrap(
      `<path d="M58,166 C80,150 220,150 244,166 C230,180 76,180 58,166Z" fill="#8a8f96" stroke="#3d4248" stroke-width="1.2"/>` +
        blade(78, 86, 30, "#cfe6f7", "#8fbfe3") + blade(186, 74, 34, "#cfe6f7", "#8fbfe3") + blade(112, 44, 36, "#e3f1fb", "#9fcbea") + blade(152, 62, 32, "#d7ebf9", "#86b9df") + blade(214, 104, 24, "#cfe6f7", "#8fbfe3"),
      "Grupo de cristales celestes de celestina"
    );
  },

  amatista: () => {
    const punta = (x, top, w, c1, c2) =>
      `<polygon points="${x},164 ${x},${top + 26} ${x + w / 2},${top} ${x + w},${top + 26} ${x + w},164" fill="${c1}" stroke="#2e1257" stroke-width="1.2"/><polygon points="${x + w / 2},${top} ${x + w},${top + 26} ${x + w},164 ${x + w / 2},164" fill="${c2}"/><polygon points="${x},${top + 26} ${x + w / 2},${top} ${x + w / 2},${top + 34}" fill="#fff" opacity=".3"/>`;
    return wrap(
      `<path d="M52,164 C80,146 224,146 250,164 C234,182 70,182 52,164Z" fill="#b9a9c9" stroke="#4d3a63" stroke-width="1.2"/>` +
        punta(70, 92, 34, "#a983dc", "#6d3fb0") + punta(196, 80, 38, "#a983dc", "#6d3fb0") + punta(104, 38, 44, "#b792e8", "#7a48c2") + punta(150, 58, 42, "#9c74d2", "#5c2f9c") + punta(228, 112, 26, "#a983dc", "#6d3fb0"),
      "Drusa de puntas violetas de amatista"
    );
  },

  talco: (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4faf6"/><stop offset="1" stop-color="#9db8a6"/></linearGradient></defs>` +
        `<path d="M64,128 C58,96 86,62 132,52 C178,42 232,60 240,98 C246,132 214,160 166,164 C118,168 70,158 64,128Z" fill="url(#${id}g)" stroke="#34513f" stroke-width="1.5"/>` +
        `<path d="M96,84 C128,70 170,66 206,78" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>` +
        `<path d="M118,112 L196,126M124,124 L188,136" stroke="#34513f" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M196,126 L214,120 L226,110" stroke="#e7b9a7" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M196,126 L204,123" stroke="#f6ded3" stroke-width="9" stroke-linecap="round"/>`,
      "Trozo verde pálido de talco rayado con una uña"
    ),

  topacio: (id) =>
    wrap(
      `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe3c4"/><stop offset=".5" stop-color="#f6a765"/><stop offset="1" stop-color="#c7652a"/></linearGradient></defs>` +
        `<g transform="rotate(14 150 100)"><polygon points="112,60 150,26 188,60 188,166 112,166" fill="url(#${id}g)" stroke="#5a2407" stroke-width="1.4"/>` +
        `<polygon points="112,60 150,26 150,72" fill="#fff" opacity=".45"/><polygon points="150,26 188,60 150,72" fill="#c7652a" opacity=".55"/>` +
        `<path d="M150,72 V166M131,66 V166M169,66 V166" stroke="#5a2407" stroke-width="1" opacity=".45"/><rect x="118" y="78" width="8" height="78" fill="#fff" opacity=".5"/></g>`,
      "Cristal alargado de topacio color miel con punta en cuña"
    ),
});

const estrella = (x, y, r, o = 0.9) =>
  `<path d="M${x},${y - r} L${x + r * 0.22},${y - r * 0.22} L${x + r},${y} L${x + r * 0.22},${y + r * 0.22} L${x},${y + r} L${x - r * 0.22},${y + r * 0.22} L${x - r},${y} L${x - r * 0.22},${y - r * 0.22}Z" fill="#fff" opacity="${o}"/>`;

// Arma la ilustración final: escenario oscuro con resplandor del color de la pieza, rayos y destellos.
export function artFor(slug, idPrefix = "a", color = "#888") {
  const id = idPrefix + slug.replace(/[^a-z]/g, "");
  const f = art[slug];
  const bruto = f ? f(id) : wrap("", slug);
  const m = bruto.match(/^<!--L:(.*?)-->/);
  const label = m ? m[1] : slug;
  const inner = bruto.replace(/^<!--L:.*?-->/, "");
  let rayos = "";
  for (let i = 0; i < 14; i++) {
    const a1 = ((i * 360) / 14 - 4) * (Math.PI / 180), a2 = ((i * 360) / 14 + 4) * (Math.PI / 180);
    rayos += `<polygon points="150,104 ${(150 + Math.cos(a1) * 260).toFixed(0)},${(104 + Math.sin(a1) * 260).toFixed(0)} ${(150 + Math.cos(a2) * 260).toFixed(0)},${(104 + Math.sin(a2) * 260).toFixed(0)}" fill="#fff" opacity=".07"/>`;
  }
  return (
    `<svg viewBox="0 0 300 200" overflow="visible" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">` +
    `<g class="rayos">${rayos}</g>` +
    `<ellipse cx="150" cy="180" rx="100" ry="9" fill="#000" opacity=".35"/>` +
    `<g class="pieza" transform="translate(150 100) scale(1.08) translate(-150 -102)">${inner}</g>` +
    `<g class="destellos">${estrella(48, 44, 11)}${estrella(254, 60, 8, 0.8)}${estrella(240, 150, 6, 0.7)}${estrella(62, 150, 5, 0.6)}</g>` +
    `</svg>`
  );
}
