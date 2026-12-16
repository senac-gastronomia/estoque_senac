function normalizarTipoClasse(tipo) {
    const t = (tipo || '').toLowerCase();
    if (t.includes('entrada')) return 'entrada';
    if (t.includes('saída') || t.includes('saida')) return 'saida';
    return 'ajuste';
}

export function criarHistoricoMovimentacoesTabela(itens = [], itensPorPagina = 7) {
    const card = document.createElement('div');
    card.className = 'mov-tabela-card';

    const scroll = document.createElement('div');
    scroll.className = 'mov-tabela-scroll';

    const tabela = document.createElement('table');
    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');

    [
        'Data / Hora',
        'Tipo',
        'Insumo',
        'Categoria',
        'Quantidade',
        'Unidade',
        'Local de Armazenamento',
        'Motivo / Documento',
        'Responsável'
    ].forEach((coluna) => {
        const th = document.createElement('th');
        th.textContent = coluna;
        trHead.appendChild(th);
    });

    thead.appendChild(trHead);
    const tbody = document.createElement('tbody');

    tabela.appendChild(thead);
    tabela.appendChild(tbody);
    scroll.appendChild(tabela);

    const rodape = document.createElement('div');
    rodape.className = 'mov-rodape-paginacao';

    const infoPaginacao = document.createElement('span');
    const controlesPaginacao = document.createElement('div');
    controlesPaginacao.className = 'mov-paginacao-controles';

    rodape.appendChild(infoPaginacao);
    rodape.appendChild(controlesPaginacao);

    card.appendChild(scroll);
    card.appendChild(rodape);

    let dadosAtuais = [...itens];
    let paginaAtual = 1;

    const render = () => {
        tbody.innerHTML = '';
        const total = dadosAtuais.length;
        const totalPaginas = Math.max(1, Math.ceil(total / itensPorPagina));
        if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = Math.min(inicio + itensPorPagina, total);
        const fatia = dadosAtuais.slice(inicio, fim);

        if (fatia.length === 0) {
            const trVazia = document.createElement('tr');
            const tdVazia = document.createElement('td');
            tdVazia.colSpan = 9;
            tdVazia.className = 'mov-estado-vazio-linha';
            tdVazia.textContent = 'Nenhuma movimentação encontrada para os filtros selecionados.';
            trVazia.appendChild(tdVazia);
            tbody.appendChild(trVazia);
        } else {
            fatia.forEach((item) => {
                const tr = document.createElement('tr');
                const classeTipo = normalizarTipoClasse(item.tipo);

                const tdData = document.createElement('td');
                tdData.textContent = item.dataHora;

                const tdTipo = document.createElement('td');
                const pillWrapper = document.createElement('div');
                pillWrapper.className = 'mov-pill-wrapper';

                const seta = document.createElement('span');
                seta.className = `mov-seta ${classeTipo}`;
                seta.textContent = classeTipo === 'entrada' ? '↓' : classeTipo === 'saida' ? '↑' : '•';

                const pill = document.createElement('span');
                pill.className = `mov-pill ${classeTipo}`;
                pill.textContent = item.tipo;

                pillWrapper.appendChild(seta);
                pillWrapper.appendChild(pill);
                tdTipo.appendChild(pillWrapper);

                const tdInsumo = document.createElement('td');
                tdInsumo.textContent = item.insumo;

                const tdCat = document.createElement('td');
                tdCat.textContent = item.categoria;

                const tdQtd = document.createElement('td');
                const spanQtd = document.createElement('span');
                spanQtd.className = `mov-qtd ${classeTipo}`;
                const num = Number(item.quantidade) || 0;
                const prefixo = num > 0 ? '+' : '';
                spanQtd.textContent = `${prefixo}${num.toFixed(2).replace('.', ',')}`;
                tdQtd.appendChild(spanQtd);

                const tdUnid = document.createElement('td');
                tdUnid.textContent = item.unidade;

                const tdLocal = document.createElement('td');
                tdLocal.textContent = item.local;

                const tdMotivo = document.createElement('td');
                tdMotivo.textContent = item.motivo;

                const tdResp = document.createElement('td');
                tdResp.textContent = item.responsavel;

                tr.appendChild(tdData);
                tr.appendChild(tdTipo);
                tr.appendChild(tdInsumo);
                tr.appendChild(tdCat);
                tr.appendChild(tdQtd);
                tr.appendChild(tdUnid);
                tr.appendChild(tdLocal);
                tr.appendChild(tdMotivo);
                tr.appendChild(tdResp);

                tbody.appendChild(tr);
            });
        }

        infoPaginacao.textContent = total === 0
            ? 'Exibindo 0 movimentações'
            : `Exibindo ${inicio + 1} a ${fim} de ${total} movimentações`;

        controlesPaginacao.innerHTML = '';

        const btnAnt = document.createElement('button');
        btnAnt.type = 'button';
        btnAnt.className = 'mov-pag-btn';
        btnAnt.textContent = 'Anterior';
        btnAnt.disabled = paginaAtual === 1;
        btnAnt.addEventListener('click', () => {
            if (paginaAtual > 1) {
                paginaAtual -= 1;
                render();
            }
        });
        controlesPaginacao.appendChild(btnAnt);

        for (let i = 1; i <= totalPaginas; i += 1) {
            const btnNum = document.createElement('button');
            btnNum.type = 'button';
            btnNum.className = `mov-pag-btn ${i === paginaAtual ? 'ativo' : ''}`.trim();
            btnNum.textContent = String(i);
            btnNum.addEventListener('click', () => {
                paginaAtual = i;
                render();
            });
            controlesPaginacao.appendChild(btnNum);
        }

        const btnProx = document.createElement('button');
        btnProx.type = 'button';
        btnProx.className = 'mov-pag-btn';
        btnProx.textContent = 'Próximo';
        btnProx.disabled = paginaAtual === totalPaginas;
        btnProx.addEventListener('click', () => {
            if (paginaAtual < totalPaginas) {
                paginaAtual += 1;
                render();
            }
        });
        controlesPaginacao.appendChild(btnProx);
    };

    card.atualizarDados = (novosItens) => {
        dadosAtuais = Array.isArray(novosItens) ? [...novosItens] : [];
        paginaAtual = 1;
        render();
    };

    render();
    return card;
}