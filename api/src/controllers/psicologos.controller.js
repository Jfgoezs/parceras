const bcrypt = require('bcryptjs');
const db = require('../db');

const getAllPsicologos = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.documento, p.tipo_documento, p.telefono, p.especialidad, 
              p.created_at, p.updated_at,
              u.email, u.nombre_completo, u.rol
       FROM psicologos p
       JOIN usuarios u ON p.usuario_id = u.id
       ORDER BY p.created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo psicólogos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getPsicologoByDocumento = async (req, res) => {
  try {
    const { documento } = req.params;

    const result = await db.query(
      `SELECT p.documento, p.tipo_documento, p.telefono, p.especialidad, 
              p.created_at, p.updated_at,
              u.email, u.nombre_completo, u.rol
       FROM psicologos p
       JOIN usuarios u ON p.usuario_id = u.id
       WHERE p.documento = $1`,
      [documento]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Psicólogo no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error obteniendo psicólogo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createPsicologo = async (req, res) => {
  try {
    const {
      documento,
      tipo_documento = 'CC',
      telefono,
      especialidad,
      email,
      nombre_completo,
      password
    } = req.body;

    // Validaciones
    if (!documento || !email || !nombre_completo || !password) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    // Iniciar transacción
    await db.query('BEGIN');

    try {
      // 1. Crear usuario primero
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const userResult = await db.query(
        `INSERT INTO usuarios (email, nombre_completo, password_hash, rol)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [email.toLowerCase(), nombre_completo, hashedPassword, 'PSICOLOGO']
      );

      const userId = userResult.rows[0].id;

      // 2. Crear psicólogo
      await db.query(
        `INSERT INTO psicologos (documento, tipo_documento, usuario_id, telefono, especialidad)
         VALUES ($1, $2, $3, $4, $5)`,
        [documento, tipo_documento, userId, telefono, especialidad]
      );

      await db.query('COMMIT');

      // Devolver el psicólogo creado
      const newPsicologo = await db.query(
        `SELECT p.documento, p.tipo_documento, p.telefono, p.especialidad,
                u.email, u.nombre_completo, u.rol
         FROM psicologos p
         JOIN usuarios u ON p.usuario_id = u.id
         WHERE p.documento = $1`,
        [documento]
      );

      res.status(201).json(newPsicologo.rows[0]);
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    console.error('Error creando psicólogo:', error);
    
    if (error.code === '23505') { // Violación de unique constraint
      if (error.constraint.includes('usuarios_email_key')) {
        return res.status(400).json({ error: 'El email ya está registrado' });
      }
      if (error.constraint.includes('psicologos_pkey')) {
        return res.status(400).json({ error: 'El documento ya está registrado' });
      }
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getAllPsicologos,
  getPsicologoByDocumento,
  createPsicologo
};