function criarSelectFiltro(id, opcoes) {
    const select = document.createElement('select');
    select.id = id;
    select.className = 'mov-filtro-select';

    opcoes.forEach(({ value, label }) => {
        const opt = document.createElement('option');
        opt.value = value;
        opt.textContent = label;
        select.appendChild(opt);
    });

    return select;
}

export function criarFiltrosMovimentacao({ onFiltrar, onLimpar } = {}) {
    const card = document.createElement('div');
    card.className = 'mov-filtros-card';

    const campos = document.createElement('div');
    campos.className = 'mov-filtros-campos';

    const selectTipo = criarSelectFiltro('filtro-tipo', [
        { value: '', label: 'Tipo: Todos' },
        { value: 'Entrada', label: 'Tipo: Entrada' },
        { value: 'Saída', label: 'Tipo: Saída' },
        { value: 'Ajuste', label: 'Tipo: Ajuste' }
    ]);

    const selectLocal = criarSelectFiltro('filtro-local', [
        { value: '', label: 'Local: Todos os Locais' },
        { value: 'Despensa Central', label: 'Local: Despensa Central' },
        { value: 'Câmara Fria 1 (Carnes)', label: 'Local: Câmara Fria 1 (Carnes)' },
        { value: 'Câmara Fria 2 (Laticínios)', label: 'Local: Câmara Fria 2 (Laticínios)' },
        { value: 'Despensa do Dia', label: 'Local: Despensa do Dia' }
    ]);

    const selectCategoria = criarSelectFiltro('filtro-categoria', [
        { value: '', label: 'Categoria: Todas' },
        { value: 'Secos', label: 'Categoria: Secos' },
        { value: 'Carnes', label: 'Categoria: Carnes' },
        { value: 'Laticínios', label: 'Categoria: Laticínios' },
        { value: 'Hortifrúti', label: 'Categoria: Hortifrúti' }
    ]);

    const inputPeriodo = document.createElement('input');
    inputPeriodo.type = 'text';
    inputPeriodo.id = 'filtro-periodo';
    inputPeriodo.className = 'mov-filtro-data';
    inputPeriodo.placeholder = 'Período (ex: 15/12/2026)';

    campos.appendChild(selectTipo);
    campos.appendChild(selectLocal);
    campos.appendChild(selectCategoria);
    campos.appendChild(inputPeriodo);

    const acoes = document.createElement('div');
    acoes.className = 'mov-filtros-acoes';

    const btnLimpar = document.createElement('button');
    btnLimpar.type = 'button';
    btnLimpar.className = 'mov-btn-limpar';
    btnLimpar.textContent = 'Limpar filtros';

    const btnFiltrar = document.createElement('button');
    btnFiltrar.type = 'button';
    btnFiltrar.className = 'mov-btn-filtrar';
    btnFiltrar.textContent = '▼ Filtrar';

    acoes.appendChild(btnLimpar);
    acoes.appendChild(btnFiltrar);

    card.appendChild(campos);
    card.appendChild(acoes);

    const obterFiltros = () => ({
        tipo: selectTipo.value,
        local: selectLocal.value,
        categoria: selectCategoria.value,
        periodo: inputPeriodo.value.trim().toLowerCase()
    });

    const dispararFiltro = () => {
        if (typeof onFiltrar === 'function') onFiltrar(obterFiltros());
    };

    btnFiltrar.addEventListener('click', dispararFiltro);
    selectTipo.addEventListener('change', dispararFiltro);
    selectLocal.addEventListener('change', dispararFiltro);
    selectCategoria.addEventListener('change', dispararFiltro);
    inputPeriodo.addEventListener('input', dispararFiltro);

    btnLimpar.addEventListener('click', () => {
        selectTipo.value = '';
        selectLocal.value = '';
        selectCategoria.value = '';
        inputPeriodo.value = '';
        if (typeof onLimpar === 'function') onLimpar();
    });

    return card;
}