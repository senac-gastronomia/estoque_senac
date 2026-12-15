
import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// ROTAS
import authRoutes from './src/routes/authRoutes.js';
import turmaRoutes from './src/routes/turmaRoutes.js';
import cursoRoutes from './src/routes/cursoRoutes.js';
import insumoRoutes from './src/routes/insumoRoutes.js';
import requisicaoRoutes from './src/routes/requisicaoRoutes.js';
import categoriaRoutes from './src/routes/categoriaRoutes.js';

// Carrega as variáveis de ambiente
dotenv.config();

// Define __dirname em ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Responsável pela API
const app = express();
const PORT = process.env.PORT;

const require = createRequire(import.meta.url);

const googleFonts = require('google-fonts');
const visibleIcon = require('@iconify/icons-basil/eye-solid').default;
const invisibleIcon = require('@iconify/icons-basil/eye-closed-outline').default;


// CONFIGURAÇÃO DE FONTES E ÍCONES
app.get('/interface-config', (req, res) => {
    const fontFamily = googleFonts({
        'League Spartan': ['400', '700']
    });

    const urlFonts = fontFamily.match(/href="([^"]+)"/)[1];

    res.json({
        urlComplete: `https:${urlFonts}`,
        icons: {
            visibleIcon: visibleIcon,
            invisibleIcon: invisibleIcon
        }
    });
});


// MIDDLEWARES
app.use(express.json());

app.use(express.static("./src/view"));

app.use("/src/view", express.static("./src/view"));

app.get("/src/controllers/EstoqueController.js", (req, res) => {
    res.sendFile(path.join(__dirname, "src", "controllers", "EstoqueController.js"));
});

app.get("/src/models/EstoqueModel.js", (req, res) => {
    res.sendFile(path.join(__dirname, "src", "models", "EstoqueModel.js"));
});

app.use('/public', express.static(path.join(__dirname, 'public')));

app.use(express.static(path.join(__dirname, 'src', 'view')));


// ROTAS DO BACKEND
app.use('/autenticacao', authRoutes);
app.use('/turmas', turmaRoutes);
app.use('/cursos', cursoRoutes);
app.use('/requisicoes', requisicaoRoutes);
app.use('/insumos', insumoRoutes);
app.use('/categorias', categoriaRoutes);


// ROTAS DAS PÁGINAS DO FRONTEND

app.get('/', (req, res) => {
    res.status(404).send('Aqui será a tela inicial.');
});

app.get('/home', (req, res) => {
    res.status(404).send('Aqui será a tela inicial.');
});

app.get('/login', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'login.html')
    );
});

app.get('/apoio', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'apoio.dashboard.html')
    );
});

app.get('/apoio_cadastro', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'apoio_cadastro.html')
    );
});

app.get('/docente', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'docente.dashboard.html')
    );
});

app.get('/configuracoes', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'configuracoes.html')
    );
});

app.get('/turma', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'nova.solicitacao.html')
    );
});

app.get('/auxiliar', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'auxiliar.dashboard.html')
    );
});

app.get('/auxiliar_relatorio', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'relatoriosAuxiliar.html')
    );
});

app.get('/auxiliar_solicitacoes', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'solicitacoes-cozinha.html')
    );
});

app.get('/meus-pedidos', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'meus-pedidos.html')
    );
});

app.get('/editar-pedido', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'editar-pedido.html')
    );
});

app.get('/estoque', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'estoque.html')
    );
});


// PÁGINA DE ERRO 404
app.use((req, res) => {
    res.status(404).send('Erro 404: Página não encontrada.');
});


// INICIALIZAÇÃO DO SERVIDOR
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta http://localhost:${PORT}`);
});
