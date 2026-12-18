function garantirEstiloRegistrarEntrada() {
    if (!document.querySelector('link[href*="css/registrarEntrada.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/registrarEntrada.css';
        document.head.appendChild(link);
    }
}

function formatarNumero(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3
    });
}

function criarCampoEntrada(labelTexto, inputEl, obrigatorio = false) {
    const wrapper = document.createElement('div');
    wrapper.className = 'entrada-campo';

    const label = document.createElement('label');
    label.textContent = labelTexto;

    if (obrigatorio) {
        const ast = document.createElement('span');
        ast.className = 'campo-obrigatorio';
        ast.textContent = ' *';
        label.appendChild(ast);
    }

    wrapper.appendChild(label);
    wrapper.appendChild(inputEl);
    return wrapper;
}

function criarCardSaldo(classeExtra, iconeValor, rotuloTexto) {
    const card = document.createElement('div');
    card.className = `entrada-saldo-card ${classeExtra || ''}`.trim();

    let icone;
    if (iconeValor.endsWith('.png')) {
        icone = document.createElement('img');
        icone.src = iconeValor;
        icone.alt = rotuloTexto;
        icone.className = 'entrada-saldo-icone-img';
    } else {
        icone = document.createElement('span');
        icone.className = 'entrada-saldo-icone';
        icone.textContent = iconeValor;
    }

    const info = document.createElement('div');
    const label = document.createElement('div');
    label.className = 'entrada-saldo-label';
    label.textContent = rotuloTexto;

    const valor = document.createElement('div');
    valor.className = 'entrada-saldo-valor';
    valor.textContent = '0';

    info.appendChild(label);
    info.appendChild(valor);
    card.appendChild(icone);
    card.appendChild(info);

    return { card, valorEl: valor };
}

export const renderRegistrarEntrada = (insumo = {}, onConfirmar) => {
    garantirEstiloRegistrarEntrada();

    const nomeInsumo = insumo.nome || 'Farinha de trigo';
    const categoriaInsumo = insumo.categoria || 'Farináceos';
    const unidade = insumo.unidade || insumo.unidade_medida || 'kg';
    const saldoAtual = Number(insumo.saldo ?? insumo.quantidade_disponivel ?? 0);

    const container = document.createElement('div');
    container.className = 'modal-registrar-entrada-container';

    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const popup = document.createElement('div');
    popup.className = 'popup registrar-entrada-popup';

    // Cabeçalho
    const header = document.createElement('div');
    header.className = 'registrar-entrada-header';

    const headerInfo = document.createElement('div');
    headerInfo.className = 'registrar-entrada-header-info';

    const seta = document.createElement('span');
    seta.className = 'registrar-entrada-seta';
    seta.textContent = '➔';

    const textosHeader = document.createElement('div');
    const titulo = document.createElement('h2');
    titulo.className = 'registrar-entrada-titulo';
    titulo.textContent = 'Registrar entrada';

    const subtitulo = document.createElement('p');
    subtitulo.className = 'registrar-entrada-subtitulo';
    subtitulo.textContent = 'Registre o recebimento de novos itens do insumo.';

    textosHeader.appendChild(titulo);
    textosHeader.appendChild(subtitulo);
    headerInfo.appendChild(seta);
    headerInfo.appendChild(textosHeader);

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.className = 'registrar-entrada-btn-fechar';
    btnFechar.textContent = '✕';

    header.appendChild(headerInfo);
    header.appendChild(btnFechar);

    // Resumo do insumo selecionado
    const resumoBanner = document.createElement('div');
    resumoBanner.className = 'insumo-resumo-banner';

    const resumoEsq = document.createElement('div');
    resumoEsq.className = 'insumo-resumo-esq';

    const resumoIcone = document.createElement('img');
    resumoIcone.src = '/public/assets/caixa.png';
    resumoIcone.alt = 'Insumo';
    resumoIcone.className = 'insumo-resumo-icone-img';

    const resumoTextos = document.createElement('div');
    const resumoNome = document.createElement('div');
    resumoNome.className = 'insumo-resumo-nome';
    resumoNome.textContent = nomeInsumo;

    const resumoCat = document.createElement('div');
    resumoCat.className = 'insumo-resumo-categoria';
    resumoCat.textContent = `Categoria: ${categoriaInsumo}`;

    resumoTextos.appendChild(resumoNome);
    resumoTextos.appendChild(resumoCat);
    resumoEsq.appendChild(resumoIcone);
    resumoEsq.appendChild(resumoTextos);

    const resumoDir = document.createElement('div');
    resumoDir.className = 'insumo-resumo-dir';

    const resumoSaldoLabel = document.createElement('div');
    resumoSaldoLabel.className = 'insumo-resumo-saldo-label';
    resumoSaldoLabel.textContent = 'Saldo atual';

    const resumoSaldoValor = document.createElement('div');
    resumoSaldoValor.className = 'insumo-resumo-saldo-valor';
    resumoSaldoValor.textContent = `${formatarNumero(saldoAtual)} ${unidade}`;

    resumoDir.appendChild(resumoSaldoLabel);
    resumoDir.appendChild(resumoSaldoValor);

    resumoBanner.appendChild(resumoEsq);
    resumoBanner.appendChild(resumoDir);

    // Formulário
    const form = document.createElement('form');
    form.className = 'form-registrar-entrada';

    const barraTopo = document.createElement('div');
    barraTopo.className = 'entrada-barra-topo';

    const controlesEsq = document.createElement('div');
    controlesEsq.className = 'entrada-controles-esq';

    const inputDataRec = document.createElement('input');
    inputDataRec.type = 'date';
    inputDataRec.name = 'data_recebimento';
    inputDataRec.required = true;

    const grupoQtd = document.createElement('div');
    grupoQtd.className = 'entrada-campo';

    const labelQtd = document.createElement('label');
    labelQtd.textContent = 'Quantidade de itens recebidos';
    const astQtd = document.createElement('span');
    astQtd.className = 'campo-obrigatorio';
    astQtd.textContent = ' *';
    labelQtd.appendChild(astQtd);

    const qtdControles = document.createElement('div');
    qtdControles.className = 'entrada-qtd-grupo';

    const btnMenos = document.createElement('button');
    btnMenos.type = 'button';
    btnMenos.className = 'entrada-btn-ajuste';
    btnMenos.textContent = '-';

    const inputQtdLinhas = document.createElement('input');
    inputQtdLinhas.type = 'number';
    inputQtdLinhas.className = 'entrada-input-linhas';
    inputQtdLinhas.min = '1';
    inputQtdLinhas.value = '1';
    inputQtdLinhas.readOnly = true;

    const btnMais = document.createElement('button');
    btnMais.type = 'button';
    btnMais.className = 'entrada-btn-ajuste';
    btnMais.textContent = '+';

    qtdControles.appendChild(btnMenos);
    qtdControles.appendChild(inputQtdLinhas);
    qtdControles.appendChild(btnMais);

    grupoQtd.appendChild(labelQtd);
    grupoQtd.appendChild(qtdControles);

    controlesEsq.appendChild(criarCampoEntrada('Data de recebimento', inputDataRec, true));
    controlesEsq.appendChild(grupoQtd);

    const btnReplicar = document.createElement('button');
    btnReplicar.type = 'button';
    btnReplicar.className = 'entrada-btn-replicar';
    btnReplicar.textContent = 'Replicar 1ª linha';

    barraTopo.appendChild(controlesEsq);
    barraTopo.appendChild(btnReplicar);

    // Tabela de itens recebidos
    const tabelaWrapper = document.createElement('div');
    tabelaWrapper.className = 'entrada-tabela-wrapper';

    const tabela = document.createElement('table');
    tabela.className = 'entrada-tabela';

    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');

    [
        { texto: '#', centro: true },
        { texto: 'Marca *', centro: false },
        { texto: 'Validade *', centro: false },
        { texto: `Quantidade (${unidade}) *`, centro: false },
        { texto: 'Local de armazenamento *', centro: false },
        { texto: 'Ações', centro: true }
    ].forEach(({ texto, centro }) => {
        const th = document.createElement('th');
        th.textContent = texto;
        if (centro) th.className = 'col-centro';
        trHead.appendChild(th);
    });

    thead.appendChild(trHead);
    const tbody = document.createElement('tbody');

    tabela.appendChild(thead);
    tabela.appendChild(tbody);
    tabelaWrapper.appendChild(tabela);

    const btnAddLinha = document.createElement('button');
    btnAddLinha.type = 'button';
    btnAddLinha.className = 'entrada-btn-add-linha';
    btnAddLinha.textContent = '+ Adicionar linha';

    // Informações da movimentação
    const secMov = document.createElement('div');
    const tituloMov = document.createElement('h3');
    tituloMov.className = 'entrada-secao-titulo';
    tituloMov.textContent = 'Informações da movimentação';

    const gridMov = document.createElement('div');
    gridMov.className = 'entrada-grid-2';

    const selectMotivo = document.createElement('select');
    selectMotivo.name = 'motivo';
    selectMotivo.required = true;

    ['Reposição de estoque', 'Compra / Nota Fiscal', 'Devolução', 'Ajuste de inventário'].forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        selectMotivo.appendChild(opt);
    });

    const inputObs = document.createElement('input');
    inputObs.type = 'text';
    inputObs.name = 'obs';
    inputObs.placeholder = 'Ex: Recebimento de 3 pacotes de 5 kg.';

    gridMov.appendChild(criarCampoEntrada('Motivo', selectMotivo, true));
    gridMov.appendChild(criarCampoEntrada('Observação', inputObs, false));

    secMov.appendChild(tituloMov);
    secMov.appendChild(gridMov);

    // Resumo de saldos (Saldo anterior / Entrada total / Saldo final)
    const saldosGrid = document.createElement('div');
    saldosGrid.className = 'entrada-saldos-grid';

    const cardAnterior = criarCardSaldo('', '/public/assets/caixa.png', 'Saldo anterior');
    const cardEntrada = criarCardSaldo('total-entrada', '➔', 'Entrada total');
    const cardFinal = criarCardSaldo('saldo-final', '/public/assets/caixa.png', 'Saldo final');

    cardAnterior.valorEl.textContent = `${formatarNumero(saldoAtual)} ${unidade}`;
    cardEntrada.valorEl.textContent = `+ 0 ${unidade}`;
    cardFinal.valorEl.textContent = `${formatarNumero(saldoAtual)} ${unidade}`;

    saldosGrid.appendChild(cardAnterior.card);
    saldosGrid.appendChild(cardEntrada.card);
    saldosGrid.appendChild(cardFinal.card);

    // Rodapé
    const footer = document.createElement('div');
    footer.className = 'registrar-entrada-footer';

    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'btn-cancelar-entrada';
    btnCancelar.textContent = 'Cancelar';

    const btnConfirmar = document.createElement('button');
    btnConfirmar.type = 'submit';
    btnConfirmar.className = 'btn-confirmar-entrada';
    btnConfirmar.textContent = '✓ Confirmar entrada';

    footer.appendChild(btnCancelar);
    footer.appendChild(btnConfirmar);

    form.appendChild(barraTopo);
    form.appendChild(tabelaWrapper);
    form.appendChild(btnAddLinha);
    form.appendChild(secMov);
    form.appendChild(saldosGrid);
    form.appendChild(footer);

    popup.appendChild(header);
    popup.appendChild(resumoBanner);
    popup.appendChild(form);
    overlay.appendChild(popup);
    container.appendChild(overlay);

    const atualizarSaldos = () => {
        const linhas = [...tbody.querySelectorAll('tr')];
        inputQtdLinhas.value = linhas.length;

        let entradaTotal = 0;
        linhas.forEach((tr, idx) => {
            tr.querySelector('.col-idx').textContent = idx + 1;
            const val = parseFloat(tr.querySelector('.entrada-item-qtd')?.value) || 0;
            entradaTotal += val;
        });

        const saldoFinal = saldoAtual + entradaTotal;
        cardEntrada.valorEl.textContent = `+ ${formatarNumero(entradaTotal)} ${unidade}`;
        cardFinal.valorEl.textContent = `${formatarNumero(saldoFinal)} ${unidade}`;
    };

    const criarLinha = (dados = {}) => {
        const tr = document.createElement('tr');

        const tdIdx = document.createElement('td');
        tdIdx.className = 'col-idx col-centro';

        const tdMarca = document.createElement('td');
        const inputMarca = document.createElement('input');
        inputMarca.type = 'text';
        inputMarca.className = 'entrada-item-marca';
        inputMarca.required = true;
        inputMarca.placeholder = 'Marca';
        inputMarca.value = dados.marca || '';
        tdMarca.appendChild(inputMarca);

        const tdValidade = document.createElement('td');
        const inputValidade = document.createElement('input');
        inputValidade.type = 'date';
        inputValidade.className = 'entrada-item-validade';
        inputValidade.required = true;
        inputValidade.value = dados.validade || '';
        tdValidade.appendChild(inputValidade);

        const tdQtd = document.createElement('td');
        const inputQtd = document.createElement('input');
        inputQtd.type = 'number';
        inputQtd.className = 'entrada-item-qtd';
        inputQtd.required = true;
        inputQtd.min = '0.001';
        inputQtd.step = 'any';
        inputQtd.placeholder = '0';
        inputQtd.value = dados.quantidade ?? '';
        inputQtd.addEventListener('input', atualizarSaldos);
        tdQtd.appendChild(inputQtd);

        const tdLocal = document.createElement('td');
        const selectLocal = document.createElement('select');
        selectLocal.className = 'entrada-item-local';
        selectLocal.required = true;

        ['', 'Despensa 01', 'Despensa 02', 'Câmara Fria'].forEach((loc) => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = loc || 'Selecione...';
            if (dados.local === loc) opt.selected = true;
            selectLocal.appendChild(opt);
        });
        tdLocal.appendChild(selectLocal);

        const tdAcoes = document.createElement('td');
        tdAcoes.className = 'col-centro';
        const btnRemover = document.createElement('button');
        btnRemover.type = 'button';
        btnRemover.className = 'entrada-btn-remover';
        btnRemover.title = 'Remover';

        const iconeLixeira = document.createElement('img');
        iconeLixeira.src = '/public/assets/lixeira.vermelha.png';
        iconeLixeira.alt = 'Remover';
        iconeLixeira.className = 'entrada-btn-remover-icone';
        btnRemover.appendChild(iconeLixeira);

        btnRemover.addEventListener('click', () => {
            if (tbody.querySelectorAll('tr').length > 1) {
                tr.remove();
                atualizarSaldos();
            }
        });
        tdAcoes.appendChild(btnRemover);

        tr.appendChild(tdIdx);
        tr.appendChild(tdMarca);
        tr.appendChild(tdValidade);
        tr.appendChild(tdQtd);
        tr.appendChild(tdLocal);
        tr.appendChild(tdAcoes);

        tbody.appendChild(tr);
        atualizarSaldos();
    };

    criarLinha();

    btnAddLinha.addEventListener('click', () => criarLinha());
    btnMais.addEventListener('click', () => criarLinha());
    btnMenos.addEventListener('click', () => {
        if (tbody.querySelectorAll('tr').length > 1) {
            tbody.lastElementChild.remove();
            atualizarSaldos();
        }
    });

    btnReplicar.addEventListener('click', () => {
        const primeira = tbody.querySelector('tr');
        if (!primeira) return;
        criarLinha({
            marca: primeira.querySelector('.entrada-item-marca').value,
            validade: primeira.querySelector('.entrada-item-validade').value,
            quantidade: primeira.querySelector('.entrada-item-qtd').value,
            local: primeira.querySelector('.entrada-item-local').value
        });
    });

    requestAnimationFrame(() => {
        overlay.classList.add('ativo');
    });

    const fecharModal = () => {
        overlay.classList.remove('ativo');
        setTimeout(() => container.remove(), 250);
    };

    btnFechar.addEventListener('click', fecharModal);
    btnCancelar.addEventListener('click', fecharModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModal();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const itens = [...tbody.querySelectorAll('tr')].map((tr) => ({
            marca: tr.querySelector('.entrada-item-marca').value.trim(),
            validade: tr.querySelector('.entrada-item-validade').value,
            quantidade: Number(tr.querySelector('.entrada-item-qtd').value),
            local_armazenamento: tr.querySelector('.entrada-item-local').value
        }));

        const entradaTotal = itens.reduce((acc, item) => acc + item.quantidade, 0);

        const payload = {
            id_insumo: insumo.id_insumo ?? null,
            nome: nomeInsumo,
            data_recebimento: inputDataRec.value,
            motivo: selectMotivo.value,
            obs: inputObs.value.trim(),
            saldo_anterior: saldoAtual,
            entrada_total: entradaTotal,
            saldo_final: saldoAtual + entradaTotal,
            itens
        };

        console.log('Dados da entrada prontos para envio:', payload);
        //  alert(`Entrada de +${entradaTotal} ${unidade} registrada para "${nomeInsumo}"!`);
        if (typeof onConfirmar === 'function') {
            onConfirmar(payload);
        }
        fecharModal();
    });

    return container;
};