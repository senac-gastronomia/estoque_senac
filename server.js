
import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { garantirLocaisPadrao } from "./src/config/seedLocais.js";

// ROTAS
import authRoutes from './src/routes/authRoutes.js';
import usuarioAutorizadoRoutes from './src/routes/usuarioAutorizadoRoutes.js';
import cursoRoutes from './src/routes/cursoRoutes.js';
import turmaRoutes from './src/routes/turmaRoutes.js';
import requisicaoRoutes from './src/routes/requisicaoRoutes.js';
import agendaRoutes from './src/routes/agendaRoutes.js';
import insumoRoutes from './src/routes/insumoRoutes.js';
import categoriaRoutes from './src/routes/categoriaRoutes.js';
import localArmazenamentoRoutes from "./src/routes/localArmazenamentoRoutes.js";
import relatorioRoutes from './src/routes/relatorioRoutes.js';
import inventarioRoutes from "./src/routes/inventarioRoutes.js";
import movimentacoesRoutes from './src/routes/movimentacoesRoutes.js';
import apoioDashboardRoutes from './src/routes/apoioDashboardRoutes.js';
import docenteDashboardRoutes from './src/routes/docenteDashboardRoutes.js';


dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT;

const require = createRequire(import.meta.url);

const googleFonts = require('google-fonts');
const visibleIcon = require('@iconify/icons-basil/eye-solid').default;
const invisibleIcon = require('@iconify/icons-basil/eye-closed-outline').default;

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

// Rotas de API
app.use('/autenticacao', authRoutes);
app.use('/usuarios-autorizados', usuarioAutorizadoRoutes);
app.use(cursoRoutes);
app.use(turmaRoutes);
app.use(requisicaoRoutes);
app.use(agendaRoutes);
app.use(insumoRoutes);
app.use(categoriaRoutes);
app.use(localArmazenamentoRoutes);
app.use(relatorioRoutes);
app.use(inventarioRoutes);
app.use(movimentacoesRoutes);
app.use(apoioDashboardRoutes);
app.use(docenteDashboardRoutes);

app.get("/src/controllers/estoqueController.js", (req, res) => {
    res.sendFile(path.join(__dirname, "src", "controllers", "estoqueController.js"));
});

app.get("/src/models/estoqueModel.js", (req, res) => {
    res.sendFile(path.join(__dirname, "src", "models", "estoqueModel.js"));
});

app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'src', 'view')));


// Rotas de Páginas HTML
app.get('/', (req, res) => {
    res.redirect('/login');
});

app.get('/home', (req, res) => {
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'login.html')
    );
});

app.get('/apoio', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'apoio.dashboard.html'));
});

app.get('/apoio/pedidos', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'apoio.pedidos.html'));
});

app.get('/apoio_cadastro', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'apoio_cadastro.html'));
});

app.get('/apoio_agenda', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'apoio.agenda.html'));
});

app.get('/docente', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'docente.dashboard.html')
    );
});

app.get('/selecionar.turma', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'selecionar.turma.html'));
});

app.get('/configuracoes', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'configuracoes.html'));
});

app.get('/auxiliar', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'auxiliar.dashboard.html'));
});

app.get('/estoque', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'estoque.html'));
});

app.get('/cadastro.produto', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'cadastro.produto.html'));
});

app.get('/turma', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'nova.solicitacao.html')
    );
});

app.get('/teste', (req, res) => {
    res.sendFile(path.join(__dirname, 'teste.html'));
});

app.get('/auxiliar_relatorio', (req, res) => {
    res.sendFile(
        path.join(__dirname, 'src', 'view', 'relatoriosAuxiliar.html')
    );
});

app.get('/auxiliar_solicitacoes', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'solicitacoes-cozinha.html'));
});

app.get('/auxiliar_agenda', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'view', 'auxiliar.agenda.html'));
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

app.use((req, res) => {
    res.status(404).send('Erro 404: Página não encontrada.');
});

app.listen(PORT, async () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    await garantirLocaisPadrao();
});