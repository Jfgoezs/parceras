import { Router } from 'express';
import * as c from '../controllers/psicologos.controller.js';
import { soloAdmin } from '../middlewares/auth.middleware.js';

const router = Router();
router.get('/opciones', c.getOpciones);
router.use(soloAdmin);
router.get('/', c.getAllPsicologos);
router.get('/:documento', c.getPsicologoByDocumento);
router.post('/', c.createPsicologo);
router.put('/:documento', c.updatePsicologo);
router.delete('/:documento', c.deletePsicologo);
export default router;
