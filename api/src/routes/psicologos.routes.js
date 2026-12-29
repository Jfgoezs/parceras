const express = require('express');
const { 
  getAllPsicologos, 
  getPsicologoByDocumento, 
  createPsicologo 
} = require('../controllers/psicologos.controller');
const { authRequired, roleRequired } = require('../middlewares/auth.middleware');

const router = express.Router();

// Solo ADMIN puede gestionar psicólogos
router.use(authRequired, roleRequired(['ADMIN']));

router.get('/', getAllPsicologos);
router.get('/:documento', getPsicologoByDocumento);
router.post('/', createPsicologo);

module.exports = router;