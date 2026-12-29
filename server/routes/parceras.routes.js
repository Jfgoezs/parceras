import { Router } from 'express';
import { archiveParcera, createParcera, getAllParceras, getParceraByDocumento, restoreParcera, updateParcera } from '../controllers/parceras.controller.js';
import { soloAdmin } from '../middlewares/auth.middleware.js';

const router = Router();
router.get('/', getAllParceras);
router.get('/:documento', getParceraByDocumento);
router.post('/', createParcera);
router.put('/:documento', updateParcera);
router.delete('/:documento', soloAdmin, archiveParcera);
router.post('/:documento/restaurar', soloAdmin, restoreParcera);
export default router;
