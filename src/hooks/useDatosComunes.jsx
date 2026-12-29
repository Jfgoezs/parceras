import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Button, Result, Spin } from 'antd';
import { catalogosAPI, psicologosAPI } from '../services/api';

const Contexto = createContext(null);

/** Carga una sola vez los catálogos y los nombres de profesionales que usan todos los formularios. */
export function DatosComunesProvider({ children }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);

  const recargar = useCallback(async () => {
    setError(false);
    try {
      const [catalogos, profesionales] = await Promise.all([catalogosAPI.getAll(), psicologosAPI.getOpciones()]);
      setDatos({ catalogos: catalogos.data, profesionales: profesionales.data });
    } catch (err) {
      console.error('Error cargando catálogos:', err);
      setError(true);
    }
  }, []);
  useEffect(() => { recargar(); }, [recargar]);

  const valor = useMemo(() => {
    if (!datos) return null;
    const { catalogos, profesionales } = datos;
    const buscar = (catalogo, codigo) => catalogos[catalogo]?.find((i) => i.codigo === codigo);
    return {
      catalogos,
      profesionales,
      recargar,
      etiqueta: (catalogo, codigo) => buscar(catalogo, codigo)?.etiqueta ?? codigo,
      color: (catalogo, codigo) => buscar(catalogo, codigo)?.color ?? 'default',
      /** Opciones activas, más los valores ya guardados aunque estén desactivados o sean antiguos. */
      opciones: (catalogo, guardado) => {
        const activos = catalogos[catalogo].filter((i) => i.activo).map((i) => ({ value: i.codigo, label: i.etiqueta }));
        const faltantes = [guardado].flat().filter((codigo) => codigo && !activos.some((o) => o.value === codigo));
        return [...activos, ...faltantes.map((codigo) => ({ value: codigo, label: buscar(catalogo, codigo)?.etiqueta ?? codigo }))];
      },
      opcionesProfesional: (guardado) => {
        const nombres = new Set(profesionales.map((p) => p.nombre_completo));
        if (guardado) nombres.add(guardado);
        return [...nombres].map((nombre) => ({ value: nombre, label: nombre }));
      },
    };
  }, [datos, recargar]);

  if (error && !datos) return <Result status="warning" title="No se pudieron cargar los datos" extra={<Button onClick={recargar}>Reintentar</Button>} />;
  if (!valor) return <div className="loading-container"><Spin size="large" /></div>;
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useDatosComunes = () => useContext(Contexto);
