/**
 * Clasifica el resultado de ejecutar `<engram> version` para decidir si hay que instalarlo.
 * Distingue "no existe" de "existe pero no ejecuta": una política de Windows (Smart App Control)
 * rechaza el .exe de forma intermitente y reinstalarlo solo cambia su hash y lo deja sin reputación.
 * @param {{error?: {code?: string}, status: number|null, stdout?: string}} r Resultado de spawnSync.
 * @param {number} minMajor Versión mayor mínima aceptada.
 * @returns {'ok'|'old'|'missing'|'blocked'} `missing` solo si el ejecutable no se encuentra; `blocked`
 *   si se encuentra pero falla, agota el plazo o sale con error; `old` si ejecuta y es de una línea anterior.
 */
export function classifyProbe(r, minMajor) {
  if (r.error?.code === 'ENOENT') return 'missing';
  if (r.error || r.status !== 0) return 'blocked';
  const major = Number(r.stdout?.match(/(\d+)\.\d+\.\d+/)?.[1]);
  return Number.isNaN(major) || major >= minMajor ? 'ok' : 'old';
}
