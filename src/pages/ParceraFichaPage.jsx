import { useEffect } from 'react';
import { ArrowLeftOutlined, CalendarOutlined, FilePdfOutlined, FileTextOutlined, GiftOutlined, UserAddOutlined, WarningOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Descriptions, Row, Space, Spin, Statistic, Tag, Timeline, Typography } from 'antd';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { PASOS, esVisible } from '../../shared/caracterizacion';
import { DIAS_SIN_SEGUIMIENTO, RIESGOS, etiquetaParcera } from '../../shared/dominio';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { useParceraSeleccionada } from '../hooks/useParceraSeleccionada';
import { caracterizacionAPI, oportunidadesAPI, seguimientosAPI } from '../services/api';

const { Text, Title } = Typography;
const fecha = (valor) => dayjs(valor).format('DD/MM/YYYY');
const riesgosDe = (seguimiento) => RIESGOS.filter((r) => seguimiento[r.campo]);

const cargar = async (documento) => {
  const [caracterizacion, seguimientos, oportunidades] = await Promise.all([
    caracterizacionAPI.getByParcera(documento).then((r) => r.data).catch((error) => {
      if (error.response?.status === 404) return null;
      throw error;
    }),
    seguimientosAPI.getByParcera(documento).then((r) => r.data),
    oportunidadesAPI.getByParcera(documento).then((r) => r.data),
  ]);
  return { caracterizacion, seguimientos, oportunidades };
};

/** Une registro, seguimientos y oportunidades en una sola historia, de lo más reciente a lo más antiguo. */
export function construirHistorial(parcera, seguimientos, oportunidades) {
  return [
    { id: 'registro', tipo: 'registro', fecha: dayjs(parcera.created_at).format('YYYY-MM-DD') },
    ...seguimientos.map((s) => ({ id: `s${s.id}`, tipo: 'seguimiento', fecha: s.fecha_acompanamiento, dato: s })),
    ...oportunidades.map((o) => ({ id: `o${o.id}`, tipo: 'oportunidad', fecha: o.fecha_registro, dato: o })),
    ...oportunidades.filter((o) => o.fecha_cierre).map((o) => ({ id: `c${o.id}`, tipo: 'cierre', fecha: o.fecha_cierre, dato: o })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

const Evento = ({ evento: { tipo, fecha: dia, dato } }) => {
  const { etiqueta } = useDatosComunes();
  const riesgos = tipo === 'seguimiento' ? riesgosDe(dato) : [];
  const titulo = { registro: 'Ingreso al programa', seguimiento: 'Seguimiento', oportunidad: 'Oportunidad registrada', cierre: 'Oportunidad cerrada' }[tipo];
  return (
    <div className="evento">
      <Text strong>{titulo}</Text> <Text type="secondary">· {fecha(dia)}</Text>
      {tipo === 'seguimiento' && (
        <>
          <div>{[dato.profesional_psicosocial, dato.duracion_minutos && `${dato.duracion_minutos} min`, dato.evidencias.length > 0 && `${dato.evidencias.length} evidencias`].filter(Boolean).join(' · ')}</div>
          {riesgos.map((r) => <Tag key={r.campo} color="red" icon={<WarningOutlined />}>{r.etiqueta}</Tag>)}
          {dato.familia_sin_comida_30dias && <Tag color="orange">Falta de comida en el hogar</Tag>}
          {dato.ninguna && <Tag color="green">Sin riesgos</Tag>}
        </>
      )}
      {(tipo === 'oportunidad' || tipo === 'cierre') && <div>{etiqueta('tipo_oportunidad', dato.tipo_oportunidad)}: {dato.descripcion}</div>}
    </div>
  );
};

const ICONOS = {
  registro: <UserAddOutlined style={{ color: 'var(--vino)' }} />,
  seguimiento: <CalendarOutlined style={{ color: 'var(--rosa)' }} />,
  oportunidad: <GiftOutlined style={{ color: '#b97a00' }} />,
  cierre: <GiftOutlined style={{ color: '#389e0d' }} />,
};

const Datos = ({ titulo, filas }) => {
  const visibles = filas.filter(([, valor]) => valor !== null && valor !== undefined && valor !== '');
  if (!visibles.length) return null;
  return (
    <Descriptions title={titulo} colon={false} column={{ xs: 1, md: 2 }} size="small" style={{ marginBottom: '24px' }} items={visibles.map(([label, valor]) => ({ key: label, label, children: valor }))} />
  );
};

const Caracterizacion = ({ valores }) => {
  const { etiqueta } = useDatosComunes();
  const mostrar = ({ nombre, tipo, catalogo }) => {
    const valor = valores[nombre];
    if (valor === null || valor === undefined) return null;
    if (tipo === 'si_no') return valor ? 'Sí' : 'No';
    if (tipo === 'fecha') return fecha(valor);
    if (tipo === 'multiple') return valor.map((v) => etiqueta(catalogo, v)).join(', ');
    return tipo === 'opcion' ? etiqueta(catalogo, valor) : valor;
  };
  // El primer paso repite los datos personales que ya muestra la ficha
  return PASOS.slice(1).map((paso) => (
    <Datos key={paso.titulo} titulo={paso.titulo} filas={paso.campos.filter((c) => esVisible(c, valores)).map((c) => [c.etiqueta, mostrar(c)])} />
  ));
};

const Ficha = ({ parcera, datos: { caracterizacion, seguimientos, oportunidades } }) => {
  const navigate = useNavigate();
  const { etiqueta } = useDatosComunes();
  const { documento, nombre_completo: nombre } = parcera;
  const estado = etiquetaParcera(parcera);
  const ultimo = seguimientos[0];
  const dias = ultimo && dayjs().startOf('day').diff(dayjs(ultimo.fecha_acompanamiento), 'day');
  const riesgos = ultimo ? riesgosDe(ultimo) : [];

  // El navegador usa el título como nombre del PDF
  useEffect(() => {
    const anterior = document.title;
    document.title = `Ficha - ${nombre}`;
    return () => { document.title = anterior; };
  }, [nombre]);

  const secciones = [['caracterizacion', 'Caracterización', <FileTextOutlined key="i" />], ['seguimientos', 'Seguimientos', <CalendarOutlined key="i" />], ['oportunidades', 'Oportunidades', <GiftOutlined key="i" />]];

  return (
    <div className="ficha">
      <Space wrap className="no-imprimir" style={{ marginBottom: '16px' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/parceras')}>Todas las parceras</Button>
        {secciones.map(([ruta, titulo, icono]) => <Button key={ruta} icon={icono} onClick={() => navigate(`/${ruta}/${documento}`)}>{titulo}</Button>)}
        <Button type="primary" icon={<FilePdfOutlined />} onClick={() => window.print()}>Exportar PDF</Button>
      </Space>

      <Title level={2} style={{ margin: 0 }}>{nombre}</Title>
      <Space wrap style={{ margin: '8px 0 24px' }}>
        <Tag color={estado.color}>{estado.texto}</Tag>
        {parcera.archivada_at && <Tag>Archivada</Tag>}
        <Text type="secondary">{[`Documento ${documento}`, parcera.edad != null && `${parcera.edad} años`, etiqueta('comuna', parcera.comuna), `Psicólogo: ${parcera.psicologo_nombre}`].filter(Boolean).join(' · ')}</Text>
        <Text type="secondary" className="solo-imprimir">Generada el {dayjs().format('DD/MM/YYYY')}</Text>
      </Space>

      {riesgos.length > 0 && <Alert type="error" showIcon style={{ marginBottom: '16px' }} title="Riesgos en su último seguimiento" description={riesgos.map((r) => r.etiqueta).join(', ')} />}
      {(!ultimo || dias > DIAS_SIN_SEGUIMIENTO) && <Alert type="warning" showIcon style={{ marginBottom: '16px' }} title={ultimo ? `Lleva ${dias} días sin seguimiento` : 'Aún no tiene seguimientos'} />}

      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={12} md={6}><Statistic title="Seguimientos" value={seguimientos.length} /></Col>
        <Col xs={12} md={6}><Statistic title="Último seguimiento" value={ultimo ? fecha(ultimo.fecha_acompanamiento) : 'Ninguno'} /></Col>
        <Col xs={12} md={6}><Statistic title="Oportunidades activas" value={oportunidades.filter((o) => o.estado !== 'cerrada').length} /></Col>
        <Col xs={12} md={6}><Statistic title="Caracterización" value={caracterizacion ? 'Registrada' : 'Pendiente'} /></Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card title="Información">
            <Datos titulo="Datos personales" filas={[
              ['Tipo de documento', etiqueta('tipo_documento', parcera.tipo_documento)],
              ['Fecha de nacimiento', parcera.fecha_nacimiento && fecha(parcera.fecha_nacimiento)],
              ['Género', etiqueta('genero', parcera.genero)],
              ['Nacionalidad', etiqueta('nacionalidad', parcera.nacionalidad)],
              ['Teléfono', parcera.telefono],
              ['Teléfono de emergencia', parcera.telefono_emergencia],
              ['Correo', parcera.correo],
              ['Dirección', parcera.direccion],
              ['Barrio', parcera.barrio],
              ['Sector', parcera.sector],
              ['Número de hijos', parcera.numero_hijos],
              ['Escolaridad', etiqueta('escolaridad', parcera.escolaridad)],
              ['Parcera referente', parcera.parcera_referente],
              ['Emprendimiento', parcera.emprendimiento],
              ['Oportunidad acercada', parcera.oportunidad_acercada],
            ]} />
            {caracterizacion ? <Caracterizacion valores={caracterizacion} /> : <Text type="secondary">Aún no tiene caracterización.</Text>}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Línea de tiempo">
            <Timeline items={construirHistorial(parcera, seguimientos, oportunidades).map((e) => ({ key: e.id, icon: ICONOS[e.tipo], content: <Evento evento={e} /> }))} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

const ParceraFichaPage = () => {
  const { parcera, datos } = useParceraSeleccionada('parceras', cargar);
  if (!parcera) return <div className="loading-container"><Spin size="large" /></div>;
  return <Ficha parcera={parcera} datos={datos} />;
};

export default ParceraFichaPage;
