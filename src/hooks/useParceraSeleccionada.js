import { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { mensajeError, parcerasAPI } from '../services/api';

/**
 * Parcera indicada en la URL y los datos de su sección.
 * @param {string} seccion ruta base, por ejemplo 'seguimientos'
 * @param {(documento: string) => Promise<any>} cargar función estable que obtiene los datos de la sección
 */
export function useParceraSeleccionada(seccion, cargar) {
  const { documento } = useParams();
  const navigate = useNavigate();
  const [estado, setEstado] = useState({ parcera: null, datos: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!documento) return undefined;
    let vigente = true; // evita mostrar la respuesta de una parcera anterior
    Promise.all([parcerasAPI.getByDocumento(documento), cargar(documento)])
      .then(([parcera, datos]) => vigente && setEstado({ parcera: parcera.data, datos }))
      .catch((error) => {
        if (!vigente) return;
        message.error(mensajeError(error, 'Error al cargar los datos'));
        navigate(`/${seccion}`, { replace: true });
      });
    return () => { vigente = false; };
  }, [documento, cargar, navigate, seccion, version]);

  const actual = estado.parcera?.documento === documento;
  return {
    documento,
    parcera: actual ? estado.parcera : null,
    datos: actual ? estado.datos : null,
    loading: !!documento && !actual,
    recargar: useCallback(() => setVersion((v) => v + 1), []),
  };
}
