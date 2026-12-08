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

function criarTelaNovaSolicitacao() {
    const params = new URLSearchParams(window.location.search);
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
        { nome: 'Ovo', descricao: '', qtdPadrao: '60 Unid' },
        { nome: 'Açúcar', descricao: '', qtdPadrao: '10 kg' },
        { nome: 'Farinha de trigo', descricao: '', qtdPadrao: '4,8 kg' },
        { nome: 'Chocolate em pó', descricao: '', qtdPadrao: '2,7 kg' },
        { nome: 'Óleo', descricao: 'Milho', qtdPadrao: '2,4 L' },
        { nome: 'Fermento em pó', descricao: '', qtdPadrao: '280 g' },
        { nome: 'Sal', descricao: '', qtdPadrao: '20 g' },
        { nome: 'Leite', descricao: 'Integral', qtdPadrao: '1,2 L' },
        { nome: 'Manteiga', descricao: 'Sem sal', qtdPadrao: '400 g' },
        { nome: 'Creme de leite', descricao: 'UHT', qtdPadrao: '2 L' },
        { nome: 'Baunilha', descricao: 'Essência', qtdPadrao: '100 ml' }
    ];

    let itensSolicitados = [
        { id: 1, nome: 'Ovo', descricao: '', quantidade: '60 Unid', observacao: 'Ovos cozidos.' },
        { id: 2, nome: 'Açúcar', descricao: '', quantidade: '10 kg', observacao: '' },
        { id: 3, nome: 'Farinha de trigo', descricao: '', quantidade: '4,8 kg', observacao: '' },
        { id: 4, nome: 'Chocolate em pó', descricao: '', quantidade: '2,7 kg', observacao: '' },
        { id: 5, nome: 'Óleo', descricao: 'Milho', quantidade: '2,4 L', observacao: '' },
        { id: 6, nome: 'Fermento em pó', descricao: '', quantidade: '280 g', observacao: '' },
        { id: 7, nome: 'Sal', descricao: '', quantidade: '20 g', observacao: '' },
        { id: 8, nome: 'Leite', descricao: 'Integral', quantidade: '1,2 L', observacao: 'Leite aquecido a 20° C.' },
        { id: 9, nome: 'Manteiga', descricao: 'Sem sal', quantidade: '400 g', observacao: '' }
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
                                <input type="text" id="ns-data-aula" value="20/07/2026" placeholder="DD/MM/AAAA">
                                <img src="/public/assets/calendario.png" alt="Calendário" class="input-icon">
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

    // Renderização da tabela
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

            const tdQtd = document.createElement('td');
            tdQtd.className = 'td-quantidade';
            tdQtd.textContent = item.quantidade;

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

    // Busca de ingredientes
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
                div.innerHTML = `
                    <span><strong>${escapeHTML(ing.nome)}</strong> ${ing.descricao ? `(${escapeHTML(ing.descricao)})` : ''}</span>
                    <span class="ns-busca-add">+ Adicionar (${escapeHTML(ing.qtdPadrao)})</span>
                `;
                div.addEventListener('click', (e) => {
                    e.stopPropagation();
                    itensSolicitados.push({
                        id: Date.now(),
                        nome: ing.nome,
                        descricao: ing.descricao,
                        quantidade: ing.qtdPadrao,
                        observacao: ''
                    });
                    inputBusca.value = '';
                    listaResultados.classList.remove('ativo');
                    renderizarTabela();
                });
                listaResultados.appendChild(div);
            });
        }

        listaResultados.classList.add('ativo');
    });

    // Envio da solicitação
    btnEnviar.addEventListener('click', () => {
        if (!turmaSelecionada) {
            alert('Selecione uma turma antes de enviar.');
            return;
        }
        if (itensSolicitados.length === 0) {
            alert('Adicione pelo menos um ingrediente antes de enviar a solicitação.');
            return;
        }
        alert(`Solicitação enviada com sucesso para a turma ${turmaSelecionada}! (${itensSolicitados.length} itens)`);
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