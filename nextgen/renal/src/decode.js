async function decodeAsset(buffer, vol) {
  const raw = await new Response(
    new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip')),
  ).arrayBuffer();
  if (vol) return { volume: raw };
  const [nv, count, vs, is] = new Uint32Array(raw, 0, 4);
  if (!nv || count % 3 || raw.byteLength !== 16 + vs + is) throw Error('Bloque incompleto');
  await MeshoptDecoder.ready;
  const v = new Uint8Array(nv * 12),
    idx = new Uint8Array(count * (nv > 65535 ? 4 : 2));
  MeshoptDecoder.decodeVertexBuffer(v, nv, 12, new Uint8Array(raw, 16, vs));
  MeshoptDecoder.decodeIndexBuffer(idx, count, nv > 65535 ? 4 : 2, new Uint8Array(raw, 16 + vs, is));
  return { v: v.buffer, idx: idx.buffer };
}
if (typeof document === 'undefined')
  self.onmessage = async ({ data }) => {
    try {
      const out = await decodeAsset(data.buffer, data.vol);
      self.postMessage({ id: data.id, ...out }, Object.values(out));
    } catch (e) {
      self.postMessage({ id: data.id, error: e.message });
    }
  };
