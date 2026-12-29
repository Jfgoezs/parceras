const express = require('express');
const { 
  getAllParceras, 
  getParceraByDocumento, 
  createParcera, 
  updateParcera 
} = require('../controllers/parceras.controller');
const { authRequired, roleRequired } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authRequired, roleRequired(['ADMIN', 'PSICOLOGO']));

router.get('/', getAllParceras);
router.get('/:documento', getParceraByDocumento);
router.post('/', createParcera);
router.put('/:documento', updateParcera);

module.exports = router;