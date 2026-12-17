// Ilustraciones originales en SVG, una por pieza. viewBox 0 0 300 200.
// Cada función recibe un prefijo para que los ids de degradados no choquen
// cuando hay varias cartas en la misma página.

const wrap = (inner, label) =>
  `<svg viewBox="0 0 300 200" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">` +
  `<ellipse cx="150" cy="176" rx="96" ry="9" fill="#000" opacity=".12"/>${inner}</svg>`;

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

export function artFor(slug, idPrefix = "a") {
  const f = art[slug];
  return f ? f(idPrefix + slug.replace(/[^a-z]/g, "")) : wrap("", slug);
}
