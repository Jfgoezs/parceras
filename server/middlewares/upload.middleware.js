import multer from 'multer';
import { MAX_EVIDENCIA_BYTES } from '../../shared/dominio.js';
import { tipoDeArchivo } from '../lib/almacenamiento.js';
import { HttpError } from '../lib/http.js';

export default multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: { fileSize: MAX_EVIDENCIA_BYTES, files: 1 },
  fileFilter: (req, file, cb) =>
    tipoDeArchivo(file.originalname) === file.mimetype ? cb(null, true) : cb(new HttpError(400, 'Tipo de archivo no permitido')),
});
