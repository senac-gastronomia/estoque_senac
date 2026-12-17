import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get('/movimentacoes-recentes', (req, res) => {
    res.sendFile(
        path.join(__dirname, '..', 'view', 'movRecente.html')
    );
});

export default router;