import { useState } from 'react';
import { WarningOutlined } from '@ant-design/icons';
import { Button, Empty } from 'antd';
import { Link } from 'react-router-dom';
import { DIAS_SIN_SEGUIMIENTO, RIESGOS } from '../../../shared/dominio';

const VISIBLES = 8;
const dias = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;
const iniciales = (nombre) => nombre.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const etiquetaRiesgo = (campo) => RIESGOS.find((r) => r.campo === campo).etiqueta;

export const FILTROS = {
  todas: { titulo: 'Requieren atención', cumple: () => true },
  riesgos: { titulo: 'Con riesgos en su último seguimiento', cumple: (a) => a.riesgos.length > 0 },
  vencidas: { titulo: `Más de ${DIAS_SIN_SEGUIMIENTO} días sin seguimiento`, cumple: (a) => a.dias > DIAS_SIN_SEGUIMIENTO },
};

/** Cifra principal del panel. Cada botón filtra la lista de abajo. */
export const Destacado = ({ alertas, filtro, onFiltrar }) => {
  const contar = (clave) => alertas.filter(FILTROS[clave].cumple).length;
  const boton = (clave, texto) => (
    <li><button type="button" aria-pressed={filtro === clave} onClick={() => onFiltrar(filtro === clave ? 'todas' : clave)}>{contar(clave)} {texto}</button></li>
  );
  return (
    <section className="destacado">
      <h1>
        {alertas.length > 0 && <span>{alertas.length}</span>}
        {alertas.length === 0 ? 'Todas las parceras están al día' : alertas.length === 1 ? 'parcera requiere atención' : 'parceras requieren atención'}
      </h1>
      {alertas.length > 0 && <ul>{boton('riesgos', 'con riesgos')}{boton('vencidas', 'sin seguimiento reciente')}</ul>}
    </section>
  );
};

const Alertas = ({ alertas, filtro }) => {
  const [todas, setTodas] = useState(false);
  const { titulo, cumple } = FILTROS[filtro];
  const filtradas = alertas.filter(cumple);
  return (
    <section className="tarjeta">
      <h2>{titulo}</h2>
      <p className="nota">Primero quienes tienen más riesgos y llevan más tiempo esperando.</p>
      {filtradas.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No hay parceras en esta lista" />}
      <ul className="alertas">
        {(todas ? filtradas : filtradas.slice(0, VISIBLES)).map(({ documento, nombre_completo: nombre, riesgos, dias: n, sin_seguimientos: sinSeguimientos }) => (
          <li key={documento}>
            <Link to={`/parceras/${documento}`}>
              <span className="iniciales" aria-hidden="true">{iniciales(nombre)}</span>
              <span className="datos">
                <strong>{nombre}</strong>
                {riesgos.length > 0 && <div className="riesgos"><WarningOutlined /> {riesgos.map(etiquetaRiesgo).join(', ')}</div>}
              </span>
              <span className={n > DIAS_SIN_SEGUIMIENTO ? 'plazo vencido' : 'plazo'}>
                {sinSeguimientos ? `Sin seguimientos, ${dias(n)}` : n === 0 ? 'Seguimiento hoy' : `Hace ${dias(n)}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {filtradas.length > VISIBLES && <Button style={{ marginTop: '0.75rem' }} onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver las ${filtradas.length}`}</Button>}
    </section>
  );
};

export default Alertas;
