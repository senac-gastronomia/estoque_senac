import { criarKpisMovimentacao } from "/src/view/components/kpis.movimentacao.js";
import { criarFiltrosMovimentacao } from "/src/view/components/filtros.movimentacao.js";
import { criarHistoricoMovimentacoesTabela } from "/src/view/components/historico.movimentacoes.tabela.js";

const DADOS_MOVIMENTACOES = [
    { dataHora: '15/12/2026 18:42', tipo: 'Entrada', insumo: 'Farinha de Trigo Tipo 1', categoria: 'Secos', quantidade: 50, unidade: 'kg', local: 'Despensa Central', motivo: 'Recebimento Fornecedor - NF #4412', responsavel: 'Gustavo Busch' },
    { dataHora: '15/12/2026 17:15', tipo: 'Saída', insumo: 'Filé Mignon Limpo', categoria: 'Carnes', quantidade: -8.5, unidade: 'kg', local: 'Câmara Fria 1 (Carnes)', motivo: 'Requisição Aula Prática #204 - Docente Eduardo', responsavel: 'Eduardo M.' },
    { dataHora: '15/12/2026 16:30', tipo: 'Entrada', insumo: 'Manteiga Sem Sal', categoria: 'Laticínios', quantidade: 24, unidade: 'kg', local: 'Câmara Fria 2 (Laticínios)', motivo: 'Recebimento Fornecedor - NF #4413', responsavel: 'Gustavo Busch' },
    { dataHora: '15/12/2026 15:10', tipo: 'Ajuste', insumo: 'Tomate Italiano', categoria: 'Hortifrúti', quantidade: -3.2, unidade: 'kg', local: 'Despensa do Dia', motivo: 'Descarte - Perecível Danificado', responsavel: 'Gustavo Busch' },
    { dataHora: '14/12/2026 14:05', tipo: 'Saída', insumo: 'Azeite de Oliva Extra Virgem', categoria: 'Secos', quantidade: -4, unidade: 'L', local: 'Despensa Central', motivo: 'Requisição Aula Confeitaria #203', responsavel: 'Eduardo M.' },
    { dataHora: '14/12/2026 11:20', tipo: 'Entrada', insumo: 'Leite Integral UHT', categoria: 'Laticínios', quantidade: 60, unidade: 'L', local: 'Despensa Central', motivo: 'Compra Mensal Reposição', responsavel: 'Leonardo M.' },
    { dataHora: '14/12/2026 09:45', tipo: 'Saída', insumo: 'Arroz Arbório', categoria: 'Secos', quantidade: -12, unidade: 'kg', local: 'Despensa Central', motivo: 'Requisição Aula Risotos #198', responsavel: 'Carlos R.' }
];

document.addEventListener("DOMContentLoaded", () => {
    const alvo = document.getElementById("movimentacoes-recentes-tela-container");
    if (!alvo) return;

    if (!document.querySelector('link[href*="movimentacoesRecentes.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/src/view/css/movimentacoesRecentes.css';
        document.head.appendChild(link);
    }

    alvo.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'mov-tela-container';

    const header = document.createElement('div');
    header.className = 'mov-tela-header';

    const headerTextos = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.textContent = 'Movimentações Recentes';

    const p = document.createElement('p');
    p.textContent = 'Histórico detalhado de entradas, saídas, ajustes e baixas no estoque da cozinha';

    headerTextos.appendChild(h1);
    headerTextos.appendChild(p);

    const acoesHeader = document.createElement('div');
    acoesHeader.className = 'mov-tela-acoes';

    const btnExportar = document.createElement('button');
    btnExportar.type = 'button';
    btnExportar.id = 'btn-exportar-relatorio';
    btnExportar.className = 'mov-btn-secundario';
    btnExportar.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke-linecap="round" />
    </svg>
    <span>Exportar CSV</span>
`;

    acoesHeader.appendChild(btnExportar);

    header.appendChild(headerTextos);
    header.appendChild(acoesHeader);

    let listaExibida = [...DADOS_MOVIMENTACOES];
    const tabelaComp = criarHistoricoMovimentacoesTabela(listaExibida);

    const filtrosComp = criarFiltrosMovimentacao({
        onFiltrar: ({ tipo, local, categoria, periodo }) => {
            listaExibida = DADOS_MOVIMENTACOES.filter((item) => {
                const okTipo = !tipo || item.tipo === tipo;
                const okLocal = !local || item.local === local;
                const okCat = !categoria || item.categoria === categoria;
                const okPeriodo = !periodo || item.dataHora.toLowerCase().includes(periodo);
                return okTipo && okLocal && okCat && okPeriodo;
            });
            tabelaComp.atualizarDados(listaExibida);
        },
        onLimpar: () => {
            listaExibida = [...DADOS_MOVIMENTACOES];
            tabelaComp.atualizarDados(listaExibida);
        }
    });

    btnExportar.addEventListener('click', () => {
        const cabecalho = 'Data/Hora;Tipo;Insumo;Categoria;Quantidade;Unidade;Local;Motivo;Responsavel';
        const linhas = listaExibida.map((m) => {
            const dataHoraTexto = `="${String(m.dataHora ?? '').replace(/"/g, '""')}"`;
            const colunas = [
                dataHoraTexto,
                m.tipo,
                m.insumo,
                m.categoria,
                m.quantidade,
                m.unidade,
                m.local,
                m.motivo,
                m.responsavel
            ];

            return colunas
                .map((v, i) => (i === 0 ? v : `"${String(v ?? '').replace(/"/g, '""')}"`))
                .join(';');
        });

        const conteudoCSV = '\uFEFF' + [cabecalho, ...linhas].join('\r\n');
        const blob = new Blob([conteudoCSV], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'movimentacoes-recentes.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    });

    container.appendChild(header);
    container.appendChild(criarKpisMovimentacao());
    container.appendChild(filtrosComp);
    container.appendChild(tabelaComp);
    alvo.appendChild(container);
});