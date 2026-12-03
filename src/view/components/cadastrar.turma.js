function criarTelaCadastroTurmaCurso() {
    let tipoSelecionado = 'Turma';

    // Dados fictícios iniciais para visualização na tabela
    let registrosCadastrados = [
        { id: 1, tipo: 'Turma', nome: 'Técnico em Gastronomia', codigo: 'TRM-01', turno: 'Matutino', docente: 'Prof. Carlos Silva' },
        { id: 2, tipo: 'Curso', nome: 'Confeitaria Avançada', codigo: 'GAS-2026', turno: 'Noturno', docente: '—' }
    ];

    const docentesDisponiveis = [
        'Prof. Carlos Silva',
        'Profa. Ana Paula Mendes',
        'Prof. Roberto Almeida',
        'Profa. Juliana Costa'
    ];

    const container = document.createElement('div');
    container.className = 'container cadastro-page-container';

    // Cabeçalho superior da página
    const header = document.createElement('div');
    header.className = 'header cadastro-page-header';
    const titulo = document.createElement('h1');
    titulo.textContent = 'Cadastrar Turma/Curso';
    const subtitulo = document.createElement('p');
    subtitulo.textContent = 'Cadastre turmas/cursos para acesso ao sistema.';
    header.append(titulo, subtitulo);

    // Cartão branco principal
    const form = document.createElement('form');
    form.className = 'form-produto';

    const sectionHeader = document.createElement('div');
    sectionHeader.className = 'cadastro-card-header';
    sectionHeader.innerHTML = `
        <img src="/public/assets/adicionar-usuário.png" alt="Nova Turma/Curso" class="cadastro-card-icon">
        <span>Nova Turma/Curso</span>
    `;

    // Seleção em cartões (Turma / Curso)
    const grupoTipo = document.createElement('div');
    grupoTipo.className = 'produto-form-group';
    const labelTipo = document.createElement('label');
    labelTipo.className = 'produto-form-label';
    labelTipo.textContent = 'Tipo de usuário:';

    const opcoesContainer = document.createElement('div');
    opcoesContainer.className = 'user-type-options';

    const opcoes = [
        { valor: 'Turma', classe: 'docente turma-card', icone: '/public/assets/docente.png' },
        { valor: 'Curso', classe: 'apoio curso-card', icone: '/public/assets/docente.png' }
    ];

    const botoesTipo = [];

    // Campo 1: Nome
    const grupoNome = document.createElement('div');
    grupoNome.className = 'produto-form-group';
    const labelNome = document.createElement('label');
    labelNome.className = 'produto-form-label';
    const inputNome = document.createElement('input');
    inputNome.type = 'text';
    inputNome.className = 'produto-form-control';
    inputNome.required = true;
    grupoNome.append(labelNome, inputNome);

    // Campo 2: Código
    const grupoCodigo = document.createElement('div');
    grupoCodigo.className = 'produto-form-group';
    const labelCodigo = document.createElement('label');
    labelCodigo.className = 'produto-form-label';
    const inputCodigo = document.createElement('input');
    inputCodigo.type = 'text';
    inputCodigo.className = 'produto-form-control';
    inputCodigo.required = true;
    grupoCodigo.append(labelCodigo, inputCodigo);

    // Campo 3: Turno
    const grupoTurno = document.createElement('div');
    grupoTurno.className = 'produto-form-group';
    const labelTurno = document.createElement('label');
    labelTurno.className = 'produto-form-label';
    labelTurno.textContent = 'Turno:';

    const selectTurnoWrapper = document.createElement('div');
    selectTurnoWrapper.className = 'produto-select-wrapper';
    const selectTurno = document.createElement('select');
    selectTurno.className = 'produto-form-control';
    selectTurno.required = true;
    selectTurno.innerHTML = `
        <option value="" disabled selected></option>
        <option value="Matutino">Matutino</option>
        <option value="Vespertino">Vespertino</option>
        <option value="Noturno">Noturno</option>
        <option value="Integral">Integral</option>
    `;
    selectTurnoWrapper.appendChild(selectTurno);
    grupoTurno.append(labelTurno, selectTurnoWrapper);

    // Campo 4: Atribuir Docente (visível quando Turma está selecionada)
    const grupoDocente = document.createElement('div');
    grupoDocente.className = 'produto-form-group';
    const labelDocente = document.createElement('label');
    labelDocente.className = 'produto-form-label';
    labelDocente.textContent = 'Atribuir Docente:';

    const selectDocenteWrapper = document.createElement('div');
    selectDocenteWrapper.className = 'produto-select-wrapper';
    const selectDocente = document.createElement('select');
    selectDocente.className = 'produto-form-control';
    selectDocente.innerHTML = `
        <option value="" disabled selected></option>
        ${docentesDisponiveis.map(doc => `<option value="${doc}">${doc}</option>`).join('')}
    `;
    selectDocenteWrapper.appendChild(selectDocente);
    grupoDocente.append(labelDocente, selectDocenteWrapper);

    // Botões inferiores alinhados à direita
    const acoesBox = document.createElement('div');
    acoesBox.className = 'turma-acoes-direita';

    const btnLimpar = document.createElement('button');
    btnLimpar.type = 'button';
    btnLimpar.className = 'btn-turma-limpar';
    btnLimpar.textContent = 'Limpar Campos';

    const btnSalvar = document.createElement('button');
    btnSalvar.type = 'submit';
    btnSalvar.className = 'btn-turma-cadastrar';

    acoesBox.append(btnLimpar, btnSalvar);

    function atualizarTextosFormulario() {
        if (tipoSelecionado === 'Turma') {
            labelNome.textContent = 'Nome:';
            inputNome.placeholder = 'Digite o nome do curso';
            labelCodigo.textContent = 'Código de Turma';
            inputCodigo.placeholder = 'Digite o código';
            grupoDocente.style.display = 'block';
            selectDocente.required = true;
            btnSalvar.textContent = 'Cadastrar Turma';
        } else {
            labelNome.textContent = 'Nome do Curso:';
            inputNome.placeholder = 'Digite o nome do curso';
            labelCodigo.textContent = 'Código do Curso:';
            inputCodigo.placeholder = 'Digite o código do curso';
            grupoDocente.style.display = 'none';
            selectDocente.required = false;
            btnSalvar.textContent = 'Cadastrar Curso';
        }
    }

    opcoes.forEach((op) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `type-btn ${op.classe}${op.valor === tipoSelecionado ? ' selected' : ''}`;
        btn.innerHTML = `
            <span class="type-btn-circle">
                <img src="${op.icone}" alt="${op.valor}">
            </span>
            <span class="type-btn-text">${op.valor}</span>
        `;

        btn.addEventListener('click', () => {
            tipoSelecionado = op.valor;
            botoesTipo.forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
            atualizarTextosFormulario();
        });

        botoesTipo.push(btn);
        opcoesContainer.appendChild(btn);
    });

    grupoTipo.append(labelTipo, opcoesContainer);

    // Banner azul de ATENÇÃO!
    const bannerAtencao = document.createElement('div');
    bannerAtencao.className = 'banner-atencao-azul';
    bannerAtencao.innerHTML = `
        <span class="aviso-info-icon">i</span>
        <div>
            <strong>ATENÇÃO!</strong>
            <p>Verifique se todas as informações estão corretas antes de fazer o cadastro</p>
        </div>
    `;

    const feedbackBox = document.createElement('div');
    feedbackBox.className = 'cadastro-feedback';

    form.append(
        sectionHeader,
        grupoTipo,
        grupoNome,
        grupoCodigo,
        grupoTurno,
        grupoDocente,
        bannerAtencao,
        feedbackBox,
        acoesBox
    );

    // Tabela de Turmas e Cursos cadastrados
    const tableSection = document.createElement('section');
    tableSection.className = 'table-section tabela-autorizados-box';

    const tableHeader = document.createElement('div');
    tableHeader.className = 'table-header';
    const tableTitle = document.createElement('h3');
    tableTitle.textContent = 'Turmas e Cursos Cadastrados';
    tableHeader.appendChild(tableTitle);

    const table = document.createElement('table');
    table.innerHTML = `
        <thead>
            <tr>
                <th>Tipo</th>
                <th>Nome</th>
                <th>Código</th>
                <th>Turno</th>
                <th>Docente</th>
                <th>Ações</th>
            </tr>
        </thead>
    `;
    const tbody = document.createElement('tbody');
    table.appendChild(tbody);
    tableSection.append(tableHeader, table);

    function mostrarFeedback(texto, tipo) {
        feedbackBox.textContent = texto;
        feedbackBox.className = `cadastro-feedback ${tipo === 'erro' ? 'red-text' : 'green-text'}`;
        setTimeout(() => {
            feedbackBox.textContent = '';
            feedbackBox.className = 'cadastro-feedback';
        }, 4000);
    }

    function renderizarTabela() {
        tbody.innerHTML = '';

        if (registrosCadastrados.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 6;
            td.textContent = 'Nenhuma turma ou curso cadastrado.';
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        registrosCadastrados.forEach((item) => {
            const tr = document.createElement('tr');

            const tdTipo = document.createElement('td');
            tdTipo.textContent = item.tipo;

            const tdNome = document.createElement('td');
            tdNome.textContent = item.nome;

            const tdCodigo = document.createElement('td');
            tdCodigo.textContent = item.codigo;

            const tdTurno = document.createElement('td');
            tdTurno.textContent = item.turno;

            const tdDocente = document.createElement('td');
            tdDocente.textContent = item.docente;

            const tdAcao = document.createElement('td');
            const btnRemover = document.createElement('button');
            btnRemover.type = 'button';
            btnRemover.className = 'btn-remover-usuario';
            btnRemover.textContent = 'Remover';

            btnRemover.addEventListener('click', () => {
                registrosCadastrados = registrosCadastrados.filter((reg) => reg.id !== item.id);
                mostrarFeedback(`${item.tipo} "${item.nome}" removido(a).`, 'sucesso');
                renderizarTabela();
            });

            tdAcao.appendChild(btnRemover);
            tr.append(tdTipo, tdNome, tdCodigo, tdTurno, tdDocente, tdAcao);
            tbody.appendChild(tr);
        });
    }

    btnLimpar.addEventListener('click', () => {
        form.reset();
        atualizarTextosFormulario();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const novoRegistro = {
            id: Date.now(),
            tipo: tipoSelecionado,
            nome: inputNome.value.trim(),
            codigo: inputCodigo.value.trim(),
            turno: selectTurno.value,
            docente: tipoSelecionado === 'Turma' ? (selectDocente.value || '—') : '—'
        };

        registrosCadastrados.unshift(novoRegistro);
        form.reset();
        atualizarTextosFormulario();
        mostrarFeedback(`${novoRegistro.tipo} "${novoRegistro.nome}" cadastrado(a) com sucesso!`, 'sucesso');
        renderizarTabela();
    });

    atualizarTextosFormulario();
    renderizarTabela();
    container.append(header, form, tableSection);

    return container;
}

document.addEventListener('DOMContentLoaded', () => {
    const alvo = document.getElementById('cadastroTurmaContainer');
    if (alvo) {
        alvo.appendChild(criarTelaCadastroTurmaCurso());
    }
});