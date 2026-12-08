// Função de escape para evitar vulnerabilidades XSS
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

// Converte DD/MM/AAAA (ou YYYY-MM-DD) para YYYY-MM-DD
function converterDataParaISO(valor) {
    const limpo = String(valor ?? '').trim();
    if (!limpo) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(limpo)) return limpo;

    const partes = limpo.split('/');
    if (partes.length === 3) {
        const [dia, mes, ano] = partes;
        return `${ano.padStart(4, '0')}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
    }
    return limpo;
}

function criarTelaNovaSolicitacao() {
    const params = new URLSearchParams(window.location.search);
    const tokenDaUrl = params.get('token');
    if (tokenDaUrl) {
        localStorage.setItem('token', tokenDaUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem('token');
    let turmaSelecionada = params.get('turma') || '';

    const turmas = [
        '9900963453 - Técnico em Gastronomia',
        '9900397812 - Técnico em Gastronomia',
        '9900214649 - Técnico em Gastronomia',
        '9900172375 - Técnico em Confeitaria',
        '9900459137 - Técnico em Confeitaria',
        '9900828824 - Técnico em Confeitaria'
    ];

    const catalogoIngredientes = [
        { nome: 'Ovo', descricao: '', qtdPadrao: 60, unidade: 'Unid', passo: 1 },
        { nome: 'Açúcar', descricao: '', qtdPadrao: 10, unidade: 'kg', passo: 0.5 },
        { nome: 'Farinha de trigo', descricao: '', qtdPadrao: 4.8, unidade: 'kg', passo: 0.5 },
        { nome: 'Chocolate em pó', descricao: '', qtdPadrao: 2.7, unidade: 'kg', passo: 0.5 },
        { nome: 'Óleo', descricao: 'Milho', qtdPadrao: 2.4, unidade: 'L', passo: 0.5 },
        { nome: 'Fermento em pó', descricao: '', qtdPadrao: 280, unidade: 'g', passo: 10 },
        { nome: 'Sal', descricao: '', qtdPadrao: 20, unidade: 'g', passo: 10 },
        { nome: 'Leite', descricao: 'Integral', qtdPadrao: 1.2, unidade: 'L', passo: 0.5 },
        { nome: 'Manteiga', descricao: 'Sem sal', qtdPadrao: 400, unidade: 'g', passo: 50 },
        { nome: 'Creme de leite', descricao: 'UHT', qtdPadrao: 2, unidade: 'L', passo: 0.5 },
        { nome: 'Baunilha', descricao: 'Essência', qtdPadrao: 100, unidade: 'ml', passo: 10 }
    ];

    let itensSolicitados = [
        { id: 1, nome: 'Ovo', descricao: '', quantidade: 60, unidade: 'Unid', passo: 1, observacao: 'Ovos cozidos.' },
        { id: 2, nome: 'Açúcar', descricao: '', quantidade: 10, unidade: 'kg', passo: 0.5, observacao: '' },
        { id: 3, nome: 'Farinha de trigo', descricao: '', quantidade: 4.8, unidade: 'kg', passo: 0.5, observacao: '' },
        { id: 4, nome: 'Chocolate em pó', descricao: '', quantidade: 2.7, unidade: 'kg', passo: 0.5, observacao: '' },
        { id: 5, nome: 'Óleo', descricao: 'Milho', quantidade: 2.4, unidade: 'L', passo: 0.5, observacao: '' },
        { id: 6, nome: 'Fermento em pó', descricao: '', quantidade: 280, unidade: 'g', passo: 10, observacao: '' },
        { id: 7, nome: 'Sal', descricao: '', quantidade: 20, unidade: 'g', passo: 10, observacao: '' },
        { id: 8, nome: 'Leite', descricao: 'Integral', quantidade: 1.2, unidade: 'L', passo: 0.5, observacao: 'Leite aquecido a 20° C.' },
        { id: 9, nome: 'Manteiga', descricao: 'Sem sal', quantidade: 400, unidade: 'g', passo: 50, observacao: '' }
    ];

    const wrapper = document.createElement('div');
    wrapper.className = 'ns-wrapper';

    const opcoesHTML = turmas
        .map((turma) => `<div class="turma-opcao" data-valor="${escapeHTML(turma)}">${escapeHTML(turma)}</div>`)
        .join('');

    wrapper.innerHTML = `
        <!-- 1. Cabeçalho dinâmico (muda após selecionar a turma) -->
        <div class="ns-page-header" id="ns-header-inicial">
            <div class="ns-header-icon-chave">
                <img src="/public/assets/key.png" alt="Chave" onerror="this.outerHTML='🔑'">
            </div>
            <div>
                <h1>Selecione o código de turma</h1>
            </div>
        </div>

        <div class="ns-page-header ns-oculto" id="ns-header-solicitacao">
            <div class="ns-header-icon">
                <img src="/public/assets/caixa.png" alt="Nova solicitação">
            </div>
            <div>
                <h1>Nova solicitação</h1>
                <p>Solicitar ingredientes para aula.</p>
            </div>
        </div>

        <!-- 2. Card Código de Turma (dropdown customizado -> caixa cinza travada) -->
        <div class="codigo-turma-card">
            <div class="codigo-turma-header">
                <img src="/public/assets/icons8-clipboard-50.png" alt="Código de turma" onerror="this.src='/public/assets/icons8-clipboard-50.png'">
                <h3>Código de turma</h3>
            </div>

            <label class="codigo-turma-label">Turmas</label>

            <div class="custom-select-container" id="dropdown-turmas">
                <div class="custom-select-trigger">
                    <span id="turma-selecionada-texto">Selecione...</span>
                    <span class="custom-select-arrow">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </span>
                </div>
                <div class="custom-select-options">
                    ${opcoesHTML}
                </div>
            </div>

            <div class="ns-turma-travada-box ns-oculto" id="ns-turma-travada-box">
                <span id="ns-turma-travada-texto"></span>
                <button type="button" class="ns-btn-trocar-turma" id="ns-btn-trocar-turma">Alterar turma</button>
            </div>
        </div>

        <!-- 3. Conteúdo da Solicitação (liberado ao escolher a turma) -->
        <div class="ns-conteudo-solicitacao ns-oculto" id="ns-conteudo-solicitacao">
            <div class="solicitacao-wrapper ns-dados-grid">
                <div class="solicitacao-box">
                    <div class="solicitacao-header">
                        <img src="/public/assets/pasta.png" alt="Dados" onerror="this.style.display='none'">
                        <h3>Dados da solicitação</h3>
                    </div>
                    <div class="solicitacao-body">
                        <div class="input-group">
                            <label for="ns-data-aula">Data da aula</label>
                            <div class="input-with-icon">
                                <input type="text" id="ns-data-aula" value="20/12/2026" placeholder="DD/MM/AAAA">
                                <img src="/public/assets/calendario.png" alt="Calendário" class="input-icon">
                            </div>
                        </div>
                        <div class="input-group">
                            <label for="ns-prioridade">Prioridade</label>
                            <div class="produto-select-wrapper">
                                <select id="ns-prioridade" class="produto-form-control">
                                    <option value="Baixa">Baixa</option>
                                    <option value="Média" selected>Média</option>
                                    <option value="Alta">Alta</option>
                                </select>
                            </div>
                        </div>
                        <div class="input-group">
                            <label for="ns-observacoes">Observações (opcional)</label>
                            <div class="textarea-container">
                                <textarea id="ns-observacoes" maxlength="200" placeholder="Descreva detalhes da aula...">Aula de como fazer bolo de Chocolate com cobertura, para 20 alunos, ou seja, 20 bolos.</textarea>
                                <span class="char-counter" id="ns-char-counter">85/200</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="aviso-box">
                    <div class="aviso-header">
                        <span class="aviso-info-icon">i</span>
                        <h3>Aviso:</h3>
                    </div>
                    <div class="aviso-content">
                        <div class="aviso-item">
                            <img src="/public/assets/relogio.png" alt="Prazo" class="aviso-img" onerror="this.style.display='none'">
                            <span>Faça sua solicitação com 20 dias de antecedência.</span>
                        </div>
                        <div class="aviso-item">
                            <img src="/public/assets/icons8-clipboard-50.png" alt="Meus Pedidos" class="aviso-img">
                            <span>Verifique a situação do pedido em: <strong>Meus Pedidos</strong>.</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Barra de Busca de Ingredientes -->
            <div class="ns-busca-card">
                <div class="ns-busca-input-box">
                    <input type="text" id="ns-busca-ingrediente" placeholder="Buscar ingrediente (ex: Leite, Açúcar, etc...)" autocomplete="off">
                    <img src="/public/assets/lupa.png" alt="Buscar" class="ns-busca-icon">
                    <div class="ns-busca-resultados" id="ns-busca-resultados"></div>
                </div>
            </div>

            <!-- Resumo da Solicitação (Visual limpo) -->
            <div class="ns-resumo-card">
                <div class="ns-resumo-header">
                    <img src="/public/assets/carrinho.png" alt="Resumo" onerror="this.style.display='none'">
                    <div>
                        <h3>Resumo da solicitação</h3>
                        <p>Itens solicitados (<span id="ns-total-itens">0</span>)</p>
                    </div>
                </div>

                <div class="ns-tabela-container">
                    <table class="ns-tabela">
                        <thead>
                            <tr>
                                <th>Ingrediente</th>
                                <th>Descrição</th>
                                <th>Quantidade</th>
                                <th>Observações</th>
                                <th class="th-acao">Ação</th>
                            </tr>
                        </thead>
                        <tbody id="ns-tabela-tbody"></tbody>
                    </table>
                </div>
            </div>

            <!-- Enviar Solicitação -->
            <div class="ns-enviar-card">
                <h3>Enviar solicitação</h3>
                <div class="ns-enviar-body">
                    <div class="ns-enviar-info">
                        <span class="ns-enviar-icon">i</span>
                        <div>
                            <strong>Após o envio sua solicitação será providenciada.</strong>
                            <p>Acompanhe sua solicitação em <strong>Meus Pedidos</strong>.</p>
                        </div>
                    </div>
                    <button type="button" id="btn-enviar-solicitacao" class="ns-btn-enviar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffffff" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                        <span>Enviar solicitação</span>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Referências do DOM
    const headerInicial = wrapper.querySelector('#ns-header-inicial');
    const headerSolicitacao = wrapper.querySelector('#ns-header-solicitacao');
    const dropdown = wrapper.querySelector('#dropdown-turmas');
    const trigger = dropdown.querySelector('.custom-select-trigger');
    const textoSelecionado = dropdown.querySelector('#turma-selecionada-texto');
    const opcoes = dropdown.querySelectorAll('.turma-opcao');

    const turmaTravadaBox = wrapper.querySelector('#ns-turma-travada-box');
    const turmaTravadaTexto = wrapper.querySelector('#ns-turma-travada-texto');
    const btnTrocarTurma = wrapper.querySelector('#ns-btn-trocar-turma');
    const conteudoSolicitacao = wrapper.querySelector('#ns-conteudo-solicitacao');

    const inputDataAula = wrapper.querySelector('#ns-data-aula');
    const selectPrioridade = wrapper.querySelector('#ns-prioridade');
    const textareaObs = wrapper.querySelector('#ns-observacoes');
    const charCounter = wrapper.querySelector('#ns-char-counter');
    const inputBusca = wrapper.querySelector('#ns-busca-ingrediente');
    const listaResultados = wrapper.querySelector('#ns-busca-resultados');
    const tbody = wrapper.querySelector('#ns-tabela-tbody');
    const totalItensSpan = wrapper.querySelector('#ns-total-itens');
    const btnEnviar = wrapper.querySelector('#btn-enviar-solicitacao');

    function ativarModoSolicitacao(turma) {
        turmaSelecionada = turma;
        localStorage.setItem('turmaSelecionada', turma);

        headerInicial.classList.add('ns-oculto');
        headerSolicitacao.classList.remove('ns-oculto');

        dropdown.classList.add('ns-oculto');
        turmaTravadaTexto.textContent = turma;
        turmaTravadaBox.classList.remove('ns-oculto');

        conteudoSolicitacao.classList.remove('ns-oculto');
    }

    function voltarParaSelecaoTurma() {
        headerInicial.classList.remove('ns-oculto');
        headerSolicitacao.classList.add('ns-oculto');

        turmaTravadaBox.classList.add('ns-oculto');
        dropdown.classList.remove('ns-oculto');
        textoSelecionado.textContent = 'Selecione...';
        trigger.classList.remove('selecionado');

        conteudoSolicitacao.classList.add('ns-oculto');
    }

    // Eventos do Dropdown Customizado
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('aberto');
    });

    opcoes.forEach((opcao) => {
        opcao.addEventListener('click', (e) => {
            e.stopPropagation();
            const valor = opcao.getAttribute('data-valor');
            textoSelecionado.textContent = valor;
            trigger.classList.add('selecionado');
            dropdown.classList.remove('aberto');
            ativarModoSolicitacao(valor);
        });
    });

    btnTrocarTurma.addEventListener('click', voltarParaSelecaoTurma);

    document.addEventListener('click', () => {
        dropdown.classList.remove('aberto');
        listaResultados.classList.remove('ativo');
    });

    // Contador de caracteres
    function atualizarContador() {
        charCounter.textContent = `${textareaObs.value.length}/200`;
    }
    atualizarContador();
    textareaObs.addEventListener('input', atualizarContador);

    // Renderização da tabela com controle de quantidade (- / input / +)
    function renderizarTabela() {
        tbody.innerHTML = '';
        totalItensSpan.textContent = itensSolicitados.length;

        if (itensSolicitados.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'ns-tabela-vazia';
            td.textContent = 'Nenhum ingrediente adicionado. Use a barra de busca acima para incluir itens.';
            tr.appendChild(td);
            tbody.appendChild(tr);
            return;
        }

        itensSolicitados.forEach((item) => {
            const tr = document.createElement('tr');

            const tdNome = document.createElement('td');
            tdNome.innerHTML = `
                <div class="ns-ingrediente-cell">
                    <span class="ns-ingrediente-badge">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        </svg>
                    </span>
                    <strong>${escapeHTML(item.nome)}</strong>
                </div>
            `;

            const tdDesc = document.createElement('td');
            tdDesc.textContent = item.descricao;

            // Coluna Quantidade com botões - / + e input numérico
            const tdQtd = document.createElement('td');
            tdQtd.className = 'td-quantidade';

            const qtdControle = document.createElement('div');
            qtdControle.style.cssText = 'display: inline-flex; align-items: center; gap: 6px;';

            const btnMenos = document.createElement('button');
            btnMenos.type = 'button';
            btnMenos.textContent = '−';
            btnMenos.title = 'Diminuir quantidade';
            btnMenos.style.cssText = 'width: 28px; height: 28px; border: 1px solid #d1d5db; background: #f9fafb; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 15px; color: #374151;';

            const inputQtd = document.createElement('input');
            inputQtd.type = 'number';
            inputQtd.min = '0.1';
            inputQtd.step = 'any';
            inputQtd.value = item.quantidade;
            inputQtd.style.cssText = 'width: 68px !important; height: 28px !important; padding: 0 6px !important; text-align: center !important; border: 1px solid #d1d5db !important; border-radius: 6px !important; font-size: 13px !important; font-weight: 600 !important; color: #111827 !important; background: #ffffff !important; box-sizing: border-box !important;';

            const btnMais = document.createElement('button');
            btnMais.type = 'button';
            btnMais.textContent = '+';
            btnMais.title = 'Aumentar quantidade';
            btnMais.style.cssText = 'width: 28px; height: 28px; border: 1px solid #d1d5db; background: #f9fafb; border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 15px; color: #374151;';

            const spanUnidade = document.createElement('span');
            spanUnidade.textContent = item.unidade;
            spanUnidade.style.cssText = 'font-size: 13px; font-weight: 600; color: #4b5563; min-width: 32px;';

            const passo = item.passo || 1;

            btnMenos.addEventListener('click', () => {
                const novoValor = Math.max(passo, Number((Number(item.quantidade) - passo).toFixed(2)));
                item.quantidade = novoValor;
                inputQtd.value = novoValor;
            });

            btnMais.addEventListener('click', () => {
                const novoValor = Number((Number(item.quantidade) + passo).toFixed(2));
                item.quantidade = novoValor;
                inputQtd.value = novoValor;
            });

            inputQtd.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                if (!Number.isNaN(val) && val > 0) {
                    item.quantidade = val;
                }
            });

            qtdControle.append(btnMenos, inputQtd, btnMais, spanUnidade);
            tdQtd.appendChild(qtdControle);

            const tdObs = document.createElement('td');
            const inputObs = document.createElement('input');
            inputObs.type = 'text';
            inputObs.className = 'ns-item-obs-input';
            inputObs.value = item.observacao;
            inputObs.addEventListener('input', (e) => {
                item.observacao = e.target.value;
            });
            tdObs.appendChild(inputObs);

            const tdAcao = document.createElement('td');
            tdAcao.className = 'td-acao';
            const btnLixeira = document.createElement('button');
            btnLixeira.type = 'button';
            btnLixeira.className = 'ns-btn-lixeira';
            btnLixeira.title = 'Remover item';
            btnLixeira.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#888888" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
            `;
            btnLixeira.addEventListener('click', () => {
                itensSolicitados = itensSolicitados.filter((i) => i.id !== item.id);
                renderizarTabela();
            });
            tdAcao.appendChild(btnLixeira);

            tr.append(tdNome, tdDesc, tdQtd, tdObs, tdAcao);
            tbody.appendChild(tr);
        });
    }

    // Busca de ingredientes com escolha de quantidade antes de adicionar
    inputBusca.addEventListener('click', (e) => e.stopPropagation());
    inputBusca.addEventListener('input', () => {
        const termo = inputBusca.value.trim().toLowerCase();
        listaResultados.innerHTML = '';

        if (!termo) {
            listaResultados.classList.remove('ativo');
            return;
        }

        const filtrados = catalogoIngredientes.filter((ing) =>
            ing.nome.toLowerCase().includes(termo)
        );

        if (filtrados.length === 0) {
            listaResultados.innerHTML = '<div class="ns-busca-item vazio">Nenhum ingrediente encontrado.</div>';
        } else {
            filtrados.forEach((ing) => {
                const div = document.createElement('div');
                div.className = 'ns-busca-item';
                div.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 12px;';

                const infoSpan = document.createElement('span');
                infoSpan.innerHTML = `<strong>${escapeHTML(ing.nome)}</strong> ${ing.descricao ? `(${escapeHTML(ing.descricao)})` : ''}`;

                const controlesBusca = document.createElement('div');
                controlesBusca.style.cssText = 'display: flex; align-items: center; gap: 8px;';

                const inputQtdBusca = document.createElement('input');
                inputQtdBusca.type = 'number';
                inputQtdBusca.min = '0.1';
                inputQtdBusca.step = 'any';
                inputQtdBusca.value = ing.qtdPadrao;
                inputQtdBusca.style.cssText = 'width: 72px !important; height: 30px !important; padding: 0 6px !important; text-align: center !important; border: 1px solid #cbd5e1 !important; border-radius: 6px !important; font-size: 13px !important; font-weight: 600 !important; color: #111827 !important; background: #ffffff !important; box-sizing: border-box !important;';
                inputQtdBusca.addEventListener('click', (e) => e.stopPropagation());

                const unidadeSpan = document.createElement('span');
                unidadeSpan.textContent = ing.unidade;
                unidadeSpan.style.cssText = 'font-size: 13px; font-weight: 600; color: #475569; min-width: 30px;';

                const btnAdd = document.createElement('button');
                btnAdd.type = 'button';
                btnAdd.className = 'ns-busca-add';
                btnAdd.textContent = '+ Adicionar';
                btnAdd.style.cssText = 'border: none; background: #2563eb; color: #fff; padding: 5px 10px; border-radius: 6px; font-weight: 600; cursor: pointer;';

                btnAdd.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const qtdEscolhida = parseFloat(inputQtdBusca.value);
                    if (Number.isNaN(qtdEscolhida) || qtdEscolhida <= 0) {
                        alert('Informe uma quantidade válida maior que zero.');
                        return;
                    }

                    const existente = itensSolicitados.find(
                        (item) => item.nome === ing.nome && item.unidade === ing.unidade
                    );

                    if (existente) {
                        existente.quantidade = Number((Number(existente.quantidade) + qtdEscolhida).toFixed(2));
                    } else {
                        itensSolicitados.push({
                            id: Date.now(),
                            nome: ing.nome,
                            descricao: ing.descricao,
                            quantidade: qtdEscolhida,
                            unidade: ing.unidade,
                            passo: ing.passo || 1,
                            observacao: ''
                        });
                    }

                    inputBusca.value = '';
                    listaResultados.classList.remove('ativo');
                    renderizarTabela();
                });

                controlesBusca.append(inputQtdBusca, unidadeSpan, btnAdd);
                div.append(infoSpan, controlesBusca);
                listaResultados.appendChild(div);
            });
        }

        listaResultados.classList.add('ativo');
    });

    // Envio da solicitação para o backend (/cadastrar/requisicao)
    btnEnviar.addEventListener('click', async () => {
        if (!token) {
            alert('Sessão expirada ou não autenticada. Faça login novamente como Docente.');
            return;
        }

        if (!turmaSelecionada) {
            alert('Selecione uma turma antes de enviar.');
            return;
        }

        const data_prevista_uso = converterDataParaISO(inputDataAula.value);
        const prioridade = selectPrioridade.value;
        const obs = textareaObs.value.trim();

        btnEnviar.disabled = true;

        try {
            const res = await fetch('/cadastrar/requisicao', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    data_prevista_uso,
                    prioridade,
                    obs
                })
            });

            const dados = await res.json();

            if (!res.ok) {
                throw new Error(dados.mensagem || dados.error || 'Erro ao enviar requisição.');
            }

            alert(`${dados.mensagem} (ID #${dados.requisicao?.id_requisicao})`);
        } catch (erro) {
            alert(erro.message);
        } finally {
            btnEnviar.disabled = false;
        }
    });

    // Se já veio com ?turma= na URL, abre direto na segunda etapa
    if (turmaSelecionada) {
        ativarModoSolicitacao(turmaSelecionada);
    }

    renderizarTabela();
    return wrapper;
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('codigo-turma-container');
    if (container) {
        container.appendChild(criarTelaNovaSolicitacao());
    }
});