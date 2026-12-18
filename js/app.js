import { GAZETTEER, TIPOS, DISTANCIAS_DU, DISTANCIAS_TRI, clasificar, distanciaDe, fold, indiceGazetteer, lugarConocido, sugerir } from './categories.js';
import { borrarCarrera, guardarAprendido, guardarCarrera, guardarLugar, insertarCarreras, leerTodo, mezclarCopia, sustituirCarreras, vaciarTodo, volcarCopia } from './db.js';
import { generarNotas } from './notes-format.js';
import { PAISES, banderaHtml, claveLugar, emojiBandera, listaPaises, nombrePais, paisDe } from './paises.js';
import { parseNotas } from './parser.js';
import { barrasAnio, contar, fusionarListas, porAnio, tupla } from './summary.js';
import { escapeHtml, estadoDe, formatoDiaMes, hoyISO, normalizarPosicion, parseTiempo } from './util.js';

const state = {
  carreras: [],
  aprendido: new Map(),
  lugares: [],
  paisLugar: new Map(),
  filtro: '',
  preview: null,
  copia: null,
};

const $ = (sel) => document.querySelector(sel);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

function confirmar(mensaje, okLabel = 'Confirmar') {
  const dlg = $('#confirm');
  const si = $('#confirm-si');
  const no = $('#confirm-no');
  $('#confirm-msg').textContent = mensaje;
  si.textContent = okLabel;
  return new Promise((resolve) => {
    const fin = (val) => {
      dlg.removeEventListener('cancel', onCancel);
      si.removeEventListener('click', onSi);
      no.removeEventListener('click', onNo);
      if (dlg.open) dlg.close();
      resolve(val);
    };
    const onSi = () => fin(true);
    const onNo = () => fin(false);
    const onCancel = (ev) => {
      ev.preventDefault();
      fin(false);
    };
    si.addEventListener('click', onSi);
    no.addEventListener('click', onNo);
    dlg.addEventListener('cancel', onCancel);
    dlg.showModal();
  });
}

function gazActual() {
  if (!state.lugares.length) return GAZETTEER;
  return {
    pueblos: GAZETTEER.pueblos.concat(state.lugares),
    regiones: GAZETTEER.regiones,
    alias: GAZETTEER.alias,
  };
}

function previaDe(nombreKey, exceptoId) {
  const cands = state.carreras.filter((c) => c.nombreKey === nombreKey && c.id !== exceptoId);
  cands.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (b.id || 0) - (a.id || 0)));
  return cands[0] || null;
}

/** Manual country first, then the place (user places, then the built-in list). */
function paisCarrera(c) {
  if (c.pais && PAISES[c.pais]) return c.pais;
  return paisDe(c.ubicacion, state.paisLugar);
}

function coincide(c, q) {
  if (!q) return true;
  const f = fold(q);
  const blob = fold([c.nombre, c.ubicacion, nombrePais(paisCarrera(c)), c.tipo, c.distancia, String(c.anio)].filter(Boolean).join(' '));
  return blob.includes(f);
}

function etiqueta(c) {
  if ((c.tipo === 'Triatlón' || c.tipo === 'Duatlón') && c.distancia) return `${c.tipo} · ${c.distancia}`;
  return c.tipo || 'Otros';
}

function pintarCuenta() {
  const n = state.carreras.length;
  $('#cuenta').textContent = n === 1 ? '1 prueba' : `${n} pruebas`;
}

function pintarLista() {
  const root = $('#lista');
  const q = state.filtro.trim();
  const items = state.carreras.filter((c) => coincide(c, q)).slice().sort((a, b) => {
    if (a.anio !== b.anio) return b.anio - a.anio;
    if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
    return (b.id || 0) - (a.id || 0);
  });
  if (!state.carreras.length) {
    root.innerHTML = '<p class="vacio">Todavía no hay carreras en este iPhone. En Datos, pega el texto de Notas o elige un archivo .txt, pulsa Analizar y guarda.</p>';
    return;
  }
  if (!items.length) {
    root.innerHTML = '<p class="vacio">Ninguna carrera coincide con la búsqueda.</p>';
    return;
  }
  const groups = [];
  for (const c of items) {
    if (!groups.length || groups[groups.length - 1].anio !== c.anio) groups.push({ anio: c.anio, items: [] });
    groups[groups.length - 1].items.push(c);
  }
  const html = groups.map((g) => {
    const cards = g.items.map((c) => {
      const tiempo = c.tiempo ? escapeHtml(c.tiempo) : '<span class="falta">—</span>';
      const pos = c.posicion ? escapeHtml(c.posicion) : '<span class="falta">—</span>';
      const bandera = banderaHtml(paisCarrera(c));
      const lugar = c.ubicacion
        ? `${bandera}<span class="lugar-txt">${escapeHtml(c.ubicacion)}</span>`
        : `${bandera}<span class="falta">Sin ubicación</span>`;
      return `<article class="card"><button type="button" class="card-btn" data-id="${c.id}">
        <span class="fecha">${escapeHtml(formatoDiaMes(c.fecha))}</span>
        <span class="nombre">${escapeHtml(c.nombre)}</span>
        <span class="lugar">${lugar}</span>
        <span class="chip" data-tipo="${escapeHtml(c.tipo)}">${escapeHtml(etiqueta(c))}</span>
        <span class="tiempo">${tiempo}</span>
        <span class="pos">${pos}</span>
      </button></article>`;
    }).join('');
    const head = `<div class="cols-head" aria-hidden="true"><span>Fecha</span><span>Nombre</span><span>Ubicación</span><span>Tipo</span><span>Tiempo</span><span>Posición</span></div>`;
    return `<div class="grupo"><div class="anio"><h2>${g.anio}</h2><span>${g.items.length}</span></div>${head}${cards}</div>`;
  }).join('');
  root.innerHTML = html;
}

function actualizarDatalist() {
  const seen = new Set();
  const names = [];
  const orden = state.carreras.slice().sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (b.id || 0) - (a.id || 0)));
  for (const c of orden) {
    if (!c.nombre || seen.has(c.nombre)) continue;
    seen.add(c.nombre);
    names.push(c.nombre);
  }
  $('#nombres').innerHTML = names.map((n) => `<option value="${escapeHtml(n)}"></option>`).join('');
}

function distanciasDe(tipo) {
  if (tipo === 'Triatlón') return DISTANCIAS_TRI;
  if (tipo === 'Duatlón') return DISTANCIAS_DU;
  return [];
}

function crearFormulario(form) {
  const q = (name) => form.querySelector(`[data-f="${name}"]`);
  const badge = (name) => form.querySelector(`[data-badge="${name}"]`);
  const manual = { tipo: false, distancia: false, ubicacion: false };
  let editId = null;

  const tipoSel = q('tipo');
  tipoSel.innerHTML = TIPOS.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
  const paisSel = q('pais');
  paisSel.innerHTML = '<option value="">Automático</option>' + listaPaises().map((c) => {
    const e = emojiBandera(c);
    return `<option value="${c}">${c === 'EH' ? '' : `${e} `}${escapeHtml(PAISES[c])}</option>`;
  }).join('');

  /** Shows the flag next to the label and the detected country in the "Automático" option. */
  function pintarPais() {
    const elegido = paisSel.value;
    const auto = paisDe(q('ubicacion').value, state.paisLugar);
    paisSel.options[0].textContent = auto ? `Automático · ${PAISES[auto]}` : 'Automático';
    const el = form.querySelector('[data-bandera]');
    if (el) el.innerHTML = banderaHtml(elegido || auto);
  }

  function pintarBadges() {
    for (const k of ['tipo', 'distancia', 'ubicacion']) {
      const el = badge(k);
      if (!el) continue;
      el.textContent = manual[k] ? 'Manual' : 'Auto';
      el.classList.toggle('manual', manual[k]);
    }
  }

  function mostrarDistancia() {
    const campo = form.querySelector('[data-campo="distancia"]');
    const tipo = q('tipo').value;
    const lista = distanciasDe(tipo);
    campo.hidden = lista.length === 0;
    const sel = q('distancia');
    const prev = sel.value;
    sel.innerHTML = lista.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
    if (lista.includes(prev)) sel.value = prev;
  }

  function aplicarAuto() {
    const nombre = q('nombre').value.replace(/\s+/g, ' ').trim();
    if (!nombre) {
      pintarBadges();
      return;
    }
    const p = parseTiempo(q('tiempo').value.trim());
    const segundos = p ? p.segundos : null;
    const s = sugerir(nombre, segundos, {
      aprendido: state.aprendido,
      previa: previaDe(fold(nombre), editId),
      gazetteer: indiceGazetteer(gazActual()),
    });
    if (!manual.tipo) q('tipo').value = s.tipo;
    mostrarDistancia();
    if (!manual.distancia) {
      const dist = manual.tipo ? distanciaDe(nombre, segundos, q('tipo').value) : s.distancia;
      if (dist) q('distancia').value = dist;
    }
    if (!manual.ubicacion) q('ubicacion').value = s.ubicacion || '';
    pintarBadges();
    pintarPais();
  }

  const alCambiarNombre = () => {
    manual.tipo = false;
    manual.distancia = false;
    manual.ubicacion = false;
    aplicarAuto();
  };
  q('nombre').addEventListener('input', alCambiarNombre);
  q('nombre').addEventListener('change', alCambiarNombre);
  q('tiempo').addEventListener('input', aplicarAuto);
  q('tipo').addEventListener('change', () => {
    manual.tipo = true;
    mostrarDistancia();
    if (!manual.distancia) {
      const nombre = q('nombre').value.trim();
      const p = parseTiempo(q('tiempo').value.trim());
      const dist = distanciaDe(nombre, p ? p.segundos : null, q('tipo').value);
      if (dist) q('distancia').value = dist;
    }
    pintarBadges();
  });
  q('distancia').addEventListener('change', () => {
    manual.distancia = true;
    pintarBadges();
  });
  q('ubicacion').addEventListener('input', () => {
    manual.ubicacion = true;
    pintarBadges();
    pintarPais();
  });
  paisSel.addEventListener('change', pintarPais);

  function rellenar(c) {
    editId = c?.id ?? null;
    manual.tipo = !!c?.manualTipo;
    manual.distancia = !!c?.manualTipo;
    manual.ubicacion = !!c?.manualUbicacion;
    q('fecha').value = c?.fecha || hoyISO();
    q('nombre').value = c?.nombre || '';
    q('ubicacion').value = c?.ubicacion || '';
    paisSel.value = c?.pais && PAISES[c.pais] ? c.pais : '';
    q('tipo').value = c?.tipo || 'Otros';
    mostrarDistancia();
    if (c?.distancia) q('distancia').value = c.distancia;
    q('tiempo').value = c?.tiempo || '';
    q('posicion').value = c?.posicion || '';
    q('notas').value = c?.notas || '';
    pintarBadges();
    pintarPais();
  }

  function limpiar() {
    const fecha = q('fecha').value || hoyISO();
    rellenar(null);
    q('fecha').value = fecha;
    manual.tipo = false;
    manual.distancia = false;
    manual.ubicacion = false;
    pintarBadges();
    mostrarDistancia();
    pintarPais();
  }

  function leer() {
    const nombre = q('nombre').value.replace(/\s+/g, ' ').trim();
    const tiempo = q('tiempo').value.trim();
    const posicion = normalizarPosicion(q('posicion').value);
    const notas = q('notas').value.trim();
    const ubicacion = q('ubicacion').value.replace(/\s+/g, ' ').trim();
    const tipo = q('tipo').value;
    const pais = PAISES[paisSel.value] ? paisSel.value : '';
    const esTD = tipo === 'Triatlón' || tipo === 'Duatlón';
    const distancia = esTD ? q('distancia').value || null : null;
    const p = parseTiempo(tiempo);
    const fecha = q('fecha').value;
    const anio = fecha ? Number(fecha.slice(0, 4)) : null;
    const base = clasificar(nombre, p ? p.segundos : null);
    return {
      ok: Boolean(fecha && nombre && tipo && (!esTD || distancia)),
      editId,
      manualTipo: manual.tipo,
      manualDistancia: manual.distancia,
      manualUbicacion: manual.ubicacion,
      segundos: p ? p.segundos : null,
      record: {
        fecha,
        anio,
        nombre,
        nombreKey: fold(nombre),
        ubicacion,
        pais,
        tipo,
        distancia,
        repeticiones: base.repeticiones,
        tiempo,
        segundos: p ? p.segundos : null,
        posicion,
        notas,
        estado: estadoDe(tiempo, posicion),
        manualTipo: manual.tipo,
        manualUbicacion: manual.ubicacion,
      },
    };
  }

  form.querySelector('[data-accion="guardar"]').addEventListener('click', () => guardarFormulario(api));
  rellenar(null);
  q('fecha').value = hoyISO();
  mostrarDistancia();
  pintarBadges();

  const api = { form, rellenar, limpiar, leer, pintarPais, get editId() { return editId; } };
  return api;
}

async function guardarFormulario(api) {
  const data = api.leer();
  if (!data.ok) {
    toast('Revisa fecha, nombre, tipo y distancia');
    return;
  }
  const sug = sugerir(data.record.nombre, data.segundos, {
    aprendido: state.aprendido,
    previa: previaDe(data.record.nombreKey, data.editId),
    gazetteer: indiceGazetteer(gazActual()),
  });
  const distinto =
    (data.manualTipo && data.record.tipo !== sug.tipo) ||
    (data.manualDistancia && (data.record.distancia || null) !== (sug.distancia || null)) ||
    (data.manualUbicacion && (data.record.ubicacion || '') !== (sug.ubicacion || ''));
  const rec = { ...data.record };
  if (data.editId != null) rec.id = data.editId;
  try {
    await guardarCarrera(rec);
    if (distinto) {
      const ap = {
        nombreKey: rec.nombreKey,
        tipo: rec.tipo,
        distancia: rec.distancia,
        ubicacion: rec.ubicacion,
      };
      await guardarAprendido(ap);
      state.aprendido.set(ap.nombreKey, ap);
    }
    const nuevoLugar = rec.ubicacion && rec.ubicacion.length <= 80 && !lugarConocido(rec.ubicacion) && !state.lugares.some((l) => fold(l) === fold(rec.ubicacion));
    // A country picked by hand for a place is remembered for that place.
    const paisNuevo = rec.ubicacion && rec.pais && state.paisLugar.get(claveLugar(rec.ubicacion)) !== rec.pais && paisDe(rec.ubicacion) !== rec.pais;
    if (nuevoLugar || (paisNuevo && rec.ubicacion.length <= 80)) {
      await guardarLugar(rec.ubicacion, rec.pais || state.paisLugar.get(claveLugar(rec.ubicacion)) || '');
    }
    await recargar();
    toast('Guardada');
    if (data.editId == null) api.limpiar();
    else cerrarSheet();
    mostrar('lista');
  } catch {
    toast('No se pudo guardar');
  }
}

let formAnadir;
let formEditar;

function abrirEdicion(id) {
  const c = state.carreras.find((x) => x.id === id);
  if (!c || !formEditar) return;
  formEditar.rellenar(c);
  $('#sheet-titulo').textContent = 'Editar';
  $('#sheet').showModal();
  formEditar.form.querySelector('[data-f="nombre"]').focus();
}

function cerrarSheet() {
  const dlg = $('#sheet');
  if (dlg.open) dlg.close();
}

function svgBarras(barras) {
  if (!barras.length) return '';
  const n = barras.length;
  const padL = 2;
  const padR = 2;
  const padT = 20;
  const padB = 26;
  const slot = 24;
  const w = padL + padR + n * slot;
  const h = 188;
  const max = Math.max(...barras.map((b) => b.tri + b.du + b.resto), 1);
  const plotH = h - padT - padB;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const b = barras[i];
    const total = b.tri + b.du + b.resto;
    const x = padL + i * slot + 3;
    const bw = slot - 6;
    let y = padT + plotH;
    for (const [cls, val] of [['tri', b.tri], ['du', b.du], ['resto', b.resto]]) {
      if (!val) continue;
      const sh = (val / max) * plotH;
      y -= sh;
      parts.push(`<rect class="seg seg-${cls}" x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${Math.max(sh, 0).toFixed(1)}" rx="2"></rect>`);
    }
    const ty = Math.max(14, y - 6);
    parts.push(`<text class="bar-val" x="${x + bw / 2}" y="${ty.toFixed(1)}" text-anchor="middle">${total}</text>`);
    parts.push(`<text class="bar-year" x="${x + bw / 2}" y="${h - 8}" text-anchor="middle">${String(b.anio).slice(2)}</text>`);
  }
  const label = `Pruebas por año, de ${barras[0].anio} a ${barras[n - 1].anio}. Cada barra apila triatlón, duatlón y el resto.`;
  const chartMin = n > 16 ? `${n * 26}px` : '100%';
  return `<div class="chart-scroll" style="--chart-min:${chartMin}"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeHtml(label)}">${parts.join('')}</svg></div>
    <ul class="leyenda">
      <li><i class="seg-tri"></i> Triatlón</li>
      <li><i class="seg-du"></i> Duatlón</li>
      <li><i class="seg-resto"></i> Resto</li>
    </ul>`;
}

function pintarResumen() {
  const root = $('#resumen');
  const g = contar(state.carreras);
  const anios = porAnio(state.carreras);
  const filasDist = DISTANCIAS_TRI.map((nombre, i) => {
    const du = i < DISTANCIAS_DU.length ? g.du[i] : null;
    return `<tr><th scope="row">${nombre}</th><td>${g.tri[i]}</td><td>${du == null ? '—' : du}</td></tr>`;
  }).join('');
  const filasAnio = anios.map((y) => `<tr>
      <td><button type="button" class="year-btn" data-anio="${y.anio}" aria-expanded="false">${y.anio}</button></td>
      <td>${y.R}</td><td>${y.T}</td><td>${y.D}</td>
    </tr>
    <tr class="detalle" data-detalle="${y.anio}" hidden><td colspan="4">${escapeHtml(tupla(y.tri, y.du))}</td></tr>`).join('');
  const paises = new Map();
  let sinPais = 0;
  for (const c of state.carreras) {
    const code = paisCarrera(c);
    if (code) paises.set(code, (paises.get(code) || 0) + 1);
    else sinPais += 1;
  }
  const filasPais = [...paises.entries()]
    .sort((a, b) => b[1] - a[1] || PAISES[a[0]].localeCompare(PAISES[b[0]], 'es'))
    .map(([code, n]) => `<tr><th scope="row"><span class="pais-celda">${banderaHtml(code)}${escapeHtml(PAISES[code])}</span></th><td>${n}</td></tr>`)
    .join('') + (sinPais ? `<tr><th scope="row" class="falta">Sin país</th><td>${sinPais}</td></tr>` : '');
  // Tri/du with x2/x3 count several times in the distance table (as in Notes), once per type.
  const contadas = { 'Triatlón': g.T, 'Duatlón': g.D };
  const filasTipo = TIPOS.filter((t) => g.porTipo[t]).map((t) => {
    const extra = contadas[t] != null && contadas[t] !== g.porTipo[t]
      ? ` <span class="ayuda-inline">(${contadas[t]} contando x2/x3)</span>` : '';
    return `<tr><th scope="row">${escapeHtml(t)}</th><td>${g.porTipo[t]}${extra}</td></tr>`;
  }).join('');
  const multiples = state.carreras
    .filter((c) => (c.tipo === 'Triatlón' || c.tipo === 'Duatlón') && (c.repeticiones || 1) > 1)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
  const sinDistancia = state.carreras.filter((c) => (c.tipo === 'Triatlón' && !DISTANCIAS_TRI.includes(c.distancia))
    || (c.tipo === 'Duatlón' && !DISTANCIAS_DU.includes(c.distancia))).length;
  const notaDist = multiples.length || sinDistancia ? `<div class="nota-cuenta">
      <p>Aquí cada prueba con x2 o x3 en el nombre cuenta dos o tres veces, como en el resumen de Notas. Por eso el total es ${g.T} - ${g.D}, y en «Por tipo» hay ${g.porTipo['Triatlón'] || 0} triatlones y ${g.porTipo['Duatlón'] || 0} duatlones.${sinDistancia ? ` ${sinDistancia === 1 ? 'Hay 1 prueba' : `Hay ${sinDistancia} pruebas`} de triatlón o duatlón sin distancia que no ${sinDistancia === 1 ? 'aparece' : 'aparecen'} en la tabla.` : ''}</p>
      ${multiples.length ? `<details><summary>Ver ${multiples.length === 1 ? 'la prueba' : `las ${multiples.length} pruebas`} con x2/x3</summary><ul class="lista-multiples">${multiples.map((c) => `<li>${escapeHtml(c.fecha.split('-').reverse().join('/'))} · ${escapeHtml(c.nombre)} · ${escapeHtml(c.tipo)} ×${c.repeticiones}</li>`).join('')}</ul></details>` : ''}
    </div>` : '';
  root.innerHTML = `
    <p class="hero"><span class="hero-num">${g.R}</span><br><span class="hero-label">pruebas</span></p>
    <p class="hero-sub">Triatlones ${g.T} · Duatlones ${g.D}</p>
    <h3>Por año</h3>
    ${svgBarras(barrasAnio(state.carreras))}
    <p class="nota-cuenta">La cifra sobre cada barra es el número de pruebas. En la tabla, triatlones y duatlones con x2 o x3 cuentan varias veces, como en Notas.</p>
    <div class="tabla-wrap"><table>
      <thead><tr><th>Año</th><th>Pruebas</th><th>Triatlones</th><th>Duatlones</th></tr></thead>
      <tbody>${filasAnio || '<tr><td colspan="4">Sin datos</td></tr>'}</tbody>
    </table></div>
    <h3>Por distancia</h3>
    <div class="tabla-wrap"><table>
      <thead><tr><th>Distancia</th><th>Triatlón</th><th>Duatlón</th></tr></thead>
      <tbody>${filasDist}
        <tr class="total"><th scope="row">Total</th><td>${g.T}</td><td>${g.D}</td></tr>
      </tbody>
    </table></div>
    ${notaDist}
    <h3>Por tipo</h3>
    <div class="tabla-wrap"><table>
      <thead><tr><th>Tipo</th><th>Pruebas</th></tr></thead>
      <tbody>${filasTipo || '<tr><td colspan="2">Sin datos</td></tr>'}</tbody>
    </table></div>
    <h3>Por país</h3>
    <p class="nota-cuenta">${paises.size === 1 ? '1 país' : `${paises.size} países`}. Las pruebas en Euskal Herria llevan la ikurriña.</p>
    <div class="tabla-wrap"><table>
      <thead><tr><th>País</th><th>Pruebas</th></tr></thead>
      <tbody>${filasPais || '<tr><td colspan="2">Sin datos</td></tr>'}</tbody>
    </table></div>`;
}

let tabActual = 'lista';

function subirScroll() {
  const main = $('#contenido');
  if (!main) return;
  main.scrollTop = 0;
  requestAnimationFrame(() => {
    if (main.scrollTop !== 0) main.scrollTop = 0;
  });
}

function mostrar(tab) {
  const cambia = tab !== tabActual;
  for (const name of ['lista', 'anadir', 'resumen', 'datos']) {
    $(`#panel-${name}`).hidden = name !== tab;
    const btn = $(`#tab-${name}`);
    btn.setAttribute('aria-selected', name === tab ? 'true' : 'false');
  }
  tabActual = tab;
  if (tab === 'lista') pintarLista();
  if (tab === 'resumen') pintarResumen();
  if (tab === 'anadir') actualizarDatalist();
  // A new tab starts at the top. Saving an edit stays on Carreras and keeps the list offset.
  if (cambia) subirScroll();
}

function clasificarImportadas(parsed) {
  const indice = indiceGazetteer(gazActual());
  const vistos = new Map();
  const out = [];
  for (const y of parsed.anios) {
    for (const c of y.carreras) {
      const key = fold(c.nombre);
      const s = sugerir(c.nombre, c.segundos, {
        aprendido: state.aprendido,
        previa: vistos.get(key) || null,
        gazetteer: indice,
      });
      const rec = {
        fecha: c.fecha,
        anio: c.anio,
        nombre: c.nombre,
        nombreKey: s.nombreKey,
        ubicacion: s.ubicacion || '',
        pais: '',
        tipo: s.tipo,
        distancia: s.distancia,
        repeticiones: s.repeticiones,
        tiempo: c.tiempo || '',
        segundos: c.segundos,
        posicion: c.posicion || '',
        notas: c.notas || '',
        estado: c.estado,
        manualTipo: false,
        manualUbicacion: false,
      };
      vistos.set(rec.nombreKey, rec);
      out.push(rec);
    }
  }
  return out;
}

function pintarPreview(parsed, records) {
  const box = $('#preview');
  const por = parsed.anios.map((y) => {
    const n = y.carreras.length;
    let comp = 'sin resumen';
    if (y.resumen) {
      comp = y.resumen.R === n ? `R=${y.resumen.R} coincide` : `R=${y.resumen.R} distinto`;
    }
    return `<li>${y.anio}: ${n} <span class="${y.resumen && y.resumen.R !== n ? 'mal' : 'ok'}">${comp}</span></li>`;
  }).join('');
  const avisos = parsed.avisos.slice(0, 40).map((a) => {
    const et = a.tipo === 'fecha-invalida' ? 'Fecha no válida' : 'Línea no reconocida';
    return `<li class="aviso-linea">${et}, línea ${a.linea}: ${escapeHtml(a.texto)}</li>`;
  }).join('');
  const extra = parsed.avisos.length > 40 ? `<li>… y ${parsed.avisos.length - 40} más</li>` : '';
  box.hidden = false;
  box.innerHTML = `
    <p><strong>${records.length}</strong> carreras en ${parsed.anios.length} años.</p>
    <ul>${por}</ul>
    <p>Líneas ignoradas: ${parsed.ignoradas}.</p>
    <h3>Avisos</h3>
    ${parsed.avisos.length ? `<ul>${avisos}${extra}</ul>` : '<p>Ninguno.</p>'}
    <h3>Comprobación</h3>
    <p class="ayuda">Compara las carreras leídas con la R del resumen de cada año. Es solo informativo: esos contadores a veces están desactualizados.</p>`;
  $('#modo-import').hidden = false;
  state.preview = { records };
}

async function analizar() {
  const texto = $('#pegado').value;
  if (!texto.trim()) {
    toast('Pega un texto o elige un archivo');
    return;
  }
  const parsed = parseNotas(texto);
  const records = clasificarImportadas(parsed);
  pintarPreview(parsed, records);
}

async function guardarImport() {
  if (!state.preview) return;
  const modo = document.querySelector('input[name="modo"]:checked')?.value || 'fusionar';
  const records = state.preview.records;
  try {
    if (modo === 'reemplazar') {
      const ok = await confirmar('Se sustituirán todas las carreras guardadas por las de este texto. Lo aprendido y los lugares se conservan.', 'Reemplazar');
      if (!ok) return;
      await sustituirCarreras(records);
      toast(`Guardadas ${records.length} carreras`);
    } else {
      const res = fusionarListas(state.carreras, records);
      await insertarCarreras(res.nuevas);
      toast(res.anadidas ? `Añadidas ${res.anadidas}` : 'No hay carreras nuevas');
    }
    await recargar();
    mostrar('lista');
  } catch {
    toast('No se pudo guardar');
  }
}

function registrosExport() {
  return state.carreras.map((c) => ({
    ...c,
    dia: Number(c.fecha.slice(8, 10)),
    mes: Number(c.fecha.slice(5, 7)),
  }));
}

async function copiarNotas() {
  if (!state.carreras.length) {
    toast('No hay carreras');
    return;
  }
  const texto = generarNotas(registrosExport());
  const ok = await copiarTexto(texto);
  toast(ok ? 'Copiado' : 'No se pudo copiar');
}

async function copiarTexto(texto) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch { /* fallback */ }
  const ta = document.createElement('textarea');
  ta.value = texto;
  ta.setAttribute('readonly', '');
  ta.className = 'copiar-oculto';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

async function compartirNotas() {
  if (!state.carreras.length) {
    toast('No hay carreras');
    return;
  }
  const texto = generarNotas(registrosExport());
  if (!navigator.share) {
    toast('Este navegador no puede compartir');
    return;
  }
  try {
    await navigator.share({ title: 'Carreras', text: texto });
  } catch (err) {
    if (err?.name !== 'AbortError') toast('No se pudo compartir');
  }
}

function objetoCopia() {
  return {
    app: 'carreras',
    version: 1,
    exportado: new Date().toISOString(),
    carreras: state.carreras.map((c) => ({ ...c })),
    aprendido: [...state.aprendido.values()],
    lugares: state.lugares.map((nombre) => ({ nombre })),
  };
}

function descargar(nombre, texto, tipo) {
  const blob = new Blob([texto], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

function validarCopia(obj) {
  if (!obj || typeof obj !== 'object') return 'El archivo no es una copia válida';
  if (obj.app && obj.app !== 'carreras') return 'El archivo no es una copia de Carreras';
  if (!Array.isArray(obj.carreras) || !Array.isArray(obj.aprendido) || !Array.isArray(obj.lugares)) {
    return 'La copia no tiene la forma esperada';
  }
  for (const c of obj.carreras) {
    if (!c || typeof c.fecha !== 'string' || typeof c.nombre !== 'string' || typeof c.anio !== 'number') {
      return 'Hay una carrera incompleta en la copia';
    }
  }
  for (const a of obj.aprendido) {
    if (!a || typeof a.nombreKey !== 'string' || typeof a.tipo !== 'string') return 'Lo aprendido de la copia no es válido';
  }
  for (const l of obj.lugares) {
    if (!l || typeof l.nombre !== 'string') return 'Hay un lugar incompleto en la copia';
  }
  return '';
}

async function aplicarCopia(modo) {
  if (!state.copia) return;
  const { carreras, aprendido, lugares } = state.copia;
  try {
    if (modo === 'reemplazar') {
      const ok = await confirmar('Se sustituirán las carreras, lo aprendido y los lugares de este dispositivo.', 'Reemplazar');
      if (!ok) return;
      await volcarCopia({ carreras, aprendido, lugares });
    } else {
      const res = fusionarListas(state.carreras, carreras);
      await mezclarCopia({ carreras: res.nuevas, aprendido, lugares });
    }
    await recargar();
    state.copia = null;
    $('#restore-box').hidden = true;
    toast('Copia restaurada');
    mostrar('lista');
  } catch {
    toast('No se pudo restaurar');
  }
}

async function recargar() {
  const data = await leerTodo();
  state.carreras = data.carreras;
  state.aprendido = new Map(data.aprendido.map((a) => [a.nombreKey, a]));
  state.lugares = data.lugares.map((l) => l.nombre);
  state.paisLugar = new Map(data.lugares.filter((l) => l.pais && PAISES[l.pais]).map((l) => [claveLugar(l.nombre), l.pais]));
  formAnadir?.pintarPais();
  pintarCuenta();
  actualizarDatalist();
  if (!$('#panel-lista').hidden) pintarLista();
  if (!$('#panel-resumen').hidden) pintarResumen();
}

function prepararSheet() {
  const src = $('#form-anadir');
  const clone = src.cloneNode(true);
  clone.id = 'form-editar';
  clone.querySelectorAll('[id]').forEach((el) => { el.id = `e-${el.id}`; });
  clone.querySelectorAll('label[for]').forEach((el) => { el.htmlFor = `e-${el.htmlFor}`; });
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'btn peligro btn-borrar';
  borrar.textContent = 'Borrar';
  borrar.addEventListener('click', async () => {
    const id = formEditar?.editId;
    if (id == null) return;
    const ok = await confirmar('¿Borrar esta carrera?', 'Borrar');
    if (!ok) return;
    try {
      await borrarCarrera(id);
      await recargar();
      cerrarSheet();
      toast('Borrada');
    } catch {
      toast('No se pudo borrar');
    }
  });
  clone.appendChild(borrar);
  $('#sheet-cuerpo').appendChild(clone);
  formEditar = crearFormulario(clone);
}

let registro = null;

/**
 * Registers the service worker and keeps the app up to date: it checks for a new
 * version on start and whenever the app comes back to the foreground, and reloads
 * once when the new version takes over.
 */
function registrarSW() {
  if (!('serviceWorker' in navigator)) return;
  const habiaControlador = Boolean(navigator.serviceWorker.controller);
  let recargado = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaControlador || recargado) return;
    recargado = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        registro = reg;
        reg.update().catch(() => {});
      })
      .catch(() => {});
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') registro?.update().catch(() => {});
  });
}

async function buscarActualizacion() {
  if (!registro) {
    toast('No se puede comprobar ahora');
    return;
  }
  try {
    await registro.update();
    if (registro.installing || registro.waiting) toast('Actualizando…');
    else toast('Ya tienes la última versión');
  } catch {
    toast('Sin conexión');
  }
}

async function pedirPersistencia() {
  const el = $('#persistencia');
  try {
    const ya = await navigator.storage?.persisted?.();
    if (ya) {
      el.textContent = 'El almacenamiento de este dispositivo está marcado como persistente. Haz una copia de seguridad de vez en cuando.';
      return;
    }
    await navigator.storage?.persist?.();
    el.textContent = 'Haz una copia de seguridad de vez en cuando. Los datos solo viven en este dispositivo.';
  } catch {
    el.textContent = 'Haz una copia de seguridad de vez en cuando.';
  }
}

/** iOS Safari ignores user-scalable=no: block pinch here (double-tap is off via touch-action). */
function bloquearZoom() {
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  }
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1 || (typeof e.scale === 'number' && e.scale !== 1)) e.preventDefault();
  }, { passive: false });
}

function enganchar() {
  bloquearZoom();
  document.querySelectorAll('.tabs button').forEach((btn) => {
    btn.addEventListener('click', () => mostrar(btn.dataset.tab));
  });
  $('#q').addEventListener('input', () => {
    state.filtro = $('#q').value;
    $('#limpiar-q').hidden = !state.filtro;
    pintarLista();
  });
  $('#limpiar-q').addEventListener('click', () => {
    $('#q').value = '';
    state.filtro = '';
    $('#limpiar-q').hidden = true;
    pintarLista();
    $('#q').focus();
  });
  $('#lista').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-id]');
    if (!btn) return;
    abrirEdicion(Number(btn.dataset.id));
  });
  $('#sheet-cerrar').addEventListener('click', cerrarSheet);
  $('#analizar').addEventListener('click', analizar);
  $('#guardar-import').addEventListener('click', guardarImport);
  $('#pegado').addEventListener('input', () => {
    state.preview = null;
    $('#preview').hidden = true;
    $('#modo-import').hidden = true;
  });
  $('#fichero').addEventListener('change', () => {
    const file = $('#fichero').files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { $('#pegado').value = String(reader.result || ''); $('#pegado').dispatchEvent(new Event('input')); };
    reader.readAsText(file, 'UTF-8');
  });
  $('#actualizar').addEventListener('click', buscarActualizacion);
  $('#copiar').addEventListener('click', copiarNotas);
  $('#compartir').addEventListener('click', compartirNotas);
  $('#descargar').addEventListener('click', () => {
    descargar('carreras-copia.json', JSON.stringify(objetoCopia()), 'application/json');
  });
  $('#compartir-copia').addEventListener('click', async () => {
    const texto = JSON.stringify(objetoCopia());
    const file = new File([texto], 'carreras-copia.json', { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      try {
        await navigator.share({ files: [file], title: 'Copia de Carreras' });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    toast('Tu navegador no puede compartir el archivo. Usa Descargar.');
  });
  $('#restaurar').addEventListener('change', () => {
    const file = $('#restaurar').files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let obj;
      try { obj = JSON.parse(String(reader.result || '')); } catch { obj = null; }
      const error = validarCopia(obj);
      const box = $('#restore-box');
      box.hidden = false;
      if (error) {
        state.copia = null;
        box.innerHTML = `<p class="mal">${escapeHtml(error)}</p>`;
        return;
      }
      state.copia = obj;
      box.innerHTML = `<p>${obj.carreras.length} carreras en la copia.</p>
        <div class="fila-botones">
          <button type="button" class="btn" id="rest-fusion">Fusionar</button>
          <button type="button" class="btn primario" id="rest-reemp">Reemplazar todo</button>
        </div>`;
      $('#rest-fusion').addEventListener('click', () => aplicarCopia('fusionar'));
      $('#rest-reemp').addEventListener('click', () => aplicarCopia('reemplazar'));
    };
    reader.readAsText(file, 'UTF-8');
  });
  $('#borrar-todo').addEventListener('click', async () => {
    const ok = await confirmar('Se borrarán las carreras, lo aprendido y los lugares de este dispositivo.', 'Seguir');
    if (!ok) return;
    const ok2 = await confirmar('Confirmación final: esta acción no se puede deshacer.', 'Borrar todo');
    if (!ok2) return;
    try {
      await vaciarTodo();
      await recargar();
      toast('Datos borrados');
      mostrar('lista');
    } catch {
      toast('No se pudo borrar');
    }
  });
  $('#resumen').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.year-btn');
    if (!btn) return;
    const row = document.querySelector(`[data-detalle="${btn.dataset.anio}"]`);
    if (!row) return;
    const abierto = row.hidden;
    row.hidden = !abierto;
    btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
  document.addEventListener('focusin', (ev) => {
    const t = ev.target;
    if (!(t instanceof HTMLElement) || !t.matches('input, textarea, select')) return;
    const main = $('#contenido');
    const enDialogo = Boolean(t.closest('dialog'));
    const antes = main ? main.scrollTop : 0;
    setTimeout(() => {
      t.scrollIntoView({ block: enDialogo ? 'nearest' : 'center' });
      if (enDialogo && main) main.scrollTop = antes;
    }, 80);
  });
  window.addEventListener('carreras-db-blocked', () => {
    toast('Cierra otras pestañas de Carreras para poder guardar');
  });
  window.addEventListener('carreras-db-version', () => {
    toast('La base de datos cambió. Recarga la página.');
  });
}

async function main() {
  formAnadir = crearFormulario($('#form-anadir'));
  prepararSheet();
  enganchar();
  registrarSW();
  pedirPersistencia();
  try {
    await recargar();
  } catch {
    $('#lista').innerHTML = '<p class="vacio">No se pudo abrir el almacén local de este navegador.</p>';
  }
  mostrar('lista');
}

main();
