import { Descriptions, Drawer } from 'antd';
import dayjs from 'dayjs';
import { useDatosComunes } from '../../hooks/useDatosComunes';

const ParceraDetail = ({ parcera, onClose }) => {
  const { etiqueta } = useDatosComunes();
  const catalogo = (nombre) => etiqueta(nombre, parcera[nombre]);
  const filas = parcera && [
    ['Tipo de documento', catalogo('tipo_documento')],
    ['Documento', parcera.documento],
    ['Fecha de nacimiento', parcera.fecha_nacimiento && dayjs(parcera.fecha_nacimiento).format('DD/MM/YYYY')],
    ['Edad', parcera.edad],
    ['Género', catalogo('genero')],
    ['Nacionalidad', catalogo('nacionalidad')],
    ['Teléfono', parcera.telefono],
    ['Teléfono de emergencia', parcera.telefono_emergencia],
    ['Correo', parcera.correo],
    ['Dirección', parcera.direccion],
    ['Barrio', parcera.barrio],
    ['Comuna', catalogo('comuna')],
    ['Sector', parcera.sector],
    ['Número de hijos', parcera.numero_hijos],
    ['Escolaridad', catalogo('escolaridad')],
    ['Parcera referente', parcera.parcera_referente],
    ['Emprendimiento', parcera.emprendimiento],
    ['Oportunidad acercada', parcera.oportunidad_acercada],
    ['Psicólogo', parcera.psicologo_nombre],
  ];
  return (
    <Drawer title={parcera?.nombre_completo} open={!!parcera} onClose={onClose} size="large">
      {filas && <Descriptions column={1} bordered size="small" items={filas.map(([label, valor]) => ({ key: label, label, children: valor ?? '—' }))} />}
    </Drawer>
  );
};

export default ParceraDetail;
