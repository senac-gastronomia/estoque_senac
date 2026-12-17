function garantirEstiloRegistrarSaida() {
    if (!document.querySelector('link[href*="css/registrarSaida.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/registrarSaida.css';
        document.head.appendChild(link);
    }
}

function criarCampoSaida(labelTexto, inputEl, obrigatorio = false) {
    const wrapper = document.createElement('div');
    wrapper.className = 'saida-campo';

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

function criarCardResumoSaida(classeExtra, iconeValor, rotuloTexto) {
    const card = document.createElement('div');
    card.className = `saida-resumo-card ${classeExtra || ''}`.trim();

    let icone;
    if (iconeValor.endsWith('.png')) {
        icone = document.createElement('img');
        icone.src = iconeValor;
        icone.alt = rotuloTexto;
        icone.className = 'saida-resumo-icone-img';
    } else {
        icone = document.createElement('span');
        icone.className = 'saida-resumo-icone';
        icone.textContent = iconeValor;
    }

    const info = document.createElement('div');
    const label = document.createElement('div');
    label.className = 'saida-resumo-label';
    label.textContent = rotuloTexto;

    const valor = document.createElement('div');
    valor.className = 'saida-resumo-valor';
    valor.textContent = '0';

    info.appendChild(label);
    info.appendChild(valor);
    card.appendChild(icone);
    card.appendChild(info);

    return { card, valorEl: valor };
}

export const renderRegistrarSaida = (insumo = {}) => {
    garantirEstiloRegistrarSaida();

    const nomeInsumo = insumo.nome || 'Farinha de trigo';
    const categoriaInsumo = insumo.categoria || 'Farináceos';
    const unidade = insumo.unidade_medida || 'kg';

    const lotesPadrao = [
        { marca: 'Dona Benta', validade: '20/01/2027', local: 'Despensa 01', disponivel: 5, selecionado: true, retirar: 5 },
        { marca: 'Renata', validade: '15/03/2027', local: 'Despensa 02', disponivel: 5, selecionado: false, retirar: 2 },
        { marca: 'Renata', validade: '20/06/2027', local: 'Despensa 02', disponivel: 5, selecionado: false, retirar: 0 }
    ];

    const itensDisponiveis = Array.isArray(insumo.itens) && insumo.itens.length > 0
        ? insumo.itens
        : lotesPadrao;

    const saldoAtual = Number(
        insumo.quantidade_disponivel ??
        itensDisponiveis.reduce((acc, item) => acc + (Number(item.disponivel) || 0), 0)
    );

    const container = document.createElement('div');
    container.className = 'modal-registrar-saida-container';

    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const popup = document.createElement('div');
    popup.className = 'popup registrar-saida-popup';

    // Cabeçalho
    const header = document.createElement('div');
    header.className = 'registrar-saida-header';

    const headerInfo = document.createElement('div');
    headerInfo.className = 'registrar-saida-header-info';

    const seta = document.createElement('span');
    seta.className = 'registrar-saida-seta';
    seta.textContent = '➔';

    const textosHeader = document.createElement('div');
    const titulo = document.createElement('h2');
    titulo.className = 'registrar-saida-titulo';
    titulo.textContent = 'Registrar saída';

    const subtitulo = document.createElement('p');
    subtitulo.className = 'registrar-saida-subtitulo';
    subtitulo.textContent = 'Registre a retirada de itens do insumo.';

    textosHeader.appendChild(titulo);
    textosHeader.appendChild(subtitulo);
    headerInfo.appendChild(seta);
    headerInfo.appendChild(textosHeader);

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.className = 'registrar-saida-btn-fechar';
    btnFechar.textContent = '✕';

    header.appendChild(headerInfo);
    header.appendChild(btnFechar);

    // Resumo do insumo
    const banner = document.createElement('div');
    banner.className = 'saida-insumo-banner';

    const bannerEsq = document.createElement('div');
    bannerEsq.className = 'saida-insumo-esq';

    const bannerIcone = document.createElement('img');
    bannerIcone.src = '/public/assets/caixa.png';
    bannerIcone.alt = 'Insumo';
    bannerIcone.className = 'saida-insumo-icone-img';

    const bannerTextos = document.createElement('div');
    const bannerNome = document.createElement('div');
    bannerNome.className = 'saida-insumo-nome';
    bannerNome.textContent = nomeInsumo;

    const bannerCat = document.createElement('div');
    bannerCat.className = 'saida-insumo-categoria';
    bannerCat.textContent = `Categoria: ${categoriaInsumo}`;

    bannerTextos.appendChild(bannerNome);
    bannerTextos.appendChild(bannerCat);
    bannerEsq.appendChild(bannerIcone);
    bannerEsq.appendChild(bannerTextos);

    const bannerDir = document.createElement('div');
    bannerDir.className = 'saida-insumo-dir';

    const bannerSaldoLabel = document.createElement('div');
    bannerSaldoLabel.className = 'saida-insumo-saldo-label';
    bannerSaldoLabel.textContent = 'Saldo atual';

    const bannerSaldoValor = document.createElement('div');
    bannerSaldoValor.className = 'saida-insumo-saldo-valor';
    bannerSaldoValor.textContent = `${saldoAtual.toFixed(3).replace('.', ',')} ${unidade}`;

    bannerDir.appendChild(bannerSaldoLabel);
    bannerDir.appendChild(bannerSaldoValor);

    banner.appendChild(bannerEsq);
    banner.appendChild(bannerDir);

    // Formulário
    const form = document.createElement('form');
    form.className = 'form-registrar-saida';

    // Seção 1: Itens disponíveis para retirada
    const secItens = document.createElement('div');
    secItens.appendChild(document.createElement('h3')).className = 'saida-secao-titulo';
    secItens.lastElementChild.textContent = 'Itens disponíveis para retirada';

    const tabelaWrapper = document.createElement('div');
    tabelaWrapper.className = 'saida-tabela-wrapper';

    const tabela = document.createElement('table');
    tabela.className = 'saida-tabela';

    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');

    [
        { texto: 'Selecionar', classe: 'col-centro' },
        { texto: 'Marca', classe: '' },
        { texto: 'Validade', classe: '' },
        { texto: 'Local', classe: '' },
        { texto: `Disponível (${unidade})`, classe: 'col-direita' },
        { texto: `Retirar (${unidade})`, classe: 'col-centro' }
    ].forEach(({ texto, classe }) => {
        const th = document.createElement('th');
        th.textContent = texto;
        if (classe) th.className = classe;
        trHead.appendChild(th);
    });

    thead.appendChild(trHead);
    const tbody = document.createElement('tbody');

    const linhasRefs = [];

    itensDisponiveis.forEach((item) => {
        const tr = document.createElement('tr');
        const disp = Number(item.disponivel) || 0;

        const tdSel = document.createElement('td');
        tdSel.className = 'col-centro';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'saida-checkbox';
        checkbox.checked = Boolean(item.selecionado);
        tdSel.appendChild(checkbox);

        const tdMarca = document.createElement('td');
        tdMarca.textContent = item.marca || '';

        const tdValidade = document.createElement('td');
        tdValidade.textContent = item.validade || '';

        const tdLocal = document.createElement('td');
        tdLocal.textContent = item.local || '';

        const tdDisp = document.createElement('td');
        tdDisp.className = 'col-direita';
        tdDisp.textContent = disp.toFixed(3).replace('.', ',');

        const tdRetirar = document.createElement('td');
        tdRetirar.className = 'col-centro';
        const inputRetirar = document.createElement('input');
        inputRetirar.type = 'number';
        inputRetirar.className = 'saida-input-retirar';
        inputRetirar.min = '0';
        inputRetirar.max = String(disp);
        inputRetirar.step = 'any';
        inputRetirar.value = item.retirar ?? 0;
        tdRetirar.appendChild(inputRetirar);

        tr.appendChild(tdSel);
        tr.appendChild(tdMarca);
        tr.appendChild(tdValidade);
        tr.appendChild(tdLocal);
        tr.appendChild(tdDisp);
        tr.appendChild(tdRetirar);

        tbody.appendChild(tr);
        linhasRefs.push({ item, checkbox, inputRetirar, disp });
    });

    tabela.appendChild(thead);
    tabela.appendChild(tbody);
    tabelaWrapper.appendChild(tabela);
    secItens.appendChild(tabelaWrapper);

    // Seção 2: Informações da movimentação
    const secMov = document.createElement('div');
    const tituloMov = document.createElement('h3');
    tituloMov.className = 'saida-secao-titulo';
    tituloMov.textContent = 'Informações da movimentação';

    const gridMov = document.createElement('div');
    gridMov.className = 'saida-grid-3';

    const inputDataRet = document.createElement('input');
    inputDataRet.type = 'date';
    inputDataRet.name = 'data_retirada';
    inputDataRet.required = true;

    const selectMotivo = document.createElement('select');
    selectMotivo.name = 'motivo';
    selectMotivo.required = true;

    [
        'Aula prática de panificação',
        'Aula prática de cozinha',
        'Requisição de turma',
        'Descarte / Perda',
        'Ajuste de estoque'
    ].forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        selectMotivo.appendChild(opt);
    });

    const inputObs = document.createElement('input');
    inputObs.type = 'text';
    inputObs.name = 'obs';
    inputObs.placeholder = 'Ex: Produção de pães na aula do curso.';

    gridMov.appendChild(criarCampoSaida('Data da retirada', inputDataRet, true));
    gridMov.appendChild(criarCampoSaida('Motivo', selectMotivo, true));
    gridMov.appendChild(criarCampoSaida('Observação', inputObs, false));

    secMov.appendChild(tituloMov);
    secMov.appendChild(gridMov);

    // Resumo (Total a retirar / Saldo final)
    const resumoGrid = document.createElement('div');
    resumoGrid.className = 'saida-resumo-grid';

    const cardRetirar = criarCardResumoSaida('total-retirar', '➔', 'Total a retirar');
    const cardFinal = criarCardResumoSaida('saldo-final', '/public/assets/caixa.png', 'Saldo final');

    resumoGrid.appendChild(cardRetirar.card);
    resumoGrid.appendChild(cardFinal.card);

    // Rodapé
    const footer = document.createElement('div');
    footer.className = 'registrar-saida-footer';

    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'btn-cancelar-saida';
    btnCancelar.textContent = 'Cancelar';

    const btnConfirmar = document.createElement('button');
    btnConfirmar.type = 'submit';
    btnConfirmar.className = 'btn-confirmar-saida';
    btnConfirmar.textContent = '✓ Confirmar saída';

    footer.appendChild(btnCancelar);
    footer.appendChild(btnConfirmar);

    form.appendChild(secItens);
    form.appendChild(secMov);
    form.appendChild(resumoGrid);
    form.appendChild(footer);

    popup.appendChild(header);
    popup.appendChild(banner);
    popup.appendChild(form);
    overlay.appendChild(popup);
    container.appendChild(overlay);

    const atualizarTotais = () => {
        let totalRetirar = 0;

        linhasRefs.forEach(({ checkbox, inputRetirar, disp }) => {
            let val = parseFloat(inputRetirar.value) || 0;
            if (val < 0) val = 0;
            if (val > disp) {
                val = disp;
                inputRetirar.value = String(disp);
            }
            if (checkbox.checked) {
                totalRetirar += val;
            }
        });

        const saldoFinal = Math.max(0, saldoAtual - totalRetirar);
        cardRetirar.valorEl.textContent = `${totalRetirar.toFixed(3).replace('.', ',')} ${unidade}`;
        cardFinal.valorEl.textContent = `${saldoFinal.toFixed(3).replace('.', ',')} ${unidade}`;
    };

    linhasRefs.forEach(({ checkbox, inputRetirar }) => {
        checkbox.addEventListener('change', atualizarTotais);
        inputRetirar.addEventListener('input', atualizarTotais);
    });

    atualizarTotais();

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

        const retiradas = linhasRefs
            .filter(({ checkbox, inputRetirar }) => checkbox.checked && (parseFloat(inputRetirar.value) || 0) > 0)
            .map(({ item, inputRetirar }) => ({
                marca: item.marca,
                validade: item.validade,
                local: item.local,
                quantidade_retirada: Number(inputRetirar.value)
            }));

        const totalRetirar = retiradas.reduce((acc, r) => acc + r.quantidade_retirada, 0);

        const payload = {
            id_insumo: insumo.id_insumo ?? null,
            nome: nomeInsumo,
            data_retirada: inputDataRet.value,
            motivo: selectMotivo.value,
            obs: inputObs.value.trim(),
            saldo_atual: saldoAtual,
            total_retirar: totalRetirar,
            saldo_final: Math.max(0, saldoAtual - totalRetirar),
            itens: retiradas
        };

        console.log('Dados da saída prontos para envio:', payload);
        alert(`Saída de ${totalRetirar.toFixed(3).replace('.', ',')} ${unidade} confirmada para "${nomeInsumo}"!`);
        fecharModal();
    });

    return container;
};