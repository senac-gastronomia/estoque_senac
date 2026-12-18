function garantirEstiloNovoInsumo() {
    if (!document.querySelector('link[href*="css/novoInsumo.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/novoInsumo.css';
        document.head.appendChild(link);
    }
}

function criarCampo(labelTexto, inputEl, obrigatorio = false) {
    const wrapper = document.createElement('div');
    wrapper.className = 'novo-insumo-campo';

    const label = document.createElement('label');
    label.textContent = labelTexto;

    if (obrigatorio) {
        const asterisco = document.createElement('span');
        asterisco.className = 'campo-obrigatorio';
        asterisco.textContent = ' *';
        label.appendChild(asterisco);
    }

    wrapper.appendChild(label);
    wrapper.appendChild(inputEl);
    return wrapper;
}

function criarTituloSecao(texto) {
    const h3 = document.createElement('h3');
    h3.className = 'novo-insumo-secao-titulo';
    h3.textContent = texto;
    return h3;
}

function abrirModalGerenciador({
    titulo,
    subtitulo,
    nomeSecao,
    placeholder,
    itens,
    permitirSelecao = false,
    textoConfirmar = 'Concluir',
    textoInfo,
    aoAlterar,
    aoConfirmar
}) {
    let itensAtuais = [...itens];
    let selecionado = permitirSelecao ? '' : null;

    const overlay = document.createElement('div');
    overlay.className = 'gerenciador-insumo-overlay';

    const popup = document.createElement('div');
    popup.className = 'gerenciador-insumo-popup';

    const header = document.createElement('div');
    header.className = 'gerenciador-insumo-header';

    const tituloBox = document.createElement('div');

    const h2 = document.createElement('h2');
    h2.textContent = titulo;

    const descricao = document.createElement('p');
    descricao.textContent = subtitulo;

    tituloBox.append(h2, descricao);

    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'gerenciador-insumo-fechar';
    fechar.textContent = '×';

    header.append(tituloBox, fechar);

    const secao = document.createElement('div');

    const secaoTitulo = document.createElement('h3');
    secaoTitulo.className = 'gerenciador-insumo-secao-titulo';
    secaoTitulo.textContent = nomeSecao;

    const campo = document.createElement('div');
    campo.className = 'gerenciador-insumo-campo';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = placeholder;

    const btnAdicionar = document.createElement('button');
    btnAdicionar.type = 'button';
    btnAdicionar.className = 'gerenciador-insumo-btn-adicionar';
    btnAdicionar.textContent = '+ Adicionar';

    campo.append(input, btnAdicionar);

    const listaTitulo = document.createElement('div');
    listaTitulo.className = 'gerenciador-insumo-lista-titulo';
    listaTitulo.textContent = permitirSelecao
        ? 'Categorias existentes'
        : 'Locais cadastrados';

    const lista = document.createElement('div');
    lista.className = 'gerenciador-insumo-lista';

    secao.append(secaoTitulo, campo, listaTitulo, lista);

    const info = document.createElement('div');
    info.className = 'gerenciador-insumo-info';
    info.textContent = textoInfo;

    const footer = document.createElement('div');
    footer.className = 'gerenciador-insumo-footer';

    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'gerenciador-insumo-btn-cancelar';
    cancelar.textContent = 'Cancelar';

    const confirmar = document.createElement('button');
    confirmar.type = 'button';
    confirmar.className = 'gerenciador-insumo-btn-confirmar';
    confirmar.textContent = permitirSelecao
        ? 'Confirmar seleção'
        : textoConfirmar;

    footer.append(cancelar, confirmar);

    popup.append(header, secao, info, footer);
    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    const fecharModal = () => {
        overlay.classList.remove('ativo');
        setTimeout(() => overlay.remove(), 250);
    };

    const renderizarLista = () => {
        lista.innerHTML = '';

        if (itensAtuais.length === 0) {
            const vazio = document.createElement('div');
            vazio.className = 'gerenciador-insumo-vazio';
            vazio.textContent = 'Nenhum registro cadastrado.';
            lista.appendChild(vazio);
            return;
        }

        itensAtuais.forEach((nome) => {
            const item = document.createElement('div');
            item.className = 'gerenciador-insumo-item';

            if (selecionado === nome) {
                item.classList.add('selecionado');
            }

            const nomeItem = document.createElement('span');
            nomeItem.className = 'gerenciador-insumo-item-nome';
            nomeItem.textContent = nome;

            const acoes = document.createElement('div');
            acoes.className = 'gerenciador-insumo-acoes';

            const editar = document.createElement('button');
            editar.type = 'button';
            editar.className = 'gerenciador-insumo-btn-editar';
            editar.textContent = '✎ Editar';

            editar.addEventListener('click', (e) => {
                e.stopPropagation();

                const novoNome = prompt('Digite o novo nome:', nome);

                if (!novoNome || !novoNome.trim()) return;

                const valor = novoNome.trim();

                if (itensAtuais.some(
                    item => item.toLowerCase() === valor.toLowerCase()
                    && item !== nome
                )) {
                    alert('Este nome já está cadastrado.');
                    return;
                }

                itensAtuais = itensAtuais.map(
                    item => item === nome ? valor : item
                );

                if (selecionado === nome) selecionado = valor;

                aoAlterar?.([...itensAtuais]);
                renderizarLista();
            });

            const excluir = document.createElement('button');
            excluir.type = 'button';
            excluir.className = 'gerenciador-insumo-btn-excluir';
            excluir.textContent = '♜';

            excluir.addEventListener('click', (e) => {
                e.stopPropagation();

                if (!confirm(`Deseja excluir "${nome}"?`)) return;

                itensAtuais = itensAtuais.filter(
                    item => item !== nome
                );

                if (selecionado === nome) selecionado = '';

                aoAlterar?.([...itensAtuais]);
                renderizarLista();
            });

            acoes.append(editar, excluir);
            item.append(nomeItem, acoes);

            item.addEventListener('click', () => {
                if (!permitirSelecao) return;

                selecionado = nome;
                renderizarLista();
            });

            lista.appendChild(item);
        });
    };

    const adicionar = () => {
        const nome = input.value.trim();

        if (!nome) {
            alert('Digite um nome antes de adicionar.');
            input.focus();
            return;
        }

        if (itensAtuais.some(
            item => item.toLowerCase() === nome.toLowerCase()
        )) {
            alert('Este registro já existe.');
            return;
        }

        itensAtuais.push(nome);
        input.value = '';

        aoAlterar?.([...itensAtuais]);
        renderizarLista();
        input.focus();
    };

    btnAdicionar.addEventListener('click', adicionar);

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            adicionar();
        }
    });

    fechar.addEventListener('click', fecharModal);
    cancelar.addEventListener('click', fecharModal);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModal();
    });

    confirmar.addEventListener('click', () => {
        if (permitirSelecao && !selecionado) {
            alert('Selecione uma categoria da lista.');
            return;
        }

        aoConfirmar?.({
            itens: [...itensAtuais],
            selecionado
        });

        fecharModal();
    });

    renderizarLista();

    requestAnimationFrame(() => {
        overlay.classList.add('ativo');
    });

    return overlay;
}

export const renderNovoInsumo = () => {
    garantirEstiloNovoInsumo();

    const container = document.createElement('div');
    container.className = 'modal-novo-insumo-container';

    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const popup = document.createElement('div');
    popup.className = 'popup novo-insumo-popup';

    // Cabeçalho
    const header = document.createElement('div');
    header.className = 'novo-insumo-header';

    const headerInfo = document.createElement('div');
    headerInfo.className = 'novo-insumo-header-info';

    const badge = document.createElement('div');
    badge.className = 'novo-insumo-icone-badge';

    const iconeBadge = document.createElement('img');
    iconeBadge.src = '/public/assets/caixa.png';
    iconeBadge.alt = 'Novo insumo';
    iconeBadge.className = 'novo-insumo-icone-img';

    badge.appendChild(iconeBadge);

    const textosHeader = document.createElement('div');
    const titulo = document.createElement('h2');
    titulo.className = 'novo-insumo-titulo';
    titulo.textContent = 'Novo insumo';

    const subtitulo = document.createElement('p');
    subtitulo.className = 'novo-insumo-subtitulo';
    subtitulo.textContent = 'Cadastre um novo insumo e registre o recebimento inicial do estoque.';

    textosHeader.appendChild(titulo);
    textosHeader.appendChild(subtitulo);
    headerInfo.appendChild(badge);
    headerInfo.appendChild(textosHeader);

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.className = 'novo-insumo-btn-fechar';
    btnFechar.textContent = '✕';

    header.appendChild(headerInfo);
    header.appendChild(btnFechar);

    // Formulário
    const form = document.createElement('form');
    form.className = 'form-novo-insumo';

    // Seção 1: Informações do insumo
    const secInfo = document.createElement('div');
    secInfo.appendChild(criarTituloSecao('Informações do insumo'));

    const linha1 = document.createElement('div');
    linha1.className = 'novo-insumo-grid-2';

    const inputNome = document.createElement('input');
    inputNome.type = 'text';
    inputNome.name = 'nome';
    inputNome.required = true;
    inputNome.placeholder = 'Ex: Chocolate em pó';

    const inputDescricao = document.createElement('input');
    inputDescricao.type = 'text';
    inputDescricao.name = 'descricao';
    inputDescricao.placeholder = 'Ex: Chocolate em pó 50% cacau para preparações culinárias.';

    linha1.appendChild(criarCampo('Nome do insumo', inputNome, true));
    linha1.appendChild(criarCampo('Descrição', inputDescricao, false));

    const linha2 = document.createElement('div');
    linha2.className = 'novo-insumo-grid-3';

    const selectCategoria = document.createElement('select');
    selectCategoria.name = 'categoria';
    selectCategoria.required = true;

    const categorias = [
        { value: '', label: 'Selecione...' },
        { value: 'Proteínas Animais', label: 'Proteínas Animais' },
        { value: 'FVL (Frutas, Legumes, Vegetais)', label: 'FVL (Frutas, Legumes, Vegetais)' },
        { value: 'Laticínios', label: 'Laticínios' },
        { value: 'Bebidas', label: 'Bebidas' },
        { value: 'Farináceos', label: 'Farináceos' },
        { value: 'Confeitaria', label: 'Confeitaria' },
        { value: 'Óleos e Gorduras', label: 'Óleos e Gorduras' },
        { value: 'Condimentos', label: 'Condimentos' }
    ];


    // Categorias e locais gerenciáveis
    let categoriasGerenciadas = categorias
        .filter(c => c.value !== '')
        .map(c => c.value);

    let locaisArmazenamento = [
        'Despensa 01',
        'Despensa 02',
        'Câmara Fria',
        'Refrigerador 01',
        'Freezer 01',
        'Prateleira de Secos',
        'Estoque Central'
    ];


    categorias.forEach(({ value, label }) => {
        const opt = document.createElement('option');
        opt.value = value;
        opt.textContent = label;
        selectCategoria.appendChild(opt);
    });

    const selectUnidade = document.createElement('select');
    selectUnidade.name = 'unidade_medida';
    selectUnidade.required = true;

    ['kg', 'g', 'L', 'ml', 'Unidade', 'Caixa'].forEach((un) => {
        const opt = document.createElement('option');
        opt.value = un;
        opt.textContent = un;
        selectUnidade.appendChild(opt);
    });

    const inputEstoqueMin = document.createElement('input');
    inputEstoqueMin.type = 'number';
    inputEstoqueMin.name = 'estoque_minimo';
    inputEstoqueMin.min = '0';
    inputEstoqueMin.step = 'any';
    inputEstoqueMin.value = '0';
    inputEstoqueMin.required = true;

    linha2.appendChild(criarCampo('Categoria', selectCategoria, true));


    // Botão para abrir gerenciamento de categorias
    const campoCategoria = linha2.children[0];
    const labelCategoria = campoCategoria.querySelector('label');

    const linhaLabelCategoria = document.createElement('div');
    linhaLabelCategoria.className = 'novo-insumo-label-com-acao';

    campoCategoria.insertBefore(
        linhaLabelCategoria,
        selectCategoria
    );

    linhaLabelCategoria.appendChild(labelCategoria);

    const btnCategorias = document.createElement('button');
    btnCategorias.type = 'button';
    btnCategorias.className = 'btn-abrir-gerenciador';
    btnCategorias.textContent = '+';
    btnCategorias.title = 'Gerenciar categorias';

    linhaLabelCategoria.appendChild(btnCategorias);

    const atualizarCategorias = () => {
        const valorAtual = selectCategoria.value;

        selectCategoria.innerHTML = '';

        const opcaoInicial = document.createElement('option');
        opcaoInicial.value = '';
        opcaoInicial.textContent = 'Selecione...';
        selectCategoria.appendChild(opcaoInicial);

        categoriasGerenciadas.forEach(nome => {
            const opcao = document.createElement('option');
            opcao.value = nome;
            opcao.textContent = nome;
            selectCategoria.appendChild(opcao);
        });

        if (categoriasGerenciadas.includes(valorAtual)) {
            selectCategoria.value = valorAtual;
        }
    };

    btnCategorias.addEventListener('click', () => {
        abrirModalGerenciador({
            titulo: 'Categorias de insumos',
            subtitulo: 'Selecione, adicione novas ou edite as categorias existentes.',
            nomeSecao: 'Nova categoria',
            placeholder: 'Digite o nome da categoria...',
            itens: categoriasGerenciadas,
            permitirSelecao: true,
            textoInfo: 'Selecione uma categoria da lista ou salve as alterações para concluir.',
            aoAlterar: (novasCategorias) => {
                categoriasGerenciadas = novasCategorias;
                atualizarCategorias();
            },
            aoConfirmar: ({ selecionado }) => {
                selectCategoria.value = selecionado;
            }
        });
    });

    linha2.appendChild(criarCampo('Unidade de medida', selectUnidade, true));
    linha2.appendChild(criarCampo('Estoque mínimo', inputEstoqueMin, true));

    secInfo.appendChild(linha1);
    secInfo.appendChild(linha2);

    // Seção 2: Recebimento inicial
    const secRecebimento = document.createElement('div');
    secRecebimento.appendChild(criarTituloSecao('Recebimento inicial'));

    const barraTopo = document.createElement('div');
    barraTopo.className = 'recebimento-barra-topo';

    const controlesEsq = document.createElement('div');
    controlesEsq.className = 'recebimento-controles-esq';

    const inputDataRec = document.createElement('input');
    inputDataRec.type = 'date';
    inputDataRec.name = 'data_recebimento';
    inputDataRec.required = true;

    const grupoQtdItens = document.createElement('div');
    grupoQtdItens.className = 'novo-insumo-campo';

    const labelQtdItens = document.createElement('label');
    labelQtdItens.textContent = 'Quantidade de itens recebidos';
    const astQtd = document.createElement('span');
    astQtd.className = 'campo-obrigatorio';
    astQtd.textContent = ' *';
    labelQtdItens.appendChild(astQtd);

    const qtdGrupo = document.createElement('div');
    qtdGrupo.className = 'recebimento-qtd-grupo';

    const btnMenos = document.createElement('button');
    btnMenos.type = 'button';
    btnMenos.className = 'btn-qtd-ajuste';
    btnMenos.textContent = '-';

    const inputQtdLinhas = document.createElement('input');
    inputQtdLinhas.type = 'number';
    inputQtdLinhas.className = 'input-qtd-linhas';
    inputQtdLinhas.min = '1';
    inputQtdLinhas.value = '1';
    inputQtdLinhas.readOnly = true;

    const btnMais = document.createElement('button');
    btnMais.type = 'button';
    btnMais.className = 'btn-qtd-ajuste';
    btnMais.textContent = '+';

    const btnReplicar = document.createElement('button');
    btnReplicar.type = 'button';
    btnReplicar.className = 'btn-replicar-linha';
    btnReplicar.textContent = 'Replicar 1ª linha';

    qtdGrupo.appendChild(btnMenos);
    qtdGrupo.appendChild(inputQtdLinhas);
    qtdGrupo.appendChild(btnMais);
    qtdGrupo.appendChild(btnReplicar);

    grupoQtdItens.appendChild(labelQtdItens);
    grupoQtdItens.appendChild(qtdGrupo);

    controlesEsq.appendChild(criarCampo('Data de recebimento', inputDataRec, true));
    controlesEsq.appendChild(grupoQtdItens);

    const totalBox = document.createElement('div');
    totalBox.className = 'total-recebido-box';

    const totalLabel = document.createElement('div');
    totalLabel.className = 'total-recebido-label';
    totalLabel.textContent = 'Total recebido';

    const totalValor = document.createElement('div');
    totalValor.className = 'total-recebido-valor';
    totalValor.textContent = '0,000 kg';

    totalBox.appendChild(totalLabel);
    totalBox.appendChild(totalValor);

    barraTopo.appendChild(controlesEsq);
    barraTopo.appendChild(totalBox);

    const tabelaWrapper = document.createElement('div');
    tabelaWrapper.className = 'tabela-recebimento-wrapper';

    const tabela = document.createElement('table');
    tabela.className = 'tabela-recebimento';

    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');

    [
        { texto: '#', centro: true },
        { texto: 'Marca *', centro: false },
        { texto: 'Lote *', centro: false },
        { texto: 'Validade *', centro: false },
        { texto: 'Quantidade *', centro: false },
        { texto: 'Local de armazenamento *', centro: false },
        { texto: 'Ações', centro: true }
    ].forEach(({ texto, centro }) => {
        const th = document.createElement('th');
        th.textContent = texto;
        if (centro) th.className = 'col-centro';
        trHead.appendChild(th);
    });


    // Botão para gerenciar locais de armazenamento
    const thLocal = trHead.children[5];

    const btnLocais = document.createElement('button');
    btnLocais.type = 'button';
    btnLocais.className = 'btn-adicionar-local-titulo';
    btnLocais.textContent = '+';
    btnLocais.title = 'Gerenciar locais de armazenamento';

    thLocal.appendChild(btnLocais);

    // Atualiza todos os selects de locais da tabela
    const atualizarLocais = () => {
        tbody.querySelectorAll('.item-local').forEach(select => {
            const valorAtual = select.value;

            select.innerHTML = '';

            const opcaoInicial = document.createElement('option');
            opcaoInicial.value = '';
            opcaoInicial.textContent = 'Selecione...';
            select.appendChild(opcaoInicial);

            locaisArmazenamento.forEach(nome => {
                const opcao = document.createElement('option');
                opcao.value = nome;
                opcao.textContent = nome;
                select.appendChild(opcao);
            });

            if (locaisArmazenamento.includes(valorAtual)) {
                select.value = valorAtual;
            }
        });
    };

    btnLocais.addEventListener('click', () => {
        abrirModalGerenciador({
            titulo: 'Locais de armazenamento',
            subtitulo: 'Gerencie os locais, adicione novos ou edite os existentes.',
            nomeSecao: 'Novo local de armazenamento',
            placeholder: 'Ex.: Despensa 03, Câmara Fria 02, Prateleira B...',
            itens: locaisArmazenamento,
            permitirSelecao: false,
            textoConfirmar: 'Concluir',
            textoInfo: 'O local de armazenamento pode ser associado aos insumos durante o registro de entrada.',
            aoAlterar: (novosLocais) => {
                locaisArmazenamento = novosLocais;
                atualizarLocais();
            }
        });
    });


    thead.appendChild(trHead);
    const tbody = document.createElement('tbody');

    tabela.appendChild(thead);
    tabela.appendChild(tbody);
    tabelaWrapper.appendChild(tabela);

    const btnAddLinha = document.createElement('button');
    btnAddLinha.type = 'button';
    btnAddLinha.className = 'btn-adicionar-linha';
    btnAddLinha.textContent = '+ Adicionar linha';

    secRecebimento.appendChild(barraTopo);
    secRecebimento.appendChild(tabelaWrapper);
    secRecebimento.appendChild(btnAddLinha);

    // Seção 3: Informações da movimentação
    const secMov = document.createElement('div');
    secMov.appendChild(criarTituloSecao('Informações da movimentação'));

    const linhaMov = document.createElement('div');
    linhaMov.className = 'novo-insumo-grid-2';

    const inputMotivo = document.createElement('input');
    inputMotivo.type = 'text';
    inputMotivo.name = 'motivo';
    inputMotivo.required = true;
    inputMotivo.value = 'Recebimento de mercadoria';

    const inputObs = document.createElement('input');
    inputObs.type = 'text';
    inputObs.name = 'obs';
    inputObs.placeholder = 'Ex: Compra conforme nota fiscal nº 123456.';

    linhaMov.appendChild(criarCampo('Motivo', inputMotivo, true));
    linhaMov.appendChild(criarCampo('Observação', inputObs, false));
    secMov.appendChild(linhaMov);

    // Rodapé
    const footer = document.createElement('div');
    footer.className = 'novo-insumo-footer';

    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'btn-cancelar-insumo';
    btnCancelar.textContent = 'Cancelar';

    const btnCadastrar = document.createElement('button');
    btnCadastrar.type = 'submit';
    btnCadastrar.className = 'btn-cadastrar-insumo';
    btnCadastrar.textContent = '✓ Cadastrar insumo';

    footer.appendChild(btnCancelar);
    footer.appendChild(btnCadastrar);

    form.appendChild(secInfo);
    form.appendChild(secRecebimento);
    form.appendChild(secMov);
    form.appendChild(footer);

    popup.appendChild(header);
    popup.appendChild(form);
    overlay.appendChild(popup);
    container.appendChild(overlay);

    // Atualização do total e numeração das linhas
    const atualizarTotalEIndices = () => {
        const linhas = [...tbody.querySelectorAll('tr')];
        inputQtdLinhas.value = linhas.length;
        let soma = 0;

        linhas.forEach((tr, idx) => {
            tr.querySelector('.col-idx').textContent = idx + 1;
            const qtdInput = tr.querySelector('.item-quantidade');
            soma += parseFloat(qtdInput?.value) || 0;
        });

        totalValor.textContent = `${soma.toFixed(3).replace('.', ',')} ${selectUnidade.value || 'kg'}`;
    };

    const criarLinhaItem = (dados = {}) => {
        const tr = document.createElement('tr');

        const tdIdx = document.createElement('td');
        tdIdx.className = 'col-idx col-centro';

        const tdMarca = document.createElement('td');
        const inputMarca = document.createElement('input');
        inputMarca.type = 'text';
        inputMarca.className = 'item-marca';
        inputMarca.required = true;
        inputMarca.placeholder = 'Marca';
        inputMarca.value = dados.marca || '';
        tdMarca.appendChild(inputMarca);

        const tdLote = document.createElement('td');
        const inputLote = document.createElement('input');
        inputLote.type = 'text';
        inputLote.className = 'item-lote';
        inputLote.required = true;
        inputLote.placeholder = 'Lote';
        inputLote.value = dados.lote || '';
        tdLote.appendChild(inputLote);

        const tdValidade = document.createElement('td');
        const inputValidade = document.createElement('input');
        inputValidade.type = 'date';
        inputValidade.className = 'item-validade';
        inputValidade.required = true;
        inputValidade.value = dados.validade || '';
        tdValidade.appendChild(inputValidade);

        const tdQtd = document.createElement('td');
        const inputQtd = document.createElement('input');
        inputQtd.type = 'number';
        inputQtd.className = 'item-quantidade';
        inputQtd.required = true;
        inputQtd.min = '0.001';
        inputQtd.step = 'any';
        inputQtd.placeholder = '0,000';
        inputQtd.value = dados.quantidade ?? '';
        inputQtd.addEventListener('input', atualizarTotalEIndices);
        tdQtd.appendChild(inputQtd);

        const tdLocal = document.createElement('td');
        const selectLocal = document.createElement('select');
        selectLocal.className = 'item-local';
        selectLocal.required = true;

        ['', 'Despensa 01', 'Despensa 02', 'Câmara Fria'].forEach((loc) => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = loc || 'Selecione...';
            if (dados.local === loc) opt.selected = true;
            selectLocal.appendChild(opt);
        });
        tdLocal.appendChild(selectLocal);


        // Atualiza as opções com os locais cadastrados
        const valorLocalAtual = selectLocal.value;

        selectLocal.innerHTML = '';

        const opcaoLocalInicial = document.createElement('option');
        opcaoLocalInicial.value = '';
        opcaoLocalInicial.textContent = 'Selecione...';
        selectLocal.appendChild(opcaoLocalInicial);

        locaisArmazenamento.forEach(nome => {
            const opcao = document.createElement('option');
            opcao.value = nome;
            opcao.textContent = nome;
            selectLocal.appendChild(opcao);
        });

        if (locaisArmazenamento.includes(valorLocalAtual)) {
            selectLocal.value = valorLocalAtual;
        }


        const tdAcoes = document.createElement('td');
        tdAcoes.className = 'col-centro';
        const btnRemover = document.createElement('button');
        btnRemover.type = 'button';
        btnRemover.className = 'btn-remover-linha';
        btnRemover.title = 'Remover';
        btnRemover.textContent = '🗑';
        btnRemover.addEventListener('click', () => {
            if (tbody.querySelectorAll('tr').length > 1) {
                tr.remove();
                atualizarTotalEIndices();
            }
        });
        tdAcoes.appendChild(btnRemover);

        tr.appendChild(tdIdx);
        tr.appendChild(tdMarca);
        tr.appendChild(tdLote);
        tr.appendChild(tdValidade);
        tr.appendChild(tdQtd);
        tr.appendChild(tdLocal);
        tr.appendChild(tdAcoes);

        tbody.appendChild(tr);
        atualizarTotalEIndices();
    };

    criarLinhaItem();

    btnAddLinha.addEventListener('click', () => criarLinhaItem());
    btnMais.addEventListener('click', () => criarLinhaItem());
    btnMenos.addEventListener('click', () => {
        if (tbody.querySelectorAll('tr').length > 1) {
            tbody.lastElementChild.remove();
            atualizarTotalEIndices();
        }
    });

    btnReplicar.addEventListener('click', () => {
        const primeira = tbody.querySelector('tr');
        if (!primeira) return;
        criarLinhaItem({
            marca: primeira.querySelector('.item-marca').value,
            lote: primeira.querySelector('.item-lote').value,
            validade: primeira.querySelector('.item-validade').value,
            quantidade: primeira.querySelector('.item-quantidade').value,
            local: primeira.querySelector('.item-local').value
        });
    });

    selectUnidade.addEventListener('change', atualizarTotalEIndices);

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
            marca: tr.querySelector('.item-marca').value.trim(),
            lote: tr.querySelector('.item-lote').value.trim(),
            validade: tr.querySelector('.item-validade').value,
            quantidade: Number(tr.querySelector('.item-quantidade').value),
            local_armazenamento: tr.querySelector('.item-local').value
        }));

        const payload = {
            nome: inputNome.value.trim(),
            descricao: inputDescricao.value.trim(),
            categoria: selectCategoria.value,
            unidade_medida: selectUnidade.value,
            estoque_minimo: Number(inputEstoqueMin.value),
            data_recebimento: inputDataRec.value,
            motivo: inputMotivo.value.trim(),
            obs: inputObs.value.trim(),
            itens
        };

        console.log('Dados do novo insumo:', payload);
        alert(`Insumo "${payload.nome}" preparado com ${payload.itens.length} item(ns).`);
        fecharModal();
    });

    return container;
};