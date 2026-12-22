function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function obterToken() {
    return (
        localStorage.getItem('token') ||
        localStorage.getItem('access_token') ||
        sessionStorage.getItem('token') ||
        ''
    );
}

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

function calcularPasso(unidade) {
    const norm = String(unidade || '').trim().toLowerCase();
    if (['g', 'ml'].includes(norm)) return 10;
    if (['kg', 'l', 'lt', 'litro', 'litros'].includes(norm)) return 0.5;
    return 1;
}

function formatarNumero(valor) {
    const num = Number(valor);
    if (Number.isNaN(num)) return '0';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(num);
}

function arredondarQtd(valor) {
    return Number(Number(valor).toFixed(2));
}

function criarTelaNovaSolicitacao() {
    const params = new URLSearchParams(window.location.search);
    const tokenDaUrl = params.get('token');
    if (tokenDaUrl) {
        localStorage.setItem('token', tokenDaUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    let turmaSelecionada = params.get('turma') || '';
    let catalogoIngredientes = [];
    let erroCatalogo = '';
    let carregandoCatalogo = true;
    let itensSolicitados = [];

    const turmas = [
        '9900963453 - Técnico em Gastronomia',
        '9900397812 - Técnico em Gastronomia',
        '9900214649 - Técnico em Gastronomia',
        '9900172375 - Técnico em Confeitaria',
        '9900459137 - Técnico em Confeitaria',
        '9900828824 - Técnico em Confeitaria'
    ];

    const wrapper = document.createElement('div');
    wrapper.className = 'ns-wrapper';

    const opcoesHTML = turmas
        .map((turma) => `<div class="turma-opcao" data-valor="${escapeHTML(turma)}">${escapeHTML(turma)}</div>`)
        .join('');

    wrapper.innerHTML = `
        <div class="ns-page-header" id="ns-header-inicial">
            <div class="ns-header-icon-chave">
                <img src="/public/assets/key.png" alt="Chave">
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

        <div class="codigo-turma-card">
            <div class="codigo-turma-header">
                <img src="/public/assets/icons8-clipboard-50.png" alt="Código de turma">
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

        <div class="ns-conteudo-solicitacao ns-oculto" id="ns-conteudo-solicitacao">
            <div class="solicitacao-wrapper ns-dados-grid">
                <div class="solicitacao-box">
                    <div class="solicitacao-header">
                        <img src="/public/assets/resumo.png" alt="Dados">
                        <h3>Dados da solicitação</h3>
                    </div>
                    <div class="solicitacao-body">
                        <div class="input-group">
                            <label for="ns-data-aula">Data da aula</label>
                            <div class="input-with-icon">
                                <input type="text" id="ns-data-aula" value="" placeholder="DD/MM/AAAA">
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
                                <textarea id="ns-observacoes" maxlength="200" placeholder="Descreva detalhes da aula..."></textarea>
                                <span class="char-counter" id="ns-char-counter">0/200</span>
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
                            <img src="/public/assets/clock.azul.png" alt="Prazo" class="aviso-img">
                            <span>Faça sua solicitação com 20 dias de antecedência.</span>
                        </div>
                        <div class="aviso-item">
                            <img src="/public/assets/icons8-clipboard-50.png" alt="Meus Pedidos" class="aviso-img">
                            <span>Verifique a situação do pedido em: <strong>Meus Pedidos</strong>.</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="ns-busca-card">
                <div class="ns-busca-input-box">
                    <input type="text" id="ns-busca-ingrediente" placeholder="Buscar ingrediente cadastrado no estoque..." autocomplete="off">
                    <img src="/public/assets/lupa.png" alt="Buscar" class="ns-busca-icon">
                    <div class="ns-busca-resultados" id="ns-busca-resultados"></div>
                </div>
                <p id="ns-insumos-status" class="ns-insumos-status"></p>
            </div>

            <div class="ns-resumo-card">
                <div class="ns-resumo-header">
                    <img src="/public/assets/carrinho.png" alt="Resumo">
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
    const statusInsumos = wrapper.querySelector('#ns-insumos-status');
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

    listaResultados.addEventListener('click', (e) => e.stopPropagation());

    document.addEventListener('click', () => {
        dropdown.classList.remove('aberto');
        listaResultados.classList.remove('ativo');
    });

    function atualizarContador() {
        charCounter.textContent = `${textareaObs.value.length}/200`;
    }
    atualizarContador();
    textareaObs.addEventListener('input', atualizarContador);

    async function carregarCatalogoInsumos() {
        const token = obterToken();
        if (!token) {
            carregandoCatalogo = false;
            erroCatalogo = 'Faça login como Docente para carregar os ingredientes do estoque.';
            statusInsumos.textContent = erroCatalogo;
            statusInsumos.className = 'ns-insumos-status ns-insumos-erro';
            return;
        }

        statusInsumos.textContent = 'Carregando ingredientes cadastrados...';
        statusInsumos.className = 'ns-insumos-status';

        try {
            const res = await fetch('/requisicoes/insumos', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const dados = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(dados.mensagem || dados.erro || 'Erro ao carregar insumos.');
            }

            catalogoIngredientes = Array.isArray(dados.insumos) ? dados.insumos : [];
            erroCatalogo = '';
            statusInsumos.textContent =
                catalogoIngredientes.length === 0
                    ? 'Nenhum insumo cadastrado no estoque no momento.'
                    : `${catalogoIngredientes.length} ingrediente(s) disponíveis para busca.`;
        } catch (erro) {
            erroCatalogo = erro.message || 'Não foi possível carregar os insumos.';
            statusInsumos.textContent = erroCatalogo;
            statusInsumos.className = 'ns-insumos-status ns-insumos-erro';
        } finally {
            carregandoCatalogo = false;
        }
    }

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
            const cell = document.createElement('div');
            cell.className = 'ns-ingrediente-cell';
            const badge = document.createElement('span');
            badge.className = 'ns-ingrediente-badge';
            const iconImg = document.createElement('img');
            iconImg.src = '/public/assets/resumo.png';
            iconImg.alt = 'Ingrediente';
            iconImg.className = 'ns-ingrediente-icon';
            badge.appendChild(iconImg);
            const strong = document.createElement('strong');
            strong.textContent = item.nome;
            cell.append(badge, strong);
            tdNome.appendChild(cell);

            const tdDesc = document.createElement('td');
            tdDesc.textContent = item.descricao || '—';

            const tdQtd = document.createElement('td');
            tdQtd.className = 'td-quantidade';

            const qtdControle = document.createElement('div');
            qtdControle.className = 'ns-qtd-controle';

            const btnMenos = document.createElement('button');
            btnMenos.type = 'button';
            btnMenos.className = 'ns-qtd-btn';
            btnMenos.textContent = '−';
            btnMenos.title = 'Diminuir quantidade';

            const inputQtd = document.createElement('input');
            inputQtd.type = 'number';
            inputQtd.className = 'ns-qtd-input';
            inputQtd.min = '0.01';
            inputQtd.step = 'any';
            inputQtd.value = item.quantidade;

            const btnMais = document.createElement('button');
            btnMais.type = 'button';
            btnMais.className = 'ns-qtd-btn';
            btnMais.textContent = '+';
            btnMais.title = 'Aumentar quantidade';

            const spanUnidade = document.createElement('span');
            spanUnidade.className = 'ns-qtd-unidade';
            spanUnidade.textContent = item.unidade;

            const passo = item.passo || 1;

            btnMenos.addEventListener('click', () => {
                const novoValor = Math.max(0.01, arredondarQtd(Number(item.quantidade) - passo));
                item.quantidade = novoValor;
                inputQtd.value = novoValor;
            });

            btnMais.addEventListener('click', () => {
                const novoValor = arredondarQtd(Number(item.quantidade) + passo);
                item.quantidade = novoValor;
                inputQtd.value = novoValor;
            });

            inputQtd.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                if (!Number.isNaN(val) && arredondarQtd(val) > 0) {
                    item.quantidade = arredondarQtd(val);
                }
            });

            inputQtd.addEventListener('blur', () => {
                inputQtd.value = item.quantidade;
            });

            qtdControle.append(btnMenos, inputQtd, btnMais, spanUnidade);
            tdQtd.appendChild(qtdControle);

            const tdObs = document.createElement('td');
            const inputObs = document.createElement('input');
            inputObs.type = 'text';
            inputObs.className = 'ns-item-obs-input';
            inputObs.placeholder = 'Observação do item...';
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
                itensSolicitados = itensSolicitados.filter((i) => i.fk_insumo !== item.fk_insumo);
                renderizarTabela();
            });
            tdAcao.appendChild(btnLixeira);

            tr.append(tdNome, tdDesc, tdQtd, tdObs, tdAcao);
            tbody.appendChild(tr);
        });
    }

    function renderizarResultadosBusca() {
        const termo = inputBusca.value.trim().toLowerCase();
        listaResultados.innerHTML = '';

        if (carregandoCatalogo) {
            const div = document.createElement('div');
            div.className = 'ns-busca-item vazio';
            div.textContent = 'Carregando ingredientes...';
            listaResultados.appendChild(div);
            listaResultados.classList.add('ativo');
            return;
        }

        if (erroCatalogo) {
            const div = document.createElement('div');
            div.className = 'ns-busca-item vazio';
            div.textContent = erroCatalogo;
            listaResultados.appendChild(div);
            listaResultados.classList.add('ativo');
            return;
        }

        const filtrados = catalogoIngredientes.filter((ing) => {
            if (!termo) return true;
            return (
                String(ing.nome || '').toLowerCase().includes(termo) ||
                String(ing.descricao || '').toLowerCase().includes(termo)
            );
        });

        if (filtrados.length === 0) {
            const div = document.createElement('div');
            div.className = 'ns-busca-item vazio';
            div.textContent = 'Nenhum ingrediente encontrado.';
            listaResultados.appendChild(div);
        } else {
            filtrados.forEach((ing) => {
                const div = document.createElement('div');
                div.className = 'ns-busca-item ns-busca-item-row';

                const infoWrap = document.createElement('div');
                infoWrap.className = 'ns-busca-info';

                const nomeEl = document.createElement('strong');
                nomeEl.textContent = ing.nome;
                infoWrap.appendChild(nomeEl);

                const detalhes = [];
                if (ing.descricao) detalhes.push(ing.descricao);
                detalhes.push(`Disp.: ${formatarNumero(ing.quantidade_disponivel)} ${ing.unidade_medida || ''}`.trim());

                const metaEl = document.createElement('small');
                metaEl.textContent = detalhes.join(' • ');
                infoWrap.appendChild(metaEl);

                const controlesBusca = document.createElement('div');
                controlesBusca.className = 'ns-busca-controles';

                const passo = calcularPasso(ing.unidade_medida);

                const inputQtdBusca = document.createElement('input');
                inputQtdBusca.type = 'number';
                inputQtdBusca.className = 'ns-busca-qtd-input';
                inputQtdBusca.min = '0.01';
                inputQtdBusca.step = 'any';
                inputQtdBusca.value = passo;

                const unidadeSpan = document.createElement('span');
                unidadeSpan.className = 'ns-busca-unidade';
                unidadeSpan.textContent = ing.unidade_medida || '';

                const btnAdd = document.createElement('button');
                btnAdd.type = 'button';
                btnAdd.className = 'ns-busca-add';
                btnAdd.textContent = '+ Adicionar';

                btnAdd.addEventListener('click', () => {
                    const qtdBruta = parseFloat(inputQtdBusca.value);
                    const qtdEscolhida = arredondarQtd(qtdBruta);

                    if (Number.isNaN(qtdBruta) || qtdEscolhida <= 0) {
                        alert('Informe uma quantidade válida maior que zero.');
                        return;
                    }

                    const existente = itensSolicitados.find(
                        (item) => item.fk_insumo === ing.id_insumo
                    );

                    if (existente) {
                        existente.quantidade = arredondarQtd(Number(existente.quantidade) + qtdEscolhida);
                    } else {
                        itensSolicitados.push({
                            fk_insumo: ing.id_insumo,
                            nome: ing.nome,
                            descricao: ing.descricao || '',
                            quantidade: qtdEscolhida,
                            unidade: ing.unidade_medida || '',
                            passo,
                            observacao: ''
                        });
                    }

                    inputBusca.value = '';
                    listaResultados.classList.remove('ativo');
                    renderizarTabela();
                });

                controlesBusca.append(inputQtdBusca, unidadeSpan, btnAdd);
                div.append(infoWrap, controlesBusca);
                listaResultados.appendChild(div);
            });
        }

        listaResultados.classList.add('ativo');
    }

    inputBusca.addEventListener('click', (e) => {
        e.stopPropagation();
        renderizarResultadosBusca();
    });
    inputBusca.addEventListener('focus', renderizarResultadosBusca);
    inputBusca.addEventListener('input', renderizarResultadosBusca);

    btnEnviar.addEventListener('click', async () => {
        const token = obterToken();
        if (!token) {
            alert('Sessão expirada ou não autenticada. Faça login novamente como Docente.');
            return;
        }

        if (!turmaSelecionada) {
            alert('Selecione uma turma antes de enviar.');
            return;
        }

        const data_prevista_uso = converterDataParaISO(inputDataAula.value);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data_prevista_uso)) {
            alert('Informe a data da aula no formato DD/MM/AAAA.');
            inputDataAula.focus();
            return;
        }

        if (itensSolicitados.length === 0) {
            alert('Adicione pelo menos um ingrediente antes de enviar a solicitação.');
            inputBusca.focus();
            return;
        }

        const prioridade = selectPrioridade.value;
        const obs = textareaObs.value.trim();

        const itens = itensSolicitados.map((item) => ({
            fk_insumo: item.fk_insumo,
            quantidade: arredondarQtd(item.quantidade),
            obs: item.observacao.trim()
        }));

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
                    obs,
                    itens
                })
            });

            const dados = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(dados.mensagem || dados.erro || 'Erro ao enviar requisição.');
            }

            alert(`${dados.mensagem} (ID #${dados.requisicao?.id_requisicao})`);

            itensSolicitados = [];
            inputDataAula.value = '';
            textareaObs.value = '';
            atualizarContador();
            renderizarTabela();

            window.location.assign('/meus-pedidos');
        } catch (erro) {
            alert(erro.message);
        } finally {
            btnEnviar.disabled = false;
        }
    });

    if (turmaSelecionada) {
        ativarModoSolicitacao(turmaSelecionada);
    }

    renderizarTabela();
    carregarCatalogoInsumos();
    return wrapper;
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('codigo-turma-container');
    if (container) {
        container.appendChild(criarTelaNovaSolicitacao());
    }
});