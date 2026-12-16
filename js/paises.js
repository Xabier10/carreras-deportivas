/** Pure: country of a place (display name) and its flag. EH = Euskal Herria (ikurriña). */
import { fold } from './categories.js';

export const PAISES = {
  EH: 'Euskal Herria',
  ES: 'España',
  FR: 'Francia',
  DK: 'Dinamarca',
  DE: 'Alemania',
  SE: 'Suecia',
  FI: 'Finlandia',
  EE: 'Estonia',
  PL: 'Polonia',
  CZ: 'Chequia',
  HU: 'Hungría',
  RS: 'Serbia',
  IT: 'Italia',
  IE: 'Irlanda',
  GB: 'Reino Unido',
  TR: 'Turquía',
  AE: 'Emiratos Árabes Unidos',
  QA: 'Catar',
  BH: 'Baréin',
  CN: 'China',
  US: 'EE. UU.',
  MX: 'México',
  PE: 'Perú',
  NZ: 'Nueva Zelanda',
  AU: 'Australia',
  ZA: 'Sudáfrica',
  PT: 'Portugal',
  NL: 'Países Bajos',
  BE: 'Bélgica',
  CH: 'Suiza',
  AT: 'Austria',
  NO: 'Noruega',
  IS: 'Islandia',
  AD: 'Andorra',
  MA: 'Marruecos',
  CA: 'Canadá',
  BR: 'Brasil',
  AR: 'Argentina',
  CL: 'Chile',
  JP: 'Japón',
};

// Places of the built-in gazetteer, by display name (after alias).
const LUGARES = {
  EH: [
    'Barakaldo', 'Bilbao', 'Lekeitio', 'Getxo', 'Zumaia', 'Mungia', 'Azkoitia', 'Basauri', 'Durango', 'Mutriku',
    'Pamplona', 'Santurtzi', 'Sopelana', 'Sopuerta', 'Abadiño', 'Andoain', 'Aranguren', 'Aritzaleku', 'Berriz',
    'Deba', 'Erandio', 'Hondarribi', 'Onditz', 'Ordizia', 'Sestao', 'Zizurkil', 'Zornotza', 'Amorebieta', 'Amurrio',
    'Astrabudua', 'Bermeo', 'Donostia', 'Donostia (Ulía)', 'Eibar', 'Ermua', 'Galdakao', 'Garai', 'Gernika',
    'Getaria', 'Gorliz', 'Irun', 'Lasarte', 'Legutio', 'Loiu', 'Muskiz', 'Ortuella', 'Oñati', 'Plentzia', 'Tudela',
    'Usansolo', 'Argalario', 'Santutxu', 'Vitoria', 'St. Pée-sur-Nivelle', 'Côte Basque',
    // Common names and regions typed by hand.
    'Euskal Herria', 'Euskadi', 'País Vasco', 'Pays Basque', 'Bizkaia', 'Vizcaya', 'Gipuzkoa', 'Guipúzcoa',
    'Araba', 'Álava', 'Nafarroa', 'Navarra', 'Iparralde', 'Lapurdi', 'Zuberoa', 'Behe Nafarroa',
    'Donostia-San Sebastián', 'San Sebastián', 'Vitoria-Gasteiz', 'Gasteiz', 'Iruña', 'Iruñea', 'Baiona', 'Bayonne',
    'Biarritz', 'Hendaia', 'Hendaye', 'Donibane Lohizune', 'Saint-Jean-de-Luz', 'Hondarribia', 'Fuenterrabía',
    'Leioa', 'Portugalete', 'Zarautz', 'Tolosa', 'Errenteria', 'Pasaia', 'Hernani', 'Arrasate', 'Bergara',
    'Azpeitia', 'Beasain', 'Zalla', 'Balmaseda', 'Gueñes', 'Llodio', 'Laudio', 'Estella', 'Lizarra', 'Elizondo',
    'Bakio', 'Mundaka', 'Ondarroa', 'Markina', 'Urdaibai', 'Igorre', 'Lemoa', 'Sondika', 'Derio', 'Zamudio',
    'Leitza', 'Altsasu', 'Alsasua', 'Lekunberri', 'Orio', 'Elgoibar', 'Hendaya', 'Santurce', 'Guernica',
  ],
  ES: [
    'Santander', 'Valladolid', 'Castro Urdiales', 'Gijón', 'Soria', 'Laredo', 'Noja', 'Pontevedra', 'Campello',
    'Tres Cantos', 'Madrid', 'Oviedo', 'Parayas', 'Peñíscola', 'Roquetas', 'Valdebebas', 'Villaviciosa',
    'Aguilar de Campoo', 'Albacete', 'Alcobendas', 'Algemesí', 'Almansa', 'Almassora', 'Almazán', 'Astudillo',
    'Avilés', 'Banyoles', 'Boiro', 'Cadavedo', 'Canet de Berenguer', 'Cartagena', 'Castelldefels', 'Cerdanyola',
    'Comillas', 'Deltebre', 'Dueñas', 'Fraga', 'Galizano', 'Graus', 'Guriezo', 'Híjar', 'Hornillos de Cerrato',
    'Huesca', 'Jarama', "L'Ametlla de Mar", "L'Estartit", 'Marbella', 'Matalascañas', 'Mazagón', 'Mequinenza',
    'Morcín', 'Oropesa del Mar', 'Palencia', 'Pampliega', 'Peguera', 'Riaza', 'Sagunto', 'Sanchinarro',
    'Santovenia de Pisuerga', 'Sitges', 'Águilas', 'Gandía', "Platja d'Aro", 'Barcelona', 'Sevilla', 'El Soplao',
    'San Juan de la Canal', 'Mallorca', 'Gran Canaria', 'Ibiza', 'Lanzarote',
    'España', 'Spain', 'Cantabria', 'Asturias', 'Valencia', 'Zaragoza', 'Burgos', 'Logroño', 'La Rioja',
    'Málaga', 'Granada', 'Murcia', 'Alicante', 'Tenerife', 'Fuerteventura', 'Menorca', 'Salamanca', 'León',
  ],
  FR: ['Marseille', 'Nice', 'Dunkerque', 'Francia', 'France', 'Paris', 'París', 'Burdeos', 'Bordeaux', 'Lyon', 'Toulouse', 'Pau'],
  DK: [
    'Helsingør', 'Copenhague', 'Herning', 'Holstebro', 'Ringe', 'Agerskov', 'Egtved', 'Jels', 'Lundeborg', 'Bording',
    'Skanderborg', 'Silkeborg', 'Aalborg', 'Aarhus', 'Aabenraa', 'Brande', 'Viborg', 'Ikast', 'Fuglsang Sø',
    'Agerbæk', 'Struer', 'Esbjerg', 'Odense', 'Ribe', 'Vejen', 'Randers', 'Kalundborg', 'Karrebæksminde', 'Herlev',
    'Hvalpsund', 'Horsens', 'Give', 'Ganløse', 'Hodsager', 'Sdr. Omme', 'Skive', 'Ceres Park', 'Bur',
    'Jutlandia Occidental', 'Dinamarca', 'Denmark', 'Danmark', 'København', 'Copenhagen',
  ],
  DE: ['Frankfurt', 'Wiesbaden', 'Leipzig', 'Hamburg', 'Hamburgo', 'Alemania', 'Germany', 'Berlin', 'Berlín', 'Roth', 'Múnich', 'München'],
  SE: ['Kalmar', 'Jönköping', 'Suecia', 'Sweden', 'Estocolmo', 'Stockholm'],
  FI: ['Lahti', 'Finlandia', 'Helsinki'],
  EE: ['Tallinn', 'Estonia'],
  PL: ['Gdynia', 'Krakow', 'Cracovia', 'Poznan', 'Polonia', 'Varsovia'],
  CZ: ['Hradec Králové', 'Chequia', 'Praga'],
  HU: ['Budapest', 'Hungría'],
  RS: ['Belgrade', 'Belgrado', 'Serbia'],
  IT: ['Cala Ponte', 'Italia', 'Italy', 'Roma', 'Milán'],
  IE: ['Dublin', 'Dublín', 'Irlanda', 'Ireland'],
  GB: ['Fulham', 'Wales', 'Gales', 'Londres', 'London', 'Reino Unido', 'Inglaterra', 'Escocia'],
  TR: ['Turquía', 'Turkey', 'Estambul'],
  AE: ['Dubai', 'Dubái', 'Abu Dhabi'],
  QA: ['Qatar', 'Catar', 'Doha'],
  BH: ['Bahrain', 'Baréin'],
  CN: ['Xiamen', 'Shanghai', 'Shanghái', 'China'],
  US: ['Kona', 'St. George', 'EE. UU.', 'EEUU', 'Estados Unidos', 'USA', 'Nueva York', 'New York', 'Boston', 'Chicago'],
  MX: ['Cozumel', 'México', 'Mexico'],
  PE: ['Lima', 'Perú', 'Peru'],
  NZ: ['Taupō', 'Taupo', 'Nueva Zelanda'],
  AU: ['Australia'],
  ZA: ['Sudáfrica'],
  PT: ['Portugal', 'Lisboa', 'Oporto', 'Porto'],
  NL: ['Países Bajos', 'Holanda', 'Ámsterdam', 'Amsterdam'],
  BE: ['Bélgica', 'Bruselas'],
  CH: ['Suiza', 'Zúrich', 'Zurich', 'Ginebra'],
  AT: ['Austria', 'Viena', 'Klagenfurt'],
  NO: ['Noruega', 'Oslo'],
  IS: ['Islandia', 'Reikiavik'],
  AD: ['Andorra'],
  MA: ['Marruecos', 'Marrakech'],
  CA: ['Canadá', 'Canada'],
  BR: ['Brasil'],
  AR: ['Argentina'],
  CL: ['Chile'],
  JP: ['Japón', 'Tokio'],
};

const clave = (s) => fold(s).replaceAll('’', "'").replace(/\s+/g, ' ').trim();

const INDICE = new Map();
for (const [code, lista] of Object.entries(LUGARES)) {
  for (const l of lista) INDICE.set(clave(l), code);
}
for (const [code, nombre] of Object.entries(PAISES)) {
  if (!INDICE.has(clave(nombre))) INDICE.set(clave(nombre), code);
}

/**
 * paisDe(ubicacion, extra) → ISO-like code ("EH" for Euskal Herria) or null.
 * extra: Map or object { folded place → code } with places the user assigned.
 * Tries the whole text, then each part split by commas, parentheses or slashes (last part first).
 */
export function paisDe(ubicacion, extra = null) {
  const total = clave(ubicacion ?? '');
  if (!total) return null;
  const buscar = (k) => {
    if (!k) return null;
    const e = extra instanceof Map ? extra.get(k) : extra?.[k];
    if (e && PAISES[e]) return e;
    return INDICE.get(k) || null;
  };
  const directo = buscar(total);
  if (directo) return directo;
  const partes = total.split(/[,()/·|-]+/).map((p) => p.trim()).filter(Boolean);
  for (let i = partes.length - 1; i >= 0; i--) {
    const hit = buscar(partes[i]);
    if (hit) return hit;
  }
  return null;
}

export function nombrePais(code) {
  return PAISES[code] || '';
}

export function claveLugar(s) {
  return clave(s);
}

/** Regional-indicator emoji for a two-letter country code. */
export function emojiBandera(code) {
  if (!/^[A-Z]{2}$/.test(code || '')) return '';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** Countries sorted for a select: Euskal Herria and España first, then alphabetical. */
export function listaPaises() {
  const resto = Object.keys(PAISES).filter((c) => c !== 'EH' && c !== 'ES');
  resto.sort((a, b) => PAISES[a].localeCompare(PAISES[b], 'es'));
  return ['EH', 'ES', ...resto];
}

const IKURRINA = '<svg class="ikurrina" viewBox="0 0 50 28" aria-hidden="true" focusable="false">'
  + '<rect width="50" height="28" fill="#d52b1e"/>'
  + '<path d="M0 0L50 28M50 0L0 28" stroke="#009b48" stroke-width="4.3"/>'
  + '<path d="M25 0V28M0 14H50" stroke="#fff" stroke-width="3.1"/>'
  + '</svg>';

/** HTML for the flag (code is from PAISES, so it is safe to inline). */
export function banderaHtml(code) {
  if (!code || !PAISES[code]) return '';
  const nombre = PAISES[code];
  const cuerpo = code === 'EH' ? IKURRINA : emojiBandera(code);
  return `<span class="bandera" role="img" aria-label="${nombre}" title="${nombre}">${cuerpo}</span>`;
}
