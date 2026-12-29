const jwt = require('jsonwebtoken');
const db = require('../db');

const authRequired = async (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }

    const token = authHeader.split(' ')[1];
    
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Buscar usuario en BD
    const userResult = await db.query(
      'SELECT id, email, nombre_completo, rol FROM usuarios WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    // Buscar psicólogo asociado si existe
    let psicologo = null;
    if (userResult.rows[0].rol === 'PSICOLOGO') {
      const psicologoResult = await db.query(
        'SELECT documento FROM psicologos WHERE usuario_id = $1',
        [userResult.rows[0].id]
      );
      if (psicologoResult.rows.length > 0) {
        psicologo = psicologoResult.rows[0];
      }
    }

    // Adjuntar usuario a la request
    req.user = {
      ...userResult.rows[0],
      psicologoDocumento: psicologo ? psicologo.documento : null
    };

    next();
  } catch (error) {
    console.error('Error en auth middleware:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    res.status(500).json({ error: 'Error de autenticación' });
  }
};

const roleRequired = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ 
        error: 'Acceso denegado: rol insuficiente' 
      });
    }

    next();
  };
};

module.exports = {
  authRequired,
  roleRequired
};