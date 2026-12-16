/** IndexedDB `carreras` version 1. All writes run inside a transaction. */

const DB_NAME = 'carreras';
const DB_VERSION = 1;

function pedido(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function transaccion(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('transacción abortada'));
  });
}

let db = null;
let abriendo = null;

export function abrir() {
  if (db) return Promise.resolve(db);
  if (abriendo) return abriendo;
  abriendo = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const base = req.result;
      if (!base.objectStoreNames.contains('carreras')) {
        const store = base.createObjectStore('carreras', { keyPath: 'id', autoIncrement: true });
        store.createIndex('fecha', 'fecha', { unique: false });
        store.createIndex('anio', 'anio', { unique: false });
        store.createIndex('nombreKey', 'nombreKey', { unique: false });
      }
      if (!base.objectStoreNames.contains('aprendido')) {
        base.createObjectStore('aprendido', { keyPath: 'nombreKey' });
      }
      if (!base.objectStoreNames.contains('lugares')) {
        base.createObjectStore('lugares', { keyPath: 'nombre' });
      }
    };
    req.onsuccess = () => {
      db = req.result;
      db.onversionchange = () => {
        db.close();
        db = null;
        abriendo = null;
        window.dispatchEvent(new Event('carreras-db-version'));
      };
      resolve(db);
    };
    req.onerror = () => {
      abriendo = null;
      reject(req.error);
    };
    req.onblocked = () => {
      window.dispatchEvent(new Event('carreras-db-blocked'));
    };
  });
  return abriendo;
}

function sinId(c) {
  const row = { ...c };
  delete row.id;
  return row;
}

export async function leerTodo() {
  const base = await abrir();
  const tx = base.transaction(['carreras', 'aprendido', 'lugares'], 'readonly');
  const carrerasP = pedido(tx.objectStore('carreras').getAll());
  const aprendidoP = pedido(tx.objectStore('aprendido').getAll());
  const lugaresP = pedido(tx.objectStore('lugares').getAll());
  const hecho = transaccion(tx);
  const [carreras, aprendido, lugares] = await Promise.all([carrerasP, aprendidoP, lugaresP]);
  await hecho;
  return { carreras, aprendido, lugares };
}

export async function guardarCarrera(c) {
  const base = await abrir();
  const tx = base.transaction('carreras', 'readwrite');
  const store = tx.objectStore('carreras');
  const req = c.id == null ? store.add(sinId(c)) : store.put(c);
  const idP = pedido(req);
  const hecho = transaccion(tx);
  const id = await idP;
  await hecho;
  return id;
}

export async function borrarCarrera(id) {
  const base = await abrir();
  const tx = base.transaction('carreras', 'readwrite');
  const idP = pedido(tx.objectStore('carreras').delete(id));
  const hecho = transaccion(tx);
  await idP;
  await hecho;
}

export async function insertarCarreras(lista) {
  const base = await abrir();
  const tx = base.transaction('carreras', 'readwrite');
  const store = tx.objectStore('carreras');
  for (const c of lista) store.add(sinId(c));
  await transaccion(tx);
}

export async function sustituirCarreras(lista) {
  const base = await abrir();
  const tx = base.transaction('carreras', 'readwrite');
  const store = tx.objectStore('carreras');
  store.clear();
  for (const c of lista) store.add(sinId(c));
  await transaccion(tx);
}

export async function guardarAprendido(fila) {
  const base = await abrir();
  const tx = base.transaction('aprendido', 'readwrite');
  const idP = pedido(tx.objectStore('aprendido').put(fila));
  const hecho = transaccion(tx);
  await idP;
  await hecho;
}

export async function guardarLugar(nombre, pais = '') {
  const base = await abrir();
  const tx = base.transaction('lugares', 'readwrite');
  const idP = pedido(tx.objectStore('lugares').put(pais ? { nombre, pais } : { nombre }));
  const hecho = transaccion(tx);
  await idP;
  await hecho;
}

export async function vaciarTodo() {
  const base = await abrir();
  const tx = base.transaction(['carreras', 'aprendido', 'lugares'], 'readwrite');
  tx.objectStore('carreras').clear();
  tx.objectStore('aprendido').clear();
  tx.objectStore('lugares').clear();
  await transaccion(tx);
}

export async function volcarCopia({ carreras, aprendido, lugares }) {
  const base = await abrir();
  const tx = base.transaction(['carreras', 'aprendido', 'lugares'], 'readwrite');
  tx.objectStore('carreras').clear();
  tx.objectStore('aprendido').clear();
  tx.objectStore('lugares').clear();
  for (const c of carreras) tx.objectStore('carreras').add(sinId(c));
  for (const a of aprendido) tx.objectStore('aprendido').put(a);
  for (const l of lugares) tx.objectStore('lugares').put(l);
  await transaccion(tx);
}

export async function mezclarCopia({ carreras, aprendido, lugares }) {
  const base = await abrir();
  const tx = base.transaction(['carreras', 'aprendido', 'lugares'], 'readwrite');
  for (const c of carreras) tx.objectStore('carreras').add(sinId(c));
  for (const a of aprendido) tx.objectStore('aprendido').put(a);
  for (const l of lugares) tx.objectStore('lugares').put(l);
  await transaccion(tx);
}
