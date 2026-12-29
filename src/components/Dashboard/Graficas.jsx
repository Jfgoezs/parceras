import { Card, Col, Empty, Row, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { ESTADOS_OPORTUNIDAD, RIESGOS } from '../../../shared/dominio';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import './Graficas.css';

const MAX_COMUNAS = 7;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const Tarjeta = ({ titulo, nota, vacia, children }) => (
  <Card title={titulo} className="grafica-tarjeta">
    <div className="grafica-nota">{nota}</div>
    {vacia ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aún no hay datos" /> : children}
  </Card>
);

/** Barras horizontales de una sola serie. datos: [{ id, etiqueta, total, detalle }] */
const Barras = ({ datos }) => {
  const maximo = Math.max(...datos.map((d) => d.total), 1);
  return (
    <ul className="grafica barras">
      {datos.map(({ id, etiqueta, total, detalle }) => (
        <Tooltip key={id} title={detalle}>
          <li tabIndex={0}>
            <span>{etiqueta}</span>
            <span className="pista">
              {/* 85 %: deja sitio al número en la barra más larga */}
              <span className="marca" style={{ width: `${(total / maximo) * 85}%` }} />
              <span className="valor">{total}</span>
            </span>
          </li>
        </Tooltip>
      ))}
    </ul>
  );
};

const Columnas = ({ datos }) => {
  const maximo = Math.max(...datos.map((d) => d.total), 1);
  return (
    <ul className="grafica columnas">
      {datos.map(({ id, etiqueta, total, detalle }) => (
        <Tooltip key={id} title={detalle}>
          <li tabIndex={0}>
            <span className="valor">{total}</span>
            <span className="marca" style={{ height: `${(total / maximo) * 85}%` }} />
            <span className="mes">{etiqueta}</span>
          </li>
        </Tooltip>
      ))}
    </ul>
  );
};

/** Las comunas con más parceras; el resto se agrupa para que la suma siga siendo el total. */
export function agruparComunas(comunas, etiqueta) {
  const visibles = comunas.length > MAX_COMUNAS + 1 ? comunas.slice(0, MAX_COMUNAS) : comunas;
  const resto = comunas.slice(visibles.length);
  const filas = visibles.map((c) => ({ id: c.comuna ?? 'sin', etiqueta: etiqueta('comuna', c.comuna) ?? 'Sin comuna', total: c.total }));
  if (resto.length) filas.push({ id: 'otras', etiqueta: `Otras ${resto.length}`, total: resto.reduce((suma, c) => suma + c.total, 0) });
  return filas;
}

export const SeguimientosPorMes = ({ meses }) => (
  <Tarjeta titulo="Seguimientos por mes" nota="Últimos 6 meses. El mes actual aún está en curso." vacia={meses.every((m) => !m.total)}>
    <Columnas datos={meses.map(({ mes, total }) => {
      const fecha = dayjs(`${mes}-01`);
      return { id: mes, etiqueta: fecha.format('MMM').replace('.', ''), total, detalle: `${fecha.format('MMMM YYYY')}: ${plural(total, 'seguimiento', 'seguimientos')}` };
    })} />
  </Tarjeta>
);

const Graficas = ({ graficas }) => {
  const { etiqueta } = useDatosComunes();
  const { riesgos, comunas, estados } = graficas;
  return (
    <Row gutter={[24, 24]} style={{ marginBottom: '40px' }}>
      <Col xs={24} lg={8}>
        <Tarjeta titulo="Factores de riesgo" nota="Parceras con cada riesgo en los últimos 6 meses. Una parcera puede tener varios." vacia={!riesgos.length}>
          <Barras datos={riesgos.map(({ campo, total }) => {
            const nombre = RIESGOS.find((r) => r.campo === campo).etiqueta;
            return { id: campo, etiqueta: nombre, total, detalle: `${nombre}: ${plural(total, 'parcera', 'parceras')}` };
          })} />
        </Tarjeta>
      </Col>
      <Col xs={24} lg={8}>
        <Tarjeta titulo="Parceras por comuna" nota="Dónde viven las parceras activas en el programa." vacia={!comunas.length}>
          <Barras datos={agruparComunas(comunas, etiqueta).map((c) => ({ ...c, detalle: `${c.etiqueta}: ${plural(c.total, 'parcera', 'parceras')}` }))} />
        </Tarjeta>
      </Col>
      <Col xs={24} lg={8}>
        <Tarjeta titulo="Oportunidades por estado" nota="Todas las oportunidades registradas." vacia={!estados.length}>
          <Barras datos={ESTADOS_OPORTUNIDAD.map(({ codigo, etiqueta: nombre }) => {
            const total = estados.find((e) => e.estado === codigo)?.total ?? 0;
            return { id: codigo, etiqueta: nombre, total, detalle: `${nombre}: ${plural(total, 'oportunidad', 'oportunidades')}` };
          })} />
        </Tarjeta>
      </Col>
    </Row>
  );
};

export default Graficas;
