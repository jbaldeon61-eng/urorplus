const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s)),
  clip = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  packed = !!$('#embedded');
async function bytes(file) {
  if (packed) {
    const s = document.getElementById('bin-' + file).textContent;
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer;
    const b = atob(s);
    let t = new Uint8Array(b.length);
    for (let i = 0; i < t.length; i++) t[i] = b.charCodeAt(i);
    return t.buffer;
  }
  const r = await fetch('assets/' + file + '?v=1.6');
  if (!r.ok) throw Error('No se pudo cargar ' + file);
  return r.arrayBuffer();
}
const cache = new Map(),
  tasks = new Map(),
  pending = new Map(),
  mem = { gpu: 0, vol: 0 };
let decoder = null,
  serial = 0;
function initWorker() {
  try {
    let source = packed
      ? $('#decoder').textContent + '\n' + $('#decode').textContent
      : 'importScripts(' +
        ['decoder', 'decode']
          .map((n) => JSON.stringify(new URL('src/' + n + '.js?v=1.6', location.href).href))
          .join(',') +
        ')';
    const url = URL.createObjectURL(new Blob([source], { type: 'application/javascript' }));
    decoder = new Worker(url);
    URL.revokeObjectURL(url);
    decoder.onmessage = ({ data: d }) => {
      let m = pending.get(d.id);
      if (!m) return;
      pending.delete(d.id);
      d.error ? m.reject(Error(d.error)) : m.resolve(d);
    };
    decoder.onerror = () => {
      decoder.terminate();
      decoder = null;
      pending.forEach((m) => m.reject(Error('worker')));
      pending.clear();
    };
  } catch (e) {
    decoder = null;
  }
}
initWorker();
async function resource(key) {
  let info = INDEX[key],
    files = info ? info.chunks : [key + '.bin'];
  const parts = await Promise.all(files.map(bytes));
  let buffer = parts.length === 1 ? parts[0] : await new Blob(parts).arrayBuffer();
  if (info && info.bytes !== buffer.byteLength) throw Error('Verifica el tamaño de ' + key);
  if (decoder)
    try {
      return await new Promise((resolve, reject) => {
        const id = ++serial;
        pending.set(id, { resolve, reject });
        decoder.postMessage({ id, vol: !info, buffer }, [buffer]);
      });
    } catch (e) {
      if (!decoder) return resource(key);
      throw e;
    }
  return decodeAsset(buffer, !info);
}
function getAsset(key) {
  if (cache.has(key)) {
    cache.get(key).last = performance.now();
    return Promise.resolve(cache.get(key));
  }
  if (tasks.has(key)) return tasks.get(key);
  let job = resource(key)
    .then((d) => {
      if (contextLost) return;
      if (INDEX[key]) INDEX[key].strip = /Drag|Support/.test(key);
      if (INDEX[key])
        INDEX[key].origin =
          key.includes('Branch') || key.includes('Drag')
            ? 3
            : key.startsWith('aLink')
              ? 1
              : key.startsWith('aTwig')
                ? 2
                : 0;
      let item = d.volume
        ? { volume: new Uint8Array(d.volume), size: d.volume.byteLength }
        : upload(INDEX[key], d);
      item.last = performance.now();
      cache.set(key, item);
      if (item.volume) mem.vol += item.size;
      else mem.gpu += item.size;
      return item;
    })
    .finally(() => tasks.delete(key));
  tasks.set(key, job);
  return job;
}
function evict(keep) {
  for (let [k, m] of [...cache].sort((a, b) => a[1].last - b[1].last)) {
    if (keep.has(k)) continue;
    if (m.volume) mem.vol -= m.size;
    else if (mem.gpu > (lowMemory ? 82 : 174) * 1048576 || k[0] !== S.ed || k.endsWith('3')) {
      gl.deleteVertexArray(m.vao);
      gl.deleteBuffer(m.vertices);
      gl.deleteBuffer(m.indices);
      mem.gpu -= m.size;
    } else continue;
    cache.delete(k);
  }
}
