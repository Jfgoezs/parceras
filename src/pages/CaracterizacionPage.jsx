import { useEffect, useMemo, useState } from 'react';
import { SaveOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Checkbox, Col, DatePicker, Form, Input, InputNumber, Radio, Row, Select, Space, Steps, Tag, message } from 'antd';
import dayjs from 'dayjs';
import { CAMPOS, PASOS, aplicarExclusivos, esVisible } from '../../shared/caracterizacion';
import PaginaParcera from '../components/Shared/PaginaParcera';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { useParceraSeleccionada } from '../hooks/useParceraSeleccionada';
import { caracterizacionAPI, mensajeError } from '../services/api';

/** Solo un 404 significa "aún no existe"; cualquier otro error debe verse para no sobrescribir datos. */
const cargarCaracterizacion = (documento) =>
  caracterizacionAPI.getByParcera(documento).then((r) => r.data).catch((error) => {
    if (error.response?.status === 404) return null;
    throw error;
  });

function valoresIniciales(parcera, guardada) {
  const nombres = parcera.nombre_completo.split(/\s+/);
  const origen = guardada ?? {
    profesional_encargada: parcera.psicologo_nombre,
    tipo_documento: parcera.tipo_documento,
    numero_documento: parcera.documento,
    primer_nombre: nombres[0],
    primer_apellido: nombres.length === 2 ? nombres[1] : undefined,
    ...Object.fromEntries(['fecha_nacimiento', 'telefono', 'telefono_emergencia', 'correo', 'nacionalidad', 'direccion', 'barrio', 'comuna'].map((c) => [c, parcera[c]])),
    ...(parcera.numero_hijos > 0 && { tiene_hijos: true, numero_hijos: parcera.numero_hijos }),
  };
  return Object.fromEntries(CAMPOS.map(({ nombre, tipo }) => {
    const valor = origen[nombre] ?? undefined;
    return [nombre, tipo === 'fecha' && valor ? dayjs(valor) : valor];
  }));
}

const paraEnviar = (valores) =>
  Object.fromEntries(CAMPOS.filter((c) => c.nombre in valores).map(({ nombre, tipo }) => {
    const valor = valores[nombre];
    if (tipo === 'multiple') return [nombre, valor ?? []];
    return [nombre, tipo === 'fecha' && valor ? valor.format('YYYY-MM-DD') : (valor ?? null)];
  }));

const Multiple = ({ value = [], onChange, options, exclusivos, id }) => (
  <Checkbox.Group id={id} value={value} onChange={(nuevos) => {
    // antd ordena por opciones; se reconstruye el orden de selección para saber cuál fue la última
    const agregados = nuevos.filter((v) => !value.includes(v));
    onChange(aplicarExclusivos([...nuevos.filter((v) => value.includes(v)), ...agregados], agregados.length ? exclusivos : []));
  }}>
    <Row gutter={[16, 8]} style={{ width: '100%' }}>
      {options.map((o) => <Col xs={24} sm={12} lg={8} key={o.value}><Checkbox value={o.value}>{o.label}</Checkbox></Col>)}
    </Row>
  </Checkbox.Group>
);

function Campo({ campo, guardado }) {
  const { opciones, opcionesProfesional } = useDatosComunes();
  const { nombre, tipo, etiqueta, ayuda, requerido, correo, patron, max, min, catalogo, exclusivos } = campo;
  const selector = { allowClear: !requerido, showSearch: { optionFilterProp: 'label' }, placeholder: 'Selecciona una opción' };
  const control = {
    texto: () => <Input maxLength={max} />,
    numero: () => <InputNumber min={min} max={max} precision={0} style={{ width: '100%' }} />,
    fecha: () => <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabledDate={(d) => d.isAfter(dayjs())} />,
    si_no: () => <Radio.Group options={[{ value: true, label: 'Sí' }, { value: false, label: 'No' }]} />,
    opcion: () => <Select {...selector} options={opciones(catalogo, guardado)} />,
    profesional: () => <Select {...selector} options={opcionesProfesional(guardado)} />,
    multiple: () => <Multiple options={opciones(catalogo, guardado)} exclusivos={exclusivos} />,
  }[tipo]();
  const rules = [
    requerido && { required: true, message: 'Este campo es requerido' },
    correo && { type: 'email', message: 'Correo no válido' },
    patron && { pattern: patron, message: ayuda },
  ].filter(Boolean);

  return (
    <Col xs={24} md={campo.ancho ? 24 : 12}>
      <Form.Item name={nombre} label={etiqueta} extra={ayuda} rules={rules}>{control}</Form.Item>
    </Col>
  );
}

export function CaracterizacionForm({ parcera, guardada, onSaved }) {
  const [form] = Form.useForm();
  const [paso, setPaso] = useState(0);
  const [saving, setSaving] = useState(false);
  const iniciales = useMemo(() => valoresIniciales(parcera, guardada), [parcera, guardada]);
  const valores = Form.useWatch([], form) ?? iniciales;

  useEffect(() => {
    form.resetFields();
  }, [form, iniciales]);

  const onFinish = async (respuestas) => {
    setSaving(true);
    try {
      await caracterizacionAPI.save(parcera.documento, paraEnviar(respuestas));
      message.success('Caracterización guardada exitosamente');
      onSaved();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar la caracterización'));
    } finally {
      setSaving(false);
    }
  };

  const irAlError = ({ errorFields }) => {
    const conError = errorFields[0].name[0];
    setPaso(PASOS.findIndex((p) => p.campos.some((c) => c.nombre === conError)));
    message.error('Revisa los campos marcados');
  };

  return (
    <>
      <Steps current={paso} onChange={setPaso} size="small" responsive items={PASOS.map((p) => ({ title: p.titulo }))} style={{ marginBottom: '32px' }} />
      <Form form={form} layout="vertical" size="large" initialValues={iniciales} onFinish={onFinish} onFinishFailed={irAlError} disabled={!!parcera.archivada_at}>
        {/* Todos los pasos siguen montados: así Guardar envía el formulario completo desde cualquiera de ellos */}
        {PASOS.map((p, indice) => (
          <div key={p.titulo} hidden={indice !== paso}>
            <Row gutter={16}>
              {p.campos.filter((c) => esVisible(c, valores)).map((c) => <Campo key={c.nombre} campo={c} guardado={iniciales[c.nombre]} />)}
            </Row>
          </div>
        ))}
        <div style={{ marginTop: '32px', display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between' }}>
          <Space>
            <Button disabled={paso === 0} onClick={() => setPaso(paso - 1)}>Anterior</Button>
            <Button disabled={paso === PASOS.length - 1} onClick={() => setPaso(paso + 1)}>Siguiente</Button>
          </Space>
          <Space wrap>
            <Button onClick={() => form.resetFields()}>Descartar cambios</Button>
            <Button type="primary" icon={<SaveOutlined />} htmlType="submit" loading={saving}>
              {guardada ? 'Actualizar Caracterización' : 'Guardar Caracterización'}
            </Button>
          </Space>
        </div>
      </Form>
    </>
  );
}

const CaracterizacionPage = () => {
  const seleccion = useParceraSeleccionada('caracterizacion', cargarCaracterizacion);
  const { parcera, datos: guardada, recargar } = seleccion;
  return (
    <PaginaParcera
      seccion="caracterizacion"
      titulo="Caracterización"
      icono={<UserOutlined style={{ color: '#db75ac' }} />}
      descripcion="ver o editar su caracterización"
      seleccion={seleccion}
      extra={<Tag color={guardada ? 'success' : 'warning'}>{guardada ? 'Caracterización existente' : 'Nueva caracterización'}</Tag>}
    >
      {parcera && <CaracterizacionForm key={parcera.documento} parcera={parcera} guardada={guardada} onSaved={recargar} />}
    </PaginaParcera>
  );
};

export default CaracterizacionPage;
