function criarTelaCadastroTurmaCurso() {
    const paramsUrl = new URLSearchParams(window.location.search);
    const tokenDaUrl = paramsUrl.get('token');
    if (tokenDaUrl) {
        localStorage.setItem('token', tokenDaUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem('token');
    let tipoSelecionado = 'Turma';
    let idEmEdicao = null;

    let registrosCadastrados = [];
    let cursosDisponiveis = [];
    let docentesDisponiveis = [];

    function formatarDataBR(dataISO) {
        if (!dataISO) return '—';
        const apenasData = String(dataISO).split('T')[0];
        const partes = apenasData.split('-');
        if (partes.length !== 3) return dataISO;
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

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
    const sectionIcon = document.createElement('img');
    sectionIcon.src = '/public/assets/adicionar-usuário.png';
    sectionIcon.alt = 'Novo Cadastro';
    sectionIcon.className = 'cadastro-card-icon';
    const sectionTitle = document.createElement('span');
    sectionTitle.textContent = 'Nova Turma';
    sectionHeader.append(sectionIcon, sectionTitle);

    // Seleção em cartões (Turma / Curso)
    const grupoTipo = document.createElement('div');
    grupoTipo.className = 'produto-form-group';
    const labelTipo = document.createElement('label');
    labelTipo.className = 'produto-form-label';
    labelTipo.textContent = 'Tipo de cadastro:';

    const opcoesContainer = document.createElement('div');
    opcoesContainer.className = 'user-type-options';

    const opcoes = [
        { valor: 'Turma', classe: 'docente turma-card', icone: '/public/assets/docente.png' },
        { valor: 'Curso', classe: 'apoio curso-card', icone: '/public/assets/docente.png' }
    ];

    const botoesTipo = [];

    // --- CAMPOS DE CURSO ---
    const grupoNome = document.createElement('div');
    grupoNome.className = 'produto-form-group';
    const labelNome = document.createElement('label');
    labelNome.className = 'produto-form-label';
    labelNome.textContent = 'Nome do Curso:';
    const inputNome = document.createElement('input');
    inputNome.type = 'text';
    inputNome.maxLength = 50;
    inputNome.className = 'produto-form-control';
    inputNome.placeholder = 'Digite o nome do curso';
    grupoNome.append(labelNome, inputNome);

    const grupoCargaHoraria = document.createElement('div');
    grupoCargaHoraria.className = 'produto-form-group';
    const labelCargaHoraria = document.createElement('label');
    labelCargaHoraria.className = 'produto-form-label';
    labelCargaHoraria.textContent = 'Carga Horária (horas):';
    const inputCargaHoraria = document.createElement('input');
    inputCargaHoraria.type = 'number';
    inputCargaHoraria.min = '1';
    inputCargaHoraria.className = 'produto-form-control';
    inputCargaHoraria.placeholder = 'Ex: 800';
    grupoCargaHoraria.append(labelCargaHoraria, inputCargaHoraria);

    const grupoModalidade = document.createElement('div');
    grupoModalidade.className = 'produto-form-group';
    const labelModalidade = document.createElement('label');
    labelModalidade.className = 'produto-form-label';
    labelModalidade.textContent = 'Modalidade:';
    const selectModalidadeWrapper = document.createElement('div');
    selectModalidadeWrapper.className = 'produto-select-wrapper';
    const selectModalidade = document.createElement('select');
    selectModalidade.className = 'produto-form-control';
    selectModalidade.innerHTML = `
        <option value="" disabled selected></option>
        <option value="Técnico">Técnico</option>
        <option value="Livre">Livre</option>
        <option value="Ensino Médio Técnico">Ensino Médio Técnico</option>
        <option value="Graduação">Graduação</option>
        <option value="Extensão">Extensão</option>
        <option value="Pós Graduação">Pós Graduação</option>
    `;
    selectModalidadeWrapper.appendChild(selectModalidade);
    grupoModalidade.append(labelModalidade, selectModalidadeWrapper);

    const grupoFormato = document.createElement('div');
    grupoFormato.className = 'produto-form-group';
    const labelFormato = document.createElement('label');
    labelFormato.className = 'produto-form-label';
    labelFormato.textContent = 'Formato:';
    const selectFormatoWrapper = document.createElement('div');
    selectFormatoWrapper.className = 'produto-select-wrapper';
    const selectFormato = document.createElement('select');
    selectFormato.className = 'produto-form-control';
    selectFormato.innerHTML = `
        <option value="" disabled selected></option>
        <option value="Presencial">Presencial</option>
        <option value="Semipresencial">Semipresencial</option>
        <option value="EAD">EAD</option>
    `;
    selectFormatoWrapper.appendChild(selectFormato);
    grupoFormato.append(labelFormato, selectFormatoWrapper);

    // --- CAMPOS DE TURMA ---
    const grupoCursoTurma = document.createElement('div');
    grupoCursoTurma.className = 'produto-form-group';
    const labelCursoTurma = document.createElement('label');
    labelCursoTurma.className = 'produto-form-label';
    labelCursoTurma.textContent = 'Curso:';
    const selectCursoWrapper = document.createElement('div');
    selectCursoWrapper.className = 'produto-select-wrapper';
    const selectCurso = document.createElement('select');
    selectCurso.className = 'produto-form-control';
    selectCursoWrapper.appendChild(selectCurso);
    grupoCursoTurma.append(labelCursoTurma, selectCursoWrapper);

    const grupoCodigo = document.createElement('div');
    grupoCodigo.className = 'produto-form-group';
    const labelCodigo = document.createElement('label');
    labelCodigo.className = 'produto-form-label';
    labelCodigo.textContent = 'Código de Turma (Oferta):';
    const inputCodigo = document.createElement('input');
    inputCodigo.type = 'number';
    inputCodigo.className = 'produto-form-control';
    inputCodigo.placeholder = 'Digite o código numérico';
    grupoCodigo.append(labelCodigo, inputCodigo);

    const grupoDataInicio = document.createElement('div');
    grupoDataInicio.className = 'produto-form-group';
    const labelDataInicio = document.createElement('label');
    labelDataInicio.className = 'produto-form-label';
    labelDataInicio.textContent = 'Data de Início:';
    const inputDataInicio = document.createElement('input');
    inputDataInicio.type = 'date';
    inputDataInicio.className = 'produto-form-control';
    grupoDataInicio.append(labelDataInicio, inputDataInicio);

    const grupoDataPrevisaoConclusao = document.createElement('div');
    grupoDataPrevisaoConclusao.className = 'produto-form-group';
    const labelDataPrevisaoConclusao = document.createElement('label');
    labelDataPrevisaoConclusao.className = 'produto-form-label';
    labelDataPrevisaoConclusao.textContent = 'Data de Previsão de Conclusão:';
    const inputDataPrevisaoConclusao = document.createElement('input');
    inputDataPrevisaoConclusao.type = 'date';
    inputDataPrevisaoConclusao.className = 'produto-form-control';
    grupoDataPrevisaoConclusao.append(labelDataPrevisaoConclusao, inputDataPrevisaoConclusao);

    const grupoTurno = document.createElement('div');
    grupoTurno.className = 'produto-form-group';
    const labelTurno = document.createElement('label');
    labelTurno.className = 'produto-form-label';
    labelTurno.textContent = 'Turno:';
    const selectTurnoWrapper = document.createElement('div');
    selectTurnoWrapper.className = 'produto-select-wrapper';
    const selectTurno = document.createElement('select');
    selectTurno.className = 'produto-form-control';
    selectTurno.innerHTML = `
        <option value="" disabled selected></option>
        <option value="Manhã">Matutino</option>
        <option value="Tarde">Vespertino</option>
        <option value="Noite">Noturno</option>
        <option value="Integral">Integral</option>
    `;
    selectTurnoWrapper.appendChild(selectTurno);
    grupoTurno.append(labelTurno, selectTurnoWrapper);

    // Dias da Semana (public.agenda: '0' = Dom ... '6' = Sáb)
    const grupoDiasSemana = document.createElement('div');
    grupoDiasSemana.className = 'produto-form-group';
    const labelDiasSemana = document.createElement('label');
    labelDiasSemana.className = 'produto-form-label';
    labelDiasSemana.textContent = 'Dias da Semana (Agenda):';

    const diasContainer = document.createElement('div');
    diasContainer.style.cssText = 'display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px;';

    const opcoesDias = [
        { num: '1', nome: 'Segunda' },
        { num: '2', nome: 'Terça' },
        { num: '3', nome: 'Quarta' },
        { num: '4', nome: 'Quinta' },
        { num: '5', nome: 'Sexta' },
        { num: '6', nome: 'Sábado' },
        { num: '0', nome: 'Domingo' }
    ];

    const checkboxesDias = [];
    opcoesDias.forEach((dia) => {
        const labelCheck = document.createElement('label');
        labelCheck.className = 'dia-semana-opcao';
        labelCheck.style.cssText = 'display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border: 1px solid #d1d5db; border-radius: 6px; background: #f9fafb; cursor: pointer; font-size: 13px; font-weight: 600; color: #374151; user-select: none;';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = dia.num;
        checkbox.style.cursor = 'pointer';

        checkbox.addEventListener('change', () => {
            labelCheck.classList.toggle('selecionado', checkbox.checked);
            labelCheck.style.background = checkbox.checked ? '#eff6ff' : '#f9fafb';
            labelCheck.style.borderColor = checkbox.checked ? '#2563eb' : '#d1d5db';
            labelCheck.style.color = checkbox.checked ? '#1d4ed8' : '#374151';
        });

        checkboxesDias.push({ checkbox, labelCheck });
        labelCheck.append(checkbox, document.createTextNode(dia.nome));
        diasContainer.appendChild(labelCheck);
    });

    grupoDiasSemana.append(labelDiasSemana, diasContainer);

    // Atribuir Docente (fk_docente -> turma_docente)
    const grupoDocente = document.createElement('div');
    grupoDocente.className = 'produto-form-group';
    const labelDocente = document.createElement('label');
    labelDocente.className = 'produto-form-label';
    labelDocente.textContent = 'Atribuir Docente:';
    const selectDocenteWrapper = document.createElement('div');
    selectDocenteWrapper.className = 'produto-select-wrapper';
    const selectDocente = document.createElement('select');
    selectDocente.className = 'produto-form-control';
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

    function resetarCheckboxesDias(diasSelecionados = []) {
        checkboxesDias.forEach(({ checkbox, labelCheck }) => {
            checkbox.checked = diasSelecionados.includes(checkbox.value);
            labelCheck.classList.toggle('selecionado', checkbox.checked);
            labelCheck.style.background = checkbox.checked ? '#eff6ff' : '#f9fafb';
            labelCheck.style.borderColor = checkbox.checked ? '#2563eb' : '#d1d5db';
            labelCheck.style.color = checkbox.checked ? '#1d4ed8' : '#374151';
        });
    }

    function sincronizarCartoesTipo() {
        botoesTipo.forEach((btn, idx) => {
            if (opcoes[idx].valor === tipoSelecionado) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
    }

    function atualizarCamposFormulario() {
        sincronizarCartoesTipo();
        const ehTurma = tipoSelecionado === 'Turma';

        sectionTitle.textContent = ehTurma
            ? (idEmEdicao ? 'Editar Turma' : 'Nova Turma')
            : (idEmEdicao ? 'Editar Curso' : 'Novo Curso');

        grupoCursoTurma.style.display = ehTurma ? 'block' : 'none';
        selectCurso.required = ehTurma;

        grupoCodigo.style.display = ehTurma ? 'block' : 'none';
        inputCodigo.required = ehTurma;

        grupoDataInicio.style.display = ehTurma ? 'block' : 'none';
        inputDataInicio.required = ehTurma;

        grupoDataPrevisaoConclusao.style.display = ehTurma ? 'block' : 'none';
        inputDataPrevisaoConclusao.required = ehTurma;

        grupoTurno.style.display = ehTurma ? 'block' : 'none';
        selectTurno.required = ehTurma;

        grupoDiasSemana.style.display = ehTurma ? 'block' : 'none';

        grupoDocente.style.display = ehTurma ? 'block' : 'none';
        selectDocente.required = ehTurma;

        grupoNome.style.display = ehTurma ? 'none' : 'block';
        inputNome.required = !ehTurma;

        grupoCargaHoraria.style.display = ehTurma ? 'none' : 'block';
        inputCargaHoraria.required = !ehTurma;

        grupoModalidade.style.display = ehTurma ? 'none' : 'block';
        selectModalidade.required = !ehTurma;

        grupoFormato.style.display = ehTurma ? 'none' : 'block';
        selectFormato.required = !ehTurma;

        btnSalvar.textContent = idEmEdicao
            ? 'Salvar Alterações'
            : (ehTurma ? 'Cadastrar Turma' : 'Cadastrar Curso');

        btnLimpar.textContent = idEmEdicao ? 'Cancelar Edição' : 'Limpar Campos';
    }

    function iniciarEdicao(item) {
        idEmEdicao = item.id;
        tipoSelecionado = item.tipo;
        atualizarCamposFormulario();

        if (item.tipo === 'Turma') {
            selectCurso.value = item.fk_curso || '';
            inputCodigo.value = item.codigo || '';
            inputDataInicio.value = item.dataInicio || '';
            inputDataPrevisaoConclusao.value = item.dataPrevisaoConclusao || '';
            selectTurno.value = item.turno || '';
            selectDocente.value = item.fk_docente || '';
            resetarCheckboxesDias(item.diasSemana || []);
        } else {
            inputNome.value = item.nome || '';
            inputCargaHoraria.value = item.cargaHoraria || '';
            selectModalidade.value = item.modalidade || '';
            selectFormato.value = item.formato || '';
        }

        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function sairModoEdicao() {
        idEmEdicao = null;
        form.reset();
        resetarCheckboxesDias([]);
        atualizarCamposFormulario();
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
            if (idEmEdicao) return;
            tipoSelecionado = op.valor;
            atualizarCamposFormulario();
        });

        botoesTipo.push(btn);
        opcoesContainer.appendChild(btn);
    });

    grupoTipo.append(labelTipo, opcoesContainer);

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
        grupoCursoTurma,
        grupoCodigo,
        grupoDataInicio,
        grupoDataPrevisaoConclusao,
        grupoTurno,
        grupoDiasSemana,
        grupoDocente,
        grupoNome,
        grupoCargaHoraria,
        grupoModalidade,
        grupoFormato,
        bannerAtencao,
        feedbackBox,
        acoesBox
    );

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
                <th>Cod/Nome</th>
                <th>Tipo</th>
                <th>Docente</th>
                <th>Início</th>
                <th>Conclusão</th>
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

    function atualizarSelectsDinamicos() {
        selectCurso.innerHTML = '<option value="" disabled selected></option>';
        cursosDisponiveis.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c.id_curso;
            opt.textContent = c.titulo;
            selectCurso.appendChild(opt);
        });

        selectDocente.innerHTML = '<option value="" disabled selected></option>';
        docentesDisponiveis.forEach((doc) => {
            const opt = document.createElement('option');
            opt.value = doc.id_usuario;
            opt.textContent = doc.rotulo;
            selectDocente.appendChild(opt);
        });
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

            const codNomeTexto = item.tipo === 'Turma'
                ? `${item.codigo} - ${item.nome}`
                : `${item.nome} (${item.cargaHoraria}h)`;

            const tdCodNome = document.createElement('td');
            tdCodNome.textContent = codNomeTexto;

            const tdTipo = document.createElement('td');
            const badgeTipo = document.createElement('strong');
            badgeTipo.className = `tipo-badge ${item.tipo === 'Turma' ? 'tipo-turma' : 'tipo-curso'}`;
            badgeTipo.textContent = item.tipo;
            badgeTipo.style.color = item.tipo === 'Turma' ? '#0066ff' : '#16a34a';
            tdTipo.appendChild(badgeTipo);

            const tdDocente = document.createElement('td');
            tdDocente.textContent = item.docente;

            const tdInicio = document.createElement('td');
            tdInicio.textContent = item.tipo === 'Turma' ? formatarDataBR(item.dataInicio) : '—';

            const tdConclusao = document.createElement('td');
            tdConclusao.textContent = item.tipo === 'Turma' ? formatarDataBR(item.dataPrevisaoConclusao) : '—';

            const tdAcao = document.createElement('td');
            const grupoAcoes = document.createElement('div');
            grupoAcoes.className = 'turma-tabela-acoes';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.className = 'btn-editar-turma';
            btnEditar.textContent = 'Editar';
            btnEditar.addEventListener('click', () => iniciarEdicao(item));

            const btnRemover = document.createElement('button');
            btnRemover.type = 'button';
            btnRemover.className = 'btn-remover-usuario';
            btnRemover.textContent = 'Remover';
            btnRemover.addEventListener('click', async () => {
                if (!confirm(`Deseja remover ${item.tipo} "${codNomeTexto}"?`)) return;

                const rotaDelete = item.tipo === 'Turma'
                    ? `/turmas/${item.id}`
                    : `/cursos/${item.id}`;

                try {
                    const res = await fetch(rotaDelete, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const dados = await res.json();
                    if (!res.ok) throw new Error(dados.erro || 'Erro ao remover.');

                    if (idEmEdicao === item.id) sairModoEdicao();
                    mostrarFeedback(`${item.tipo} "${codNomeTexto}" removido(a).`, 'sucesso');
                    await carregarDadosDoBanco();
                } catch (erro) {
                    mostrarFeedback(erro.message, 'erro');
                }
            });

            grupoAcoes.append(btnEditar, btnRemover);
            tdAcao.appendChild(grupoAcoes);
            tr.append(tdCodNome, tdTipo, tdDocente, tdInicio, tdConclusao, tdAcao);
            tbody.appendChild(tr);
        });
    }

    async function carregarDadosDoBanco() {
        if (!token) {
            mostrarFeedback('Sessão expirada. Faça login novamente.', 'erro');
            return;
        }

        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [resCursos, resTurmas] = await Promise.all([
                fetch('/cursos', { headers }),
                fetch('/turmas', { headers })
            ]);

            const cursos = await resCursos.json();
            const dadosTurmas = await resTurmas.json();

            if (!resCursos.ok) throw new Error(cursos.erro || 'Erro ao carregar cursos.');
            if (!resTurmas.ok) throw new Error(dadosTurmas.erro || 'Erro ao carregar turmas.');

            cursosDisponiveis = cursos || [];
            docentesDisponiveis = dadosTurmas.docentes || [];
            atualizarSelectsDinamicos();

            const listaTurmas = (dadosTurmas.turmas || []).map((t) => ({
                id: t.id_turma,
                tipo: 'Turma',
                codigo: String(t.cod_oferta),
                nome: t.curso?.titulo || 'Sem curso',
                fk_curso: t.fk_curso,
                dataInicio: t.datainicio,
                dataPrevisaoConclusao: t.dataprevisaoconclusao,
                turno: t.periodo,
                fk_docente: t.fk_docente,
                docente: t.docente_rotulo || '—',
                diasSemana: t.dias_semana || []
            }));

            const listaCursos = (cursos || []).map((c) => ({
                id: c.id_curso,
                tipo: 'Curso',
                nome: c.titulo,
                cargaHoraria: c.cargahoraria,
                modalidade: c.modalidade,
                formato: c.formato,
                docente: '—'
            }));

            registrosCadastrados = [...listaTurmas, ...listaCursos];
            renderizarTabela();
        } catch (erro) {
            mostrarFeedback(erro.message, 'erro');
        }
    }

    btnLimpar.addEventListener('click', () => {
        sairModoEdicao();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        btnSalvar.disabled = true;

        const ehTurma = tipoSelecionado === 'Turma';
        const endpoint = idEmEdicao
            ? (ehTurma ? `/turmas/${idEmEdicao}` : `/cursos/${idEmEdicao}`)
            : (ehTurma ? '/cadastrar/turma' : '/cadastrar/curso');
        const metodoHttp = idEmEdicao ? 'PUT' : 'POST';

        const diasSelecionados = checkboxesDias
            .filter(({ checkbox }) => checkbox.checked)
            .map(({ checkbox }) => checkbox.value);

        const payload = ehTurma
            ? {
                fk_curso: Number(selectCurso.value),
                cod_oferta: Number(inputCodigo.value.trim()),
                dataInicio: inputDataInicio.value,
                dataPrevisaoConclusao: inputDataPrevisaoConclusao.value,
                periodo: selectTurno.value,
                fk_docente: selectDocente.value || null,
                diasSemana: diasSelecionados
            }
            : {
                titulo: inputNome.value.trim(),
                cargaHoraria: Number(inputCargaHoraria.value),
                modalidade: selectModalidade.value,
                formato: selectFormato.value
            };

        try {
            const res = await fetch(endpoint, {
                method: metodoHttp,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const dados = await res.json();
            if (!res.ok) throw new Error(dados.erro || 'Erro ao salvar.');

            mostrarFeedback(
                dados.mensagem || (idEmEdicao ? `${tipoSelecionado} atualizado(a) com sucesso!` : `${tipoSelecionado} cadastrado(a) com sucesso!`),
                'sucesso'
            );
            sairModoEdicao();
            await carregarDadosDoBanco();
        } catch (erro) {
            mostrarFeedback(erro.message, 'erro');
        } finally {
            btnSalvar.disabled = false;
        }
    });

    atualizarCamposFormulario();
    container.append(header, form, tableSection);
    carregarDadosDoBanco();

    return container;
}

document.addEventListener('DOMContentLoaded', () => {
    const alvo = document.getElementById('cadastroTurmaContainer');
    if (alvo) {
        alvo.appendChild(criarTelaCadastroTurmaCurso());
    }
});