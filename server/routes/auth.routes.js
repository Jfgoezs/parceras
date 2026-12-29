import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getMe, login } from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/auth.middleware.js';

// El contador vive en memoria de cada instancia: frena ataques simples, no reemplaza un firewall.
const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Espera 15 minutos.' },
});

const router = Router();
router.post('/login', limiteLogin, login);
router.get('/me', authRequired, getMe);
export default router;
