function criarTelaCadastroUsuario() {
    const params = new URLSearchParams(window.location.search);
    const tokenUrl = params.get('token');

    if (tokenUrl) {
        localStorage.setItem('token', tokenUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem('token');
    let perfilSelecionado = 'Docente';
    let emailEmEdicao = null;

    const container = document.createElement('div');
    container.className = 'container cadastro-page-container';

    const header = document.createElement('div');
    header.className = 'header cadastro-page-header';
    const titulo = document.createElement('h1');
    titulo.textContent = 'Cadastrar Usuário';
    const subtitulo = document.createElement('p');
    subtitulo.textContent = 'Cadastre um usuário para acesso ao sistema.';
    header.append(titulo, subtitulo);

    const sectionHeader = document.createElement('div');
    sectionHeader.className = 'cadastro-card-header';
    sectionHeader.innerHTML = `
        <img src="/public/assets/adicionar-usuário.png" alt="Novo Usuário" class="cadastro-card-icon">
        <span>Novo Usuário</span>
    `;

    const form = document.createElement('form');
    form.className = 'form-produto';

    const grupoTipo = document.createElement('div');
    grupoTipo.className = 'produto-form-group';
    const labelTipo = document.createElement('label');
    labelTipo.className = 'produto-form-label';
    labelTipo.innerHTML = 'Tipo de usuário: <span class="req">*</span>';

    const opcoesContainer = document.createElement('div');
    opcoesContainer.className = 'user-type-options';

    const perfis = [
        { valor: 'Docente', classe: 'docente', icone: '/public/assets/docente.png' },
        { valor: 'Auxiliar', classe: 'auxiliar', icone: '/public/assets/caixa.png' },
        { valor: 'Apoio', classe: 'apoio', icone: '/public/assets/grupo-auxiliar.png' }
    ];

    const botoesTipo = [];

    function selecionarPerfilVisual(perfil) {
        perfilSelecionado = perfil;
        botoesTipo.forEach((b) => {
            b.classList.toggle('selected', b.dataset.perfil === perfil);
        });
    }

    perfis.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.perfil = p.valor;
        btn.className = `type-btn ${p.classe}${p.valor === perfilSelecionado ? ' selected' : ''}`;
        btn.innerHTML = `
            <span class="type-btn-circle">
                <img src="${p.icone}" alt="${p.valor}">
            </span>
            <span class="type-btn-text">${p.valor}</span>
        `;

        btn.addEventListener('click', () => selecionarPerfilVisual(p.valor));

        botoesTipo.push(btn);
        opcoesContainer.appendChild(btn);
    });

    grupoTipo.append(labelTipo, opcoesContainer);

    const grupoEmail = document.createElement('div');
    grupoEmail.className = 'produto-form-group';
    const labelEmail = document.createElement('label');
    labelEmail.className = 'produto-form-label';
    labelEmail.innerHTML = 'E-mail Institucional: <span class="req">*</span>';
    const inputEmail = document.createElement('input');
    inputEmail.type = 'email';
    inputEmail.className = 'produto-form-control';
    inputEmail.placeholder = 'Digite o e-mail (@sp.senac.br ou @senacsp.edu.br)';
    inputEmail.required = true;
    grupoEmail.append(labelEmail, inputEmail);

    const grupoRegistro = document.createElement('div');
    grupoRegistro.className = 'produto-form-group';
    const labelRegistro = document.createElement('label');
    labelRegistro.className = 'produto-form-label';
    labelRegistro.innerHTML = 'Número de Registro: <span class="req">*</span>';
    const inputRegistro = document.createElement('input');
    inputRegistro.type = 'number';
    inputRegistro.className = 'produto-form-control';
    inputRegistro.placeholder = 'Digite o número de registro';
    inputRegistro.min = '1';
    inputRegistro.required = true;
    grupoRegistro.append(labelRegistro, inputRegistro);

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

    const acoesBox = document.createElement('div');
    acoesBox.className = 'cadastro-acoes';
    const btnSalvar = document.createElement('button');
    btnSalvar.type = 'submit';
    btnSalvar.className = 'btn-cadastro-acao btn-cadastrar';
    btnSalvar.textContent = 'Cadastrar Usuário';

    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'btn-cadastro-acao btn-cancelar';
    btnCancelar.textContent = 'Cancelar Edição';
    btnCancelar.hidden = true;

    acoesBox.append(btnSalvar, btnCancelar);

    form.append(sectionHeader, grupoTipo, grupoEmail, grupoRegistro, bannerAtencao, feedbackBox, acoesBox);

    const tableSection = document.createElement('section');
    tableSection.className = 'table-section tabela-autorizados-box';

    const tableHeader = document.createElement('div');
    tableHeader.className = 'table-header';
    const tableTitle = document.createElement('h3');
    tableTitle.textContent = 'Usuários Pré-autorizados';
    tableHeader.appendChild(tableTitle);

    const table = document.createElement('table');
    table.innerHTML = `
        <thead>
            <tr>
                <th>E-mail</th>
                <th>Tipo de Usuário</th>
                <th>Nº Registro</th>
                <th>Ações</th>
            </tr>
        </thead>
    `;
    const tbody = document.createElement('tbody');
    table.appendChild(tbody);
    tableSection.append(tableHeader, table);

    function resetarModoEdicao() {
        emailEmEdicao = null;
        form.reset();
        selecionarPerfilVisual('Docente');
        btnSalvar.textContent = 'Cadastrar Usuário';
        btnCancelar.hidden = true;
    }

    btnCancelar.addEventListener('click', resetarModoEdicao);

    function mostrarFeedback(texto, tipo) {
        feedbackBox.textContent = texto;
        feedbackBox.className = `cadastro-feedback ${tipo === 'erro' ? 'red-text' : 'green-text'}`;
        setTimeout(() => {
            feedbackBox.textContent = '';
            feedbackBox.className = 'cadastro-feedback';
        }, 4000);
    }

    async function carregarLista() {
        tbody.innerHTML = '';
        try {
            const res = await fetch('/usuarios-autorizados', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const lista = await res.json();
            if (!res.ok) throw new Error(lista.erro || 'Erro ao carregar lista.');

            if (lista.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = 4;
                td.textContent = 'Nenhum usuário autorizado cadastrado.';
                tr.appendChild(td);
                tbody.appendChild(tr);
                return;
            }

            lista.forEach((item) => {
                const tr = document.createElement('tr');

                const tdEmail = document.createElement('td');
                tdEmail.textContent = item.email;

                const tdPerfil = document.createElement('td');
                tdPerfil.textContent = item.perfil;

                const tdReg = document.createElement('td');
                tdReg.textContent = item.num_registro;

                const tdAcao = document.createElement('td');

                const btnEditar = document.createElement('button');
                btnEditar.type = 'button';
                btnEditar.className = 'btn-editar-usuario';
                btnEditar.textContent = 'Editar';

                btnEditar.addEventListener('click', () => {
                    emailEmEdicao = item.email;
                    inputEmail.value = item.email;
                    inputRegistro.value = item.num_registro;
                    selecionarPerfilVisual(item.perfil);
                    btnSalvar.textContent = 'Salvar Alterações';
                    btnCancelar.hidden = false;
                    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });

                const btnRemover = document.createElement('button');
                btnRemover.type = 'button';
                btnRemover.className = 'btn-remover-usuario';
                btnRemover.textContent = 'Remover';

                btnRemover.addEventListener('click', async () => {
                    if (!confirm(`Remover autorização de ${item.email}?`)) return;
                    const resDel = await fetch(`/usuarios-autorizados/${encodeURIComponent(item.email)}`, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    if (resDel.ok) {
                        if (emailEmEdicao === item.email) resetarModoEdicao();
                        mostrarFeedback('Acesso removido com sucesso.', 'sucesso');
                        carregarLista();
                    }
                });

                tdAcao.append(btnEditar, btnRemover);
                tr.append(tdEmail, tdPerfil, tdReg, tdAcao);
                tbody.appendChild(tr);
            });
        } catch (erro) {
            mostrarFeedback(erro.message, 'erro');
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        btnSalvar.disabled = true;

        const estaEditando = Boolean(emailEmEdicao);
        const url = estaEditando
            ? `/usuarios-autorizados/${encodeURIComponent(emailEmEdicao)}`
            : '/usuarios-autorizados';
        const method = estaEditando ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    email: inputEmail.value.trim(),
                    num_registro: inputRegistro.value,
                    perfil: perfilSelecionado
                })
            });

            const dados = await res.json();
            if (!res.ok) throw new Error(dados.erro || 'Erro ao salvar usuário.');

            resetarModoEdicao();
            mostrarFeedback(
                estaEditando
                    ? `Usuário ${dados.email} atualizado com sucesso!`
                    : `Usuário ${dados.email} autorizado como ${dados.perfil}!`,
                'sucesso'
            );
            carregarLista();
        } catch (erro) {
            mostrarFeedback(erro.message, 'erro');
        } finally {
            btnSalvar.disabled = false;
        }
    });

    container.append(header, form, tableSection);
    carregarLista();

    return container;
}

document.addEventListener('DOMContentLoaded', () => {
    const alvo = document.getElementById('cadastroUsuarioContainer');
    if (alvo) {
        alvo.appendChild(criarTelaCadastroUsuario());
    }
});