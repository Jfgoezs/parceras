import { Empty } from 'antd';
import dayjs from 'dayjs';
import { ESTADOS_OPORTUNIDAD, RIESGOS } from '../../../shared/dominio';
import { useDatosComunes } from '../../hooks/useDatosComunes';

const MAX_COMUNAS = 7;
const COLOR_ESTADO = { pendiente: 'var(--ambar)', en_proceso: 'var(--rosa)', cerrada: 'var(--vino)' };
const mesCorto = (mes) => dayjs(`${mes}-01`).format('MMM').replace('.', '');

const Tarjeta = ({ titulo, nota, vacia, children }) => (
  <section className="tarjeta">
    <h2>{titulo}</h2>
    <p className="nota">{nota}</p>
    {vacia ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aún no hay datos" /> : children}
  </section>
);

/** Las comunas con más parceras; el resto se agrupa para que la suma siga siendo el total. */
export function agruparComunas(comunas, etiqueta) {
  const visibles = comunas.length > MAX_COMUNAS + 1 ? comunas.slice(0, MAX_COMUNAS) : comunas;
  const resto = comunas.slice(visibles.length);
  const filas = visibles.map((c) => ({ id: c.comuna ?? 'sin', etiqueta: etiqueta('comuna', c.comuna) ?? 'Sin comuna', total: c.total }));
  if (resto.length) filas.push({ id: 'otras', etiqueta: `Otras ${resto.length}`, total: resto.reduce((suma, c) => suma + c.total, 0) });
  return filas;
}

export const SeguimientosPorMes = ({ meses }) => {
  const maximo = Math.max(...meses.map((m) => m.total), 1);
  return (
    <Tarjeta titulo="Seguimientos por mes" nota="El mes rayado aún está en curso." vacia={meses.every((m) => !m.total)}>
      <ul className="grafica columnas">
        {meses.map(({ mes, total }) => (
          <li key={mes}>
            <span className="valor">{total}</span>
            <span className="marca" style={{ height: `${(total / maximo) * 85}%` }} />
            <span className="mes">{mesCorto(mes)}</span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  );
};

/** Cuántas parceras registraron cada riesgo en cada mes: cuanto más intenso el color, más casos. */
export const MapaRiesgos = ({ riesgos, meses }) => {
  const maximo = Math.max(...riesgos.flatMap((r) => r.meses), 1);
  return (
    <Tarjeta titulo="Factores de riesgo" nota="Parceras con cada riesgo, mes a mes. Una parcera puede tener varios." vacia={!riesgos.length}>
      <div className="mapa">
        <table>
          <thead><tr><td />{meses.map(({ mes }) => <th key={mes} scope="col">{mesCorto(mes)}</th>)}</tr></thead>
          <tbody>
            {riesgos.map(({ campo, meses: totales }) => (
              <tr key={campo}>
                <th scope="row">{RIESGOS.find((r) => r.campo === campo).etiqueta}</th>
                {totales.map((total, i) => (
                  <td key={meses[i].mes} style={{ background: `color-mix(in oklab, var(--rosa) ${Math.round((total / maximo) * 100)}%, var(--crema))` }}>{total}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Tarjeta>
  );
};

export const Comunas = ({ comunas }) => {
  const { etiqueta } = useDatosComunes();
  const filas = agruparComunas(comunas, etiqueta);
  const maximo = Math.max(...filas.map((f) => f.total), 1);
  return (
    <Tarjeta titulo="Parceras por comuna" nota="Dónde viven las parceras activas." vacia={!comunas.length}>
      <ul className="grafica barras">
        {filas.map(({ id, etiqueta: nombre, total }) => (
          <li key={id}>
            <span>{nombre}</span>
            {/* 85 %: deja sitio al número en la barra más larga */}
            <span className="pista"><span className="marca" style={{ width: `${(total / maximo) * 85}%` }} /><span className="valor">{total}</span></span>
          </li>
        ))}
      </ul>
    </Tarjeta>
  );
};

export const Oportunidades = ({ estados }) => {
  const filas = ESTADOS_OPORTUNIDAD.map(({ codigo, etiqueta }) => ({ codigo, etiqueta, total: estados.find((e) => e.estado === codigo)?.total ?? 0 }));
  return (
    <Tarjeta titulo="Oportunidades" nota="Estudio, trabajo y otras, según su estado." vacia={!estados.length}>
      <div className="reparto" aria-hidden="true">
        {filas.filter((f) => f.total).map((f) => <span key={f.codigo} style={{ flex: f.total, background: COLOR_ESTADO[f.codigo] }} />)}
      </div>
      <ul className="leyenda">
        {filas.map((f) => <li key={f.codigo}><i style={{ background: COLOR_ESTADO[f.codigo] }} /><strong>{f.total}</strong> {f.etiqueta}</li>)}
      </ul>
    </Tarjeta>
  );
};
