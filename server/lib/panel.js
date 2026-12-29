import { DIAS_SIN_SEGUIMIENTO, RIESGOS } from '../../shared/dominio.js';

const DIA = 86_400_000;
const MESES = 6;
const aDia = (fecha) => fecha.toISOString().slice(0, 10);
const diasEntre = (desde, hasta) => Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA);
const riesgosDe = (seguimiento) => RIESGOS.filter((r) => seguimiento?.[r.campo]).map((r) => r.campo);

/** Primer día del mes más antiguo que muestra la gráfica. */
export function inicioDePanel(hoy) {
  const [anio, mes] = hoy.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - MESES, 1));
}

/** Seguimientos de cada mes, incluidos los meses en cero. */
export function porMes(seguimientos, hoy) {
  const inicio = inicioDePanel(hoy);
  const meses = Array.from({ length: MESES }, (_, i) => new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + i, 1)).toISOString().slice(0, 7));
  return meses.map((mes) => ({ mes, total: seguimientos.filter((s) => aDia(s.fecha_acompanamiento).startsWith(mes)).length }));
}

/** Parceras distintas en las que se registró cada riesgo, de mayor a menor. */
export const porRiesgo = (seguimientos) =>
  RIESGOS.map(({ campo }) => ({ campo, total: new Set(seguimientos.filter((s) => s[campo]).map((s) => s.parcera_documento)).size }))
    .filter((r) => r.total)
    .sort((a, b) => b.total - a.total);

/**
 * Parceras que requieren atención: su último seguimiento registró riesgos o llevan demasiado tiempo sin uno.
 * Primero las de más riesgos y, a igualdad, las que más tiempo llevan esperando.
 */
export function alertas(parceras, ultimos, hoy) {
  const ultimoDe = new Map(ultimos.map((s) => [s.parcera_documento, s]));
  return parceras
    .map(({ documento, nombre_completo, comuna, created_at }) => {
      const ultimo = ultimoDe.get(documento);
      return { documento, nombre_completo, comuna, riesgos: riesgosDe(ultimo), dias: diasEntre(aDia(ultimo?.fecha_acompanamiento ?? created_at), hoy), sin_seguimientos: !ultimo };
    })
    .filter((a) => a.riesgos.length || a.dias > DIAS_SIN_SEGUIMIENTO)
    .sort((a, b) => b.riesgos.length - a.riesgos.length || b.dias - a.dias);
}
