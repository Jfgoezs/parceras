import { Router } from 'express';
import * as c from '../controllers/seguimientos.controller.js';
import upload from '../middlewares/upload.middleware.js';

const router = Router();
router.get('/evidencias/almacenamiento', c.getAlmacenamiento);
router.get('/evidencias/:id/archivo', c.downloadEvidencia);
router.delete('/evidencias/:id', c.deleteEvidencia);
router.get('/seguimiento/:id', c.getSeguimientoById);
router.put('/seguimiento/:id', c.updateSeguimiento);
router.delete('/seguimiento/:id', c.deleteSeguimiento);
router.post('/seguimiento/:id/evidencias', upload.single('archivo'), c.addEvidencia);
router.post('/seguimiento/:id/evidencias/autorizar', c.autorizarSubida);
router.post('/seguimiento/:id/evidencias/registrar', c.registrarSubida);
router.get('/:documento', c.getSeguimientosByParcera);
router.post('/:documento', c.createSeguimiento);
export default router;
