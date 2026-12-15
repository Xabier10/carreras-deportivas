/** Rules and gazetteer embedded verbatim, plus fold / clasificar / ubicar. */

export const RULES = {
 "version": 1,
 "nota": "Reglas genéricas por palabras clave. Se aplican sobre el nombre en minúsculas y sin acentos. La primera regla que coincide gana.",
 "tipos": [
  "Triatlón",
  "Duatlón",
  "Acuatlón",
  "Carrera a pie",
  "Cross",
  "Ciclismo",
  "Natación",
  "Otros"
 ],
 "distancias_tri": [
  "Supersprint",
  "Sprint",
  "Olímpico",
  "Half",
  "Ironman",
  "LD"
 ],
 "distancias_du": [
  "Supersprint",
  "Sprint",
  "Olímpico",
  "Half"
 ],
 "tipo": [
  {
   "id": "acuatlon",
   "patron": "\\b(acuatlon|aquathlon|aquatlon)\\b",
   "tipo": "Acuatlón"
  },
  {
   "id": "duatlon",
   "patron": "\\b(duatlon|duathlon|du|ducross|powerman|ecodumad)\\b|\\bdu\\.",
   "tipo": "Duatlón"
  },
  {
   "id": "natacion",
   "patron": "\\b(open water|travesia|swim|natacion)\\b",
   "tipo": "Natación"
  },
  {
   "id": "triatlon",
   "patron": "triatl|triathl|\\btri\\b|\\btri[0-9]+|\\w+tri\\b|\\bminitri|ironman|\\bim\\b|70\\.3|challenge|infinitri|\\bhalf (almassora|sevilla|gandia)|^half\\b|\\bt100\\b|extreme man|eliminatorio|supersprint|\\bsprint\\b|olimpico|\\bstandard\\b|\\bxs\\b|\\bican\\b",
   "tipo": "Triatlón"
  },
  {
   "id": "ciclismo",
   "patron": "\\b(btt|clasica|klasika|cronoescalada|cykle|tt|ttt|enkeltstart|enkelstart|road|220 ?km)\\b",
   "tipo": "Ciclismo"
  },
  {
   "id": "cross",
   "patron": "\\b(cross|krosa|cx|xc|krosak)\\b",
   "tipo": "Cross"
  },
  {
   "id": "pie",
   "patron": "parkrun|\\b[0-9]+ ?k(m)?\\b|\\bmilla|\\blegua|marat|halvmarathon|city half|1/2|san silvestre|lob\\b|lobet|lop\\b|løb|løbet|lasterketa|carrera|korona|\\bmiliak|santurce-bilbao|arenas-bilbao|sei izar|murallas|piculacha|royal run|\\b5000\\b|marcha|hermes open|\\bkm\\b|testlob|ringvej",
   "tipo": "Carrera a pie"
  },
  {
   "id": "triatlon_generico",
   "patron": "autonomico|\\bclubes\\b|copa del rey|relevo|\\b1/4|\\bld\\b|\\bdm\\b|\\bss\\b|\\bmd\\b",
   "tipo": "Triatlón"
  }
 ],
 "distancia": [
  {
   "id": "relevo",
   "patron": "\\brel\\b|\\brel\\.|relevo",
   "dist": "Supersprint",
   "solo": [
    "Duatlón"
   ]
  },
  {
   "id": "ld",
   "patron": "\\bld\\b|long distance",
   "dist": "LD"
  },
  {
   "id": "ss",
   "patron": "supersprint|super sprint|\\bss\\b|\\bxs\\b|\\bsupers?\\b",
   "dist": "Supersprint"
  },
  {
   "id": "half703",
   "patron": "70\\.3|\\bhalf\\b|\\bmd\\b|medio|infinitri",
   "dist": "Half"
  },
  {
   "id": "cuarto",
   "patron": "1/4|jernmand",
   "dist": "Olímpico"
  },
  {
   "id": "octavo",
   "patron": "1/8",
   "dist": "Sprint"
  },
  {
   "id": "sprint",
   "patron": "sprint",
   "dist": "Sprint"
  },
  {
   "id": "olimpico",
   "patron": "olimpico|standard|\\bol\\b\\.?|\\bm\\b",
   "dist": "Olímpico"
  },
  {
   "id": "im",
   "patron": "ironman|\\bim\\b",
   "dist": "Ironman"
  }
 ],
 "distancia_por_tiempo": {
  "Triatlón": [
   [
    2400,
    "Supersprint"
   ],
   [
    6000,
    "Sprint"
   ],
   [
    10800,
    "Olímpico"
   ],
   [
    25200,
    "Half"
   ],
   [
    999999,
    "Ironman"
   ]
  ],
  "Duatlón": [
   [
    2400,
    "Supersprint"
   ],
   [
    5100,
    "Sprint"
   ],
   [
    9600,
    "Olímpico"
   ],
   [
    999999,
    "Half"
   ]
  ]
 },
 "distancia_sin_tiempo": {
  "Triatlón": "Sprint",
  "Duatlón": "Sprint"
 },
 "multiplicador": {
  "patron": "\\bx([2-9])\\s*$",
  "nota": "Un sufijo x2, x3 al final del nombre cuenta como varias pruebas en los contadores de triatlón/duatlón."
 },
 "eventos_conocidos": {
  "nota": "Nombres de eventos concretos (públicos) que no llevan ninguna palabra clave. Se evalúan antes que las reglas de tipo. Editable.",
  "reglas": [
   {
    "id": "ev_alssundman",
    "patron": "alssundman",
    "tipo": "Triatlón"
   },
   {
    "id": "ev_hvalpsund",
    "patron": "flugten til hvalpsund",
    "tipo": "Triatlón"
   },
   {
    "id": "ev_bansander",
    "patron": "bansander",
    "tipo": "Triatlón"
   },
   {
    "id": "ev_jernmand",
    "patron": "jernmand",
    "tipo": "Triatlón"
   },
   {
    "id": "ev_kalkgrav",
    "patron": "kalkgravs",
    "tipo": "Triatlón"
   },
   {
    "id": "ev_grejsdal",
    "patron": "grejsdals",
    "tipo": "Ciclismo"
   },
   {
    "id": "ev_ciclo",
    "patron": "pedales de hierro|cuatro cumbres",
    "tipo": "Ciclismo"
   }
  ]
 }
};

export const GAZETTEER = {
 "version": 1,
 "nota": "Topónimos (pueblos, ciudades, regiones) para sugerir la ubicación a partir del nombre. No contiene carreras, tiempos ni posiciones.",
 "pueblos": [
  "Barakaldo",
  "Bilbao",
  "Santander",
  "Valladolid",
  "Lekeitio",
  "Castro Urdiales",
  "Castro-Urdiales",
  "Castro",
  "Getxo",
  "Gijón",
  "Soria",
  "Zumaia",
  "Mungia",
  "Azkoitia",
  "Basauri",
  "Durango",
  "Laredo",
  "Mutriku",
  "Noja",
  "Pamplona",
  "Pontevedra",
  "Santurtzi",
  "Sopelana",
  "Sopuerta",
  "Abadiño",
  "Andoain",
  "Aranguren",
  "Aritzaleku",
  "Berriz",
  "Campello",
  "Tres Cantos",
  "Deba",
  "Erandio",
  "Hondarribi",
  "Madrid",
  "Onditz",
  "Ordizia",
  "Oviedo",
  "Parayas",
  "Peñíscola",
  "Roquetas",
  "Sestao",
  "Valdebebas",
  "Villaviciosa",
  "Zizurkil",
  "Zornotza",
  "Aguilar",
  "Albacete",
  "Alcobendas",
  "Algemesí",
  "Almansa",
  "Almassora",
  "Almazán",
  "Amorebieta",
  "Amurrio",
  "Astrabudua",
  "Astudillo",
  "Avilés",
  "Banyoles",
  "Bermeo",
  "Boiro",
  "Cadavedo",
  "Canet de Berenguer",
  "Cartagena",
  "Casteldefels",
  "Cerdanyola",
  "Comillas",
  "Deltebre",
  "Donosti",
  "Dueñas",
  "Eibar",
  "Ermua",
  "Fraga",
  "Galdakao",
  "Galizano",
  "Garai",
  "Gernika",
  "Getaria",
  "Gorliz",
  "Graus",
  "Guriezo",
  "Híjar",
  "Hijar",
  "Hornillos de Cerrato",
  "Huesca",
  "Irun",
  "Jarama",
  "L'Ametlla",
  "L'Estartit",
  "Lasarte",
  "Legutio",
  "Loiu",
  "Marbella",
  "Matalascañas",
  "Mazagón",
  "Mequinenza",
  "Morcín",
  "Muskizko",
  "Oropesa del Mar",
  "Ortuella",
  "Oñati",
  "Palencia",
  "Pampliega",
  "Peguera",
  "Plentzia",
  "Riaza",
  "Sagunto",
  "Sanchinarro",
  "Santovenia",
  "Sitges",
  "Tudela",
  "Usansolo",
  "Águilas",
  "Gandía",
  "Platja d'Aro",
  "Argalario",
  "Santutxu",
  "Lima",
  "Cozumel",
  "Marseille",
  "Budapest",
  "Frankfurt",
  "Kalmar",
  "Wiesbaden",
  "Dublin",
  "Helsingør",
  "Jönköping",
  "Gdynia",
  "Krakow",
  "Hradec Králové",
  "Leipzig",
  "Poznan",
  "Belgrade",
  "Xiamen",
  "Shanghai",
  "Nice",
  "Lahti",
  "Tallinn",
  "Taupō",
  "Copenhagen",
  "Kona",
  "St. George",
  "St. Pee",
  "Fulham",
  "Hamburg",
  "Dubai",
  "Bahrain",
  "Barcelona",
  "Vitoria",
  "Wales",
  "Herning",
  "Holstebro",
  "Ringe",
  "Agerskov",
  "Egtved",
  "Jels",
  "Lundeborg",
  "Bording",
  "Skanderborg",
  "Silkeborg",
  "Aalborg",
  "Aarhus",
  "Aabenraa",
  "Brande",
  "Viborg",
  "Ikast",
  "Fuglsang sø",
  "Fuglsang so",
  "Fuglsansø",
  "Agerbæk",
  "Struer",
  "Esbjerg",
  "Odense",
  "Ribe",
  "Vejen",
  "Randers",
  "Kalundborg",
  "Karrebæksminde",
  "Herlev",
  "Hvalpsund",
  "Horsens",
  "Give",
  "Ganløse",
  "Hodsager",
  "Sdr. Omme",
  "Skive",
  "Ceres Park",
  "Ceres",
  "Dunkerque",
  "St.Pee",
  "Sevilla",
  "Pont.",
  "Bur",
  "Ulía",
  "Soplao",
  "San Juan de la Canal",
  "Donostriku"
 ],
 "regiones": [
  "Mallorca",
  "Gran Canaria",
  "Ibiza",
  "Lanzarote",
  "Qatar",
  "Turkey",
  "Côte Basque",
  "Cote Basque",
  "Cala Ponte",
  "Vestjysk",
  "WC Aus",
  "WC USA",
  "WC SA"
 ],
 "alias": {
  "castro urdiales": "Castro Urdiales",
  "castro-urdiales": "Castro Urdiales",
  "castro": "Castro Urdiales",
  "santurce": "Santurtzi",
  "donosti": "Donostia",
  "casteldefels": "Castelldefels",
  "hijar": "Híjar",
  "fuglsang so": "Fuglsang Sø",
  "fuglsansø": "Fuglsang Sø",
  "fuglsang sø": "Fuglsang Sø",
  "ceres": "Ceres Park",
  "l'ametlla": "L'Ametlla de Mar",
  "platja d'aro": "Platja d'Aro",
  "st. pee": "St. Pée-sur-Nivelle",
  "st.pee": "St. Pée-sur-Nivelle",
  "muskizko": "Muskiz",
  "santovenia": "Santovenia de Pisuerga",
  "turkey": "Turquía",
  "copenhagen": "Copenhague",
  "cote basque": "Côte Basque",
  "côte basque": "Côte Basque",
  "aguilar": "Aguilar de Campoo",
  "sdr. omme": "Sdr. Omme",
  "hornillos de cerrato": "Hornillos de Cerrato",
  "pont.": "Pontevedra",
  "donostriku": "Donostia",
  "ulía": "Donostia (Ulía)",
  "soplao": "El Soplao",
  "vestjysk": "Jutlandia Occidental",
  "wc aus": "Australia",
  "wc usa": "EE. UU.",
  "wc sa": "Sudáfrica"
 }
};

const cacheEntradas = new WeakMap();

export function fold(s) {
  const nfd = String(s ?? '').normalize('NFD');
  let out = '';
  for (const c of nfd) {
    if (/\p{Mn}/u.test(c)) continue;
    out += c;
  }
  return out
    .replaceAll('ø', 'o')
    .replaceAll('æ', 'ae')
    .replaceAll('å', 'a')
    .replaceAll('ß', 'ss')
    .toLowerCase();
}

export const TIPOS = RULES.tipos;
export const DISTANCIAS_TRI = RULES.distancias_tri;
export const DISTANCIAS_DU = RULES.distancias_du;

export function clasificar(nombre, segundos = null, rules = RULES) {
  const f = fold(nombre);
  let tipo = 'Otros';
  let why = null;
  const conocidos = rules.eventos_conocidos?.reglas ?? [];
  for (const r of conocidos) {
    if (new RegExp(r.patron).test(f)) {
      tipo = r.tipo;
      why = r.id;
      break;
    }
  }
  const tipoRules = why ? [] : rules.tipo;
  for (const r of tipoRules) {
    if (new RegExp(r.patron).test(f)) {
      tipo = r.tipo;
      why = r.id;
      break;
    }
  }
  if (tipo === 'Otros' && segundos && segundos >= 600 && segundos <= 5400) {
    tipo = 'Carrera a pie';
    why = 'tiempo';
  }
  let dist = null;
  let dwhy = null;
  if (tipo === 'Triatlón' || tipo === 'Duatlón') {
    const valid = tipo === 'Triatlón' ? rules.distancias_tri : rules.distancias_du;
    for (const r of rules.distancia) {
      const solo = r.solo || [tipo];
      if (new RegExp(r.patron).test(f) && valid.includes(r.dist) && solo.includes(tipo)) {
        dist = r.dist;
        dwhy = r.id;
        break;
      }
    }
    if (dist == null && segundos) {
      for (const [lim, d] of rules.distancia_por_tiempo[tipo]) {
        if (segundos < lim) {
          dist = d;
          dwhy = 'tiempo';
          break;
        }
      }
    }
    if (dist == null) {
      dist = rules.distancia_sin_tiempo[tipo];
      dwhy = 'defecto';
    }
  }
  let repeticiones = 1;
  const m = new RegExp(rules.multiplicador.patron).exec(f);
  if (m) repeticiones = Number(m[1]);
  return { tipo, distancia: dist, regla: why, reglaDist: dwhy, repeticiones };
}

/** Distance rules for a forced type (manual override in the form). */
export function distanciaDe(nombre, segundos, tipo, rules = RULES) {
  if (tipo !== 'Triatlón' && tipo !== 'Duatlón') return null;
  const f = fold(nombre);
  const valid = tipo === 'Triatlón' ? rules.distancias_tri : rules.distancias_du;
  for (const r of rules.distancia) {
    const solo = r.solo || [tipo];
    if (new RegExp(r.patron).test(f) && valid.includes(r.dist) && solo.includes(tipo)) return r.dist;
  }
  if (segundos) {
    for (const [lim, d] of rules.distancia_por_tiempo[tipo]) {
      if (segundos < lim) return d;
    }
  }
  return rules.distancia_sin_tiempo[tipo];
}

function construirEntradas(g) {
  const alias = Object.create(null);
  for (const [k, v] of Object.entries(g.alias || {})) alias[fold(k)] = v;
  const entries = [];
  for (const [kind, lst] of [
    ['pueblo', g.pueblos || []],
    ['region', g.regiones || []],
  ]) {
    for (const p of lst) {
      const f = fold(p).replaceAll('\u2019', "'");
      const vis = Object.prototype.hasOwnProperty.call(alias, f) ? alias[f] : p;
      entries.push({ key: f, vis, kind });
    }
  }
  entries.sort((a, b) => b.key.length - a.key.length);
  return entries;
}

export function indiceGazetteer(gazetteer = GAZETTEER) {
  if (Array.isArray(gazetteer)) return gazetteer;
  const src = gazetteer || GAZETTEER;
  const hit = cacheEntradas.get(src);
  if (hit) return hit;
  const built = construirEntradas(src);
  cacheEntradas.set(src, built);
  return built;
}

function alnum(ch) {
  return ch != null && /[a-z0-9]/.test(ch);
}

/** Whole-word match, longest suffix lobet|lob, no lookbehind (iOS 16.0). */
function buscarClave(f, key) {
  const hits = [];
  if (!key) return hits;
  let i = 0;
  while (i < f.length) {
    if ((i === 0 || !alnum(f[i - 1])) && f.startsWith(key, i)) {
      const suffixes = ['lobet', 'lob', ''];
      let matched = null;
      for (const suf of suffixes) {
        if (suf && !f.startsWith(suf, i + key.length)) continue;
        const end = i + key.length + suf.length;
        if (end < f.length && alnum(f[end])) continue;
        matched = end;
        break;
      }
      if (matched != null) {
        hits.push([i, matched]);
        i = matched;
        continue;
      }
    }
    i += 1;
  }
  return hits;
}

/**
 * ubicar(nombre, gazetteer) → display name or null.
 * gazetteer is the JSON object, or an entries array from indiceGazetteer.
 */
export function ubicar(nombre, gazetteer = GAZETTEER) {
  const entries = indiceGazetteer(gazetteer);
  const f = fold(nombre).replaceAll('\u2019', "'");
  const taken = new Array(f.length).fill(false);
  const hits = [];
  for (const { key, vis, kind } of entries) {
    for (const [start, end] of buscarClave(f, key)) {
      let overlap = false;
      for (let i = start; i < end; i++) {
        if (taken[i]) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;
      for (let i = start; i < end; i++) taken[i] = true;
      hits.push({ start, vis, kind });
    }
  }
  if (!hits.length) return null;
  const towns = hits.filter((h) => h.kind === 'pueblo');
  const pool = towns.length ? towns : hits;
  pool.sort((a, b) => a.start - b.start || (a.vis < b.vis ? -1 : a.vis > b.vis ? 1 : a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
  return pool[pool.length - 1].vis;
}

export function lugarConocido(nombre, gazetteer = GAZETTEER) {
  const f = fold(nombre).replaceAll('\u2019', "'");
  if (!f) return false;
  return indiceGazetteer(gazetteer).some((e) => e.key === f);
}

/**
 * Suggestion priority: aprendido > previa > rules.
 * aprendido: Map or plain object keyed by nombreKey.
 * previa: { tipo, distancia, ubicacion } or null.
 */
export function sugerir(nombre, segundos = null, opts = {}) {
  const nombreKey = fold(nombre);
  const base = clasificar(nombre, segundos);
  const gazetteer = opts.gazetteer === undefined ? GAZETTEER : opts.gazetteer;
  const desde = (src, origen) => {
    const tipo = src.tipo || base.tipo;
    let distancia = src.distancia ?? null;
    if (tipo === 'Triatlón' || tipo === 'Duatlón') {
      const valid = tipo === 'Triatlón' ? DISTANCIAS_TRI : DISTANCIAS_DU;
      if (!valid.includes(distancia)) {
        distancia = base.tipo === tipo ? base.distancia : 'Sprint';
      }
    } else {
      distancia = null;
    }
    return {
      nombreKey,
      tipo,
      distancia,
      ubicacion: src.ubicacion || '',
      repeticiones: base.repeticiones,
      origen,
    };
  };
  const apMap = opts.aprendido;
  const ap = apMap instanceof Map ? apMap.get(nombreKey) : apMap?.[nombreKey];
  if (ap) return desde(ap, 'aprendido');
  if (opts.previa) return desde(opts.previa, 'historial');
  const ubicacion = nombreKey ? ubicar(nombre, gazetteer) || '' : '';
  return {
    nombreKey,
    tipo: base.tipo,
    distancia: base.distancia,
    ubicacion,
    repeticiones: base.repeticiones,
    origen: 'reglas',
  };
}
