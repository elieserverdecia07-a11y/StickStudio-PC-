(() => {
  let dbp = null;
  const abrir = () => dbp || (dbp = new Promise((ok, mal) => {
    const r = indexedDB.open('stickstudio', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('imagenes'); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  }));
  const tx = async (modo, fn) => {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const t = db.transaction('imagenes', modo);
      const r = fn(t.objectStore('imagenes'));
      t.oncomplete = () => ok(r ? r.result : undefined);
      t.onerror = () => mal(t.error);
      t.onabort = () => mal(t.error);
    });
  };
  const clave = (pid, cod) => String(pid) + ':' + cod;

  window.StickDB = {
    guardar: (pid, cod, blob) => tx('readwrite', s => s.put(blob, clave(pid, cod))),
    leer: (pid, cod) => tx('readonly', s => s.get(clave(pid, cod))),
    claves: async pid => {
      const todas = await tx('readonly', s => s.getAllKeys());
      const pre = String(pid) + ':';
      return new Set((todas || []).filter(k => String(k).startsWith(pre)).map(k => String(k).slice(pre.length)));
    },
    borrarProyecto: pid => tx('readwrite', s => s.delete(IDBKeyRange.bound(String(pid) + ':', String(pid) + ':\uffff')))
  };
})();
