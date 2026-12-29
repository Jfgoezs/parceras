import { useCallback, useEffect, useState } from 'react';
import { TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Select, Typography } from 'antd';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import { parcerasAPI } from '../../services/api';
import { authService } from '../../services/auth';

const { Text } = Typography;

const ParceraSelector = ({ onChange, placeholder = 'Selecciona una parcera', compacto = false }) => {
  const { etiqueta } = useDatosComunes();
  const [parceras, setParceras] = useState([]);
  const [estado, setEstado] = useState(compacto ? 'listo' : 'cargando');

  const loadParceras = useCallback(async () => {
    setEstado('cargando');
    try {
      setParceras((await parcerasAPI.getAll()).data);
      setEstado('listo');
    } catch (error) {
      console.error('Error cargando parceras:', error);
      setEstado('error');
    }
  }, []);
  // En la barra superior la lista se pide al abrirla: así siempre está al día
  useEffect(() => { if (!compacto) loadParceras(); }, [compacto, loadParceras]);

  if (estado === 'error' && !compacto) {
    return <Alert title="Error al cargar la lista de parceras" type="error" showIcon action={<Button size="small" onClick={loadParceras}>Reintentar</Button>} />;
  }

  const options = parceras.map((p) => {
    const comuna = etiqueta('comuna', p.comuna) ?? 'Sin comuna';
    return { value: p.documento, label: p.nombre_completo, comuna, parcera: p, busqueda: `${p.documento} ${p.nombre_completo} ${comuna}`.toLowerCase() };
  });

  const selector = (
    <Select
      id={compacto ? undefined : 'selector-parcera'}
      aria-label={compacto ? placeholder : undefined}
      className={compacto ? 'buscador' : undefined}
      value={compacto ? null : undefined}
      onOpenChange={(abierto) => compacto && abierto && loadParceras()}
      showSearch={{ filterOption: (texto, option) => option.busqueda.includes(texto.toLowerCase()) }}
      placeholder={placeholder}
      loading={estado === 'cargando'}
      onChange={onChange}
      style={{ width: '100%' }}
      size={compacto ? 'middle' : 'large'}
      options={options}
      notFoundContent={estado === 'cargando' ? 'Cargando...' : estado === 'error' ? 'No se pudo cargar la lista' : 'No se encontraron parceras'}
      optionRender={({ data }) => (
        <div>
          <Text strong>{data.label}</Text>
          <div style={{ fontSize: '12px', color: 'var(--vino-suave)' }}>Doc: {data.value} | Edad: {data.parcera.edad ?? 'N/A'} | {data.comuna}</div>
        </div>
      )}
    />
  );
  if (compacto) return selector;

  return (
    <div style={{ marginBottom: '24px' }}>
      <label htmlFor="selector-parcera" style={{ display: 'block', marginBottom: '8px' }}>
        <TeamOutlined style={{ color: 'var(--rosa)', marginRight: '8px' }} />
        <Text strong>Seleccionar Parcera</Text>
        {authService.getCurrentUser()?.rol === 'PSICOLOGO' && <Text type="secondary"> (solo tus asignadas)</Text>}
      </label>
      {selector}
    </div>
  );
};

export default ParceraSelector;
