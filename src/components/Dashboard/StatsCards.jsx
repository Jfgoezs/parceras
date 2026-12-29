import { Link } from 'react-router-dom';

const StatsCards = ({ stats: { parceras, caracterizaciones, seguimientos, oportunidades } }) => {
  const faltan = parceras - caracterizaciones;
  const tarjetas = [
    ['/parceras', parceras, 'Parceras', 'activas en el programa'],
    ['/caracterizacion', caracterizaciones, 'Caracterizaciones', faltan > 0 ? `${faltan} por completar` : 'todas completas'],
    ['/seguimientos', seguimientos, 'Seguimientos', 'en total'],
    ['/oportunidades', oportunidades, 'Oportunidades', 'abiertas'],
  ];
  return (
    <nav className="cifras" aria-label="Resumen">
      {tarjetas.map(([ruta, valor, titulo, detalle]) => (
        <Link key={ruta} to={ruta}><strong>{valor}</strong><span>{titulo}<small>{detalle}</small></span></Link>
      ))}
    </nav>
  );
};

export default StatsCards;
