const db = require('../db');

const getSeguimientosByParcera = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;

    // Verificar acceso a la parcera
    let checkQuery = `
      SELECT psicologo_documento FROM parceras WHERE documento = $1
    `;
    let checkParams = [documento];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      checkQuery += ' AND psicologo_documento = $2';
      checkParams.push(user.psicologoDocumento);
    }

    const checkResult = await db.query(checkQuery, checkParams);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Parcera no encontrada o acceso no autorizado' });
    }

    // Obtener seguimientos con evidencias
    const result = await db.query(
      `SELECT s.*, 
              COALESCE(
                json_agg(
                  json_build_object(
                    'id', e.id,
                    'nombre_original', e.nombre_original,
                    'ruta_archivo', e.ruta_archivo,
                    'tipo_mime', e.tipo_mime,
                    'tamanio_bytes', e.tamanio_bytes,
                    'created_at', e.created_at
                  )
                ) FILTER (WHERE e.id IS NOT NULL), 
                '[]'
              ) as evidencias
       FROM seguimientos s
       LEFT JOIN seguimiento_evidencias e ON s.id = e.seguimiento_id
       WHERE s.parcera_documento = $1
       GROUP BY s.id
       ORDER BY s.fecha_acompanamiento DESC`,
      [documento]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo seguimientos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getSeguimientoById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const result = await db.query(
      `SELECT s.*, 
              p.psicologo_documento,
              COALESCE(
                json_agg(
                  json_build_object(
                    'id', e.id,
                    'nombre_original', e.nombre_original,
                    'ruta_archivo', e.ruta_archivo,
                    'tipo_mime', e.tipo_mime,
                    'tamanio_bytes', e.tamanio_bytes,
                    'created_at', e.created_at
                  )
                ) FILTER (WHERE e.id IS NOT NULL), 
                '[]'
              ) as evidencias
       FROM seguimientos s
       JOIN parceras p ON s.parcera_documento = p.documento
       LEFT JOIN seguimiento_evidencias e ON s.id = e.seguimiento_id
       WHERE s.id = $1
       GROUP BY s.id, p.psicologo_documento`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Seguimiento no encontrado' });
    }

    const seguimiento = result.rows[0];

    // Verificar acceso
    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento !== seguimiento.psicologo_documento) {
      return res.status(403).json({ error: 'Acceso no autorizado' });
    }

    res.json(seguimiento);
  } catch (error) {
    console.error('Error obteniendo seguimiento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createSeguimiento = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;
    const {
      profesional_psicosocial,
      fecha_acompanamiento = new Date(),
      duracion_minutos,
      familia_sin_comida_30dias = false,
      violencia_intrafamiliar = false,
      violencia_sexual = false,
      consumo_sustancias = false,
      autolesiones_conducta_suicida = false,
      amenazas = false,
      tendencias_depresivas = false,
      tendencias_ansiosas = false,
      ninguna = false
    } = req.body;

    // Verificar acceso a la parcera
    let checkQuery = `
      SELECT psicologo_documento FROM parceras WHERE documento = $1
    `;
    let checkParams = [documento];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      checkQuery += ' AND psicologo_documento = $2';
      checkParams.push(user.psicologoDocumento);
    }

    const checkResult = await db.query(checkQuery, checkParams);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Parcera no encontrada o acceso no autorizado' });
    }

    // Crear seguimiento
    const result = await db.query(
      `INSERT INTO seguimientos (
        parcera_documento, profesional_psicosocial, fecha_acompanamiento,
        duracion_minutos, familia_sin_comida_30dias, violencia_intrafamiliar,
        violencia_sexual, consumo_sustancias, autolesiones_conducta_suicida,
        amenazas, tendencias_depresivas, tendencias_ansiosas, ninguna
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *`,
      [
        documento, profesional_psicosocial, fecha_acompanamiento,
        duracion_minutos, familia_sin_comida_30dias, violencia_intrafamiliar,
        violencia_sexual, consumo_sustancias, autolesiones_conducta_suicida,
        amenazas, tendencias_depresivas, tendencias_ansiosas, ninguna
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creando seguimiento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateSeguimiento = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const updateFields = req.body;

    // Obtener seguimiento y verificar acceso
    const seguimientoResult = await db.query(
      `SELECT s.*, p.psicologo_documento
       FROM seguimientos s
       JOIN parceras p ON s.parcera_documento = p.documento
       WHERE s.id = $1`,
      [id]
    );

    if (seguimientoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Seguimiento no encontrado' });
    }

    const seguimiento = seguimientoResult.rows[0];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento !== seguimiento.psicologo_documento) {
      return res.status(403).json({ error: 'Acceso no autorizado' });
    }

    // No permitir cambiar parcera_documento
    if (updateFields.parcera_documento) {
      delete updateFields.parcera_documento;
    }

    // Construir query dinámico
    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updateFields).forEach((key, index) => {
      if (updateFields[key] !== undefined) {
        setClauses.push(`${key} = $${paramIndex}`);
        values.push(updateFields[key]);
        paramIndex++;
      }
    });

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(id); // Para el WHERE
    const setClause = setClauses.join(', ');

    const query = `
      UPDATE seguimientos
      SET ${setClause}, updated_at = NOW()
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await db.query(query, values);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando seguimiento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const addEvidencia = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Archivo no proporcionado' });
    }

    // Obtener seguimiento y verificar acceso
    const seguimientoResult = await db.query(
      `SELECT s.*, p.psicologo_documento
       FROM seguimientos s
       JOIN parceras p ON s.parcera_documento = p.documento
       WHERE s.id = $1`,
      [id]
    );

    if (seguimientoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Seguimiento no encontrado' });
    }

    const seguimiento = seguimientoResult.rows[0];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento !== seguimiento.psicologo_documento) {
      return res.status(403).json({ error: 'Acceso no autorizado' });
    }

    // Guardar evidencia en BD
    const result = await db.query(
      `INSERT INTO seguimiento_evidencias (
        seguimiento_id, ruta_archivo, nombre_original,
        tipo_mime, tamanio_bytes
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        id,
        `/uploads/${file.filename}`,
        file.originalname,
        file.mimetype,
        file.size
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error agregando evidencia:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getSeguimientosByParcera,
  getSeguimientoById,
  createSeguimiento,
  updateSeguimiento,
  addEvidencia
};