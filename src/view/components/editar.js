function garantirEstiloEditar() {
    if (!document.querySelector('link[href*="css/btnEditar.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/btnEditar.css';
        document.head.appendChild(link);
    }
}

export const editar = (insumo = {}, onConfirmar, categoriasDisponiveis = null) => {
    garantirEstiloEditar();

    const container = document.createElement('div');
    container.className = 'modal-editar-container';

    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const popup = document.createElement('div');
    popup.className = 'popup';

    const header = document.createElement('div');
    header.className = 'popupHeader';

    const headerText = document.createElement('div');
    headerText.className = 'headerText';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Editar insumo';

    const subtitulo = document.createElement('p');
    subtitulo.textContent = 'Atualize as informações básicas do insumo.';

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.textContent = '×';
    btnFechar.className = 'btnFechar';

    headerText.appendChild(titulo);
    headerText.appendChild(subtitulo);

    header.appendChild(headerText);
    header.appendChild(btnFechar);

    const form = document.createElement('form');
    form.className = 'formEditar';

    const tabelaCampos = document.createElement('div');
    tabelaCampos.className = 'tabelaCampos';

    const criarCampo = (nome, elemento) => {
        const campo = document.createElement('div');
        campo.className = 'campo';

        const label = document.createElement('label');
        label.textContent = nome;

        campo.appendChild(label);
        campo.appendChild(elemento);

        return campo;
    };

    const inputNome = document.createElement('input');
    inputNome.type = 'text';
    inputNome.placeholder = 'Ex: Farinha de trigo';
    inputNome.value = insumo.nome || '';
    inputNome.required = true;

    const campoNome = criarCampo('Nome do insumo *', inputNome);

    const descricao = document.createElement('textarea');
    descricao.placeholder = 'Digite uma descrição...';
    descricao.rows = 2;
    descricao.className = 'campoDescricao';
    descricao.value = insumo.descricao || '';

    const campoDescricao = criarCampo('Descrição', descricao);

    const selectCategoria = document.createElement('select');
    const categoriasPadrao = [
        'Farináceos',
        'Confeitaria',
        'Laticínios',
        'Óleos e gorduras',
        'Hortifruti',
        'Carnes',
        'Temperos',
        'Outros'
    ];

    const categorias = Array.isArray(categoriasDisponiveis) && categoriasDisponiveis.length > 0
        ? [...categoriasDisponiveis]
        : categoriasPadrao;

    const categoriaAtual = insumo.categoria?.nome ?? insumo.categoria ?? '';

    if (categoriaAtual && !categorias.includes(categoriaAtual)) {
        categorias.push(categoriaAtual);
    }

    categorias.forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        if (categoriaAtual === categoria) option.selected = true;
        selectCategoria.appendChild(option);
    });

    const campoCategoria = criarCampo('Categoria *', selectCategoria);

    const selectMedida = document.createElement('select');
    selectMedida.required = true;

    const medidas = [
        { value: 'kg', label: 'kg' },
        { value: 'g', label: 'g' },
        { value: 'L', label: 'L' },
        { value: 'ml', label: 'ml' },
        { value: 'un', label: 'Unidade' },
        { value: 'pct', label: 'Pacote' },
        { value: 'cx', label: 'Caixa' }
    ];

    const unidadeAtual = insumo.unidade_medida || insumo.unidade || 'kg';

    medidas.forEach(({ value, label }) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        if (unidadeAtual.toLowerCase() === value.toLowerCase()) option.selected = true;
        selectMedida.appendChild(option);
    });

    const campoMedida = criarCampo('Unidade de medida *', selectMedida);

    const inputQuantidade = document.createElement('input');
    inputQuantidade.type = 'number';
    inputQuantidade.min = '0';
    inputQuantidade.step = 'any';
    inputQuantidade.value = insumo.estoque_minimo ?? insumo.minimo ?? 0;
    inputQuantidade.required = true;

    const campoQuantidade = criarCampo('Estoque mínimo *', inputQuantidade);

    const saldoNum = insumo.quantidade_disponivel ?? insumo.saldo ?? 0;
    const inputSaldo = document.createElement('input');
    inputSaldo.type = 'text';
    inputSaldo.value = `${saldoNum} ${unidadeAtual}`;
    inputSaldo.readOnly = true;
    inputSaldo.className = 'saldoAtual';

    const campoSaldo = criarCampo('Saldo atual', inputSaldo);

    const linha1 = document.createElement('div');
    linha1.className = 'linhaCampos';
    linha1.appendChild(campoNome);
    linha1.appendChild(campoDescricao);

    const linha2 = document.createElement('div');
    linha2.className = 'linhaCampos';
    linha2.appendChild(campoCategoria);
    linha2.appendChild(campoMedida);

    const linha3 = document.createElement('div');
    linha3.className = 'linhaCampos';
    linha3.appendChild(campoQuantidade);
    linha3.appendChild(campoSaldo);

    tabelaCampos.appendChild(linha1);
    tabelaCampos.appendChild(linha2);
    tabelaCampos.appendChild(linha3);

    const aviso = document.createElement('div');
    aviso.className = 'aviso';

    const iconeAviso = document.createElement('span');
    iconeAviso.textContent = '!';

    const textoAviso = document.createElement('p');
    textoAviso.textContent = 'A quantidade em estoque só pode ser alterada por meio das ações de entrada e saída.';

    aviso.appendChild(iconeAviso);
    aviso.appendChild(textoAviso);

    const rodape = document.createElement('div');
    rodape.className = 'rodape';

    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.className = 'btnCancelar';

    const btnSalvar = document.createElement('button');
    btnSalvar.type = 'submit';
    btnSalvar.textContent = 'Salvar alterações';
    btnSalvar.className = 'btnSalvar';

    rodape.appendChild(btnCancelar);
    rodape.appendChild(btnSalvar);

    form.appendChild(tabelaCampos);
    form.appendChild(aviso);
    form.appendChild(rodape);

    popup.appendChild(header);
    popup.appendChild(form);

    overlay.appendChild(popup);
    container.appendChild(overlay);

    requestAnimationFrame(() => {
        overlay.classList.add('ativo');
    });

    const fecharModal = () => {
        overlay.classList.remove('ativo');
        setTimeout(() => {
            container.remove();
        }, 300);
    };

    btnFechar.addEventListener('click', fecharModal);
    btnCancelar.addEventListener('click', fecharModal);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) fecharModal();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const dadosAtualizados = {
            nome: inputNome.value.trim(),
            descricao: descricao.value.trim(),
            categoria: { nome: selectCategoria.value },
            unidade_medida: selectMedida.value,
            estoque_minimo: Number(inputQuantidade.value)
        };

        if (typeof onConfirmar === 'function') {
            onConfirmar(dadosAtualizados);
        }
        fecharModal();
    });

    return container;
};