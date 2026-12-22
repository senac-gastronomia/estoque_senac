const ENDPOINT_REQUISICOES = "/requisicoes";
const container = document.querySelector("#apoio-pedidos-container");

let todasRequisicoes = [];
let termoBusca = "";
let statusFiltro = "Todos";
let pedidoAberto = null;

function obterHeaders() {
    const token =
        localStorage.getItem("token") ||
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("token") ||
        "";

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
}

function formatarNumeroPedido(id) {
    return String(id ?? "").padStart(6, "0");
}

function formatarDataPrevista(valor) {
    if (!valor) return "—";
    const match = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) return `${match[3]}/${match[2]}/${match[1]}`;

    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return "—";
    return data.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

function formatarDataSolicitacao(valor) {
    if (!valor) return "—";
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return "—";
    return data.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
}

function formatarQuantidadeItem(valor) {
    const num = Number(valor);
    if (Number.isNaN(num)) return "—";
    return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(num);
}

function obterClasseStatus(status) {
    if (status === "Aprovada") return "mp-status-aprovada";
    if (status === "Recusada") return "mp-status-recusada";
    if (status === "Concluída") return "mp-status-concluida";
    return "mp-status-pendente";
}

function obterClassePrioridade(prioridade) {
    if (prioridade === "Alta") return "mp-prioridade-alta";
    if (prioridade === "Baixa") return "mp-prioridade-baixa";
    return "mp-prioridade-media";
}

function obterTextoSolicitante(item) {
    const sol = item.solicitante || {};
    const principal = sol.nome || sol.email || "Usuário";
    const partesSecundarias = [];

    if (sol.num_registro !== null && sol.num_registro !== undefined) {
        partesSecundarias.push(`Reg. ${sol.num_registro}`);
    }
    if (sol.nome && sol.email) {
        partesSecundarias.push(sol.email);
    }

    return {
        principal,
        secundario: partesSecundarias.join(" • ") || (sol.perfil_usuario || "")
    };
}

function mostrarFeedback(texto, tipo = "ok") {
    const el = document.getElementById("apoio-pedidos-feedback");
    if (!el) return;

    if (!texto) {
        el.textContent = "";
        el.className = "mp-feedback";
        return;
    }

    el.textContent = texto;
    el.className = `mp-feedback ativo ${tipo === "erro" ? "mp-feedback-erro" : "mp-feedback-ok"}`;
}

function filtrarLista() {
    const termo = termoBusca.trim().toLowerCase();

    return todasRequisicoes.filter((item) => {
        const passaStatus = statusFiltro === "Todos" || item.status === statusFiltro;
        if (!passaStatus) return false;
        if (!termo) return true;

        const numero = formatarNumeroPedido(item.id_requisicao);
        const obs = String(item.obs || "").toLowerCase();
        const sol = item.solicitante || {};
        const textoSolicitante = [
            sol.nome,
            sol.email,
            sol.num_registro
        ].filter(Boolean).join(" ").toLowerCase();
        const textoItens = (Array.isArray(item.itens) ? item.itens : [])
            .map((it) => [it.nome, it.descricao].filter(Boolean).join(" "))
            .join(" ")
            .toLowerCase();

        return (
            numero.includes(termo) ||
            String(item.id_requisicao).includes(termo) ||
            obs.includes(termo) ||
            textoSolicitante.includes(termo) ||
            textoItens.includes(termo)
        );
    });
}

function criarBadgeStatus(status) {
    const texto = status || "Pendente";
    const span = document.createElement("span");
    span.className = `mp-status-badge ${obterClasseStatus(texto)}`;
    span.textContent = texto;
    return span;
}

function criarBadgePrioridade(prioridade) {
    const texto = prioridade || "—";
    const span = document.createElement("span");
    span.className = `mp-prioridade-badge ${obterClassePrioridade(texto)}`;
    span.textContent = texto;
    return span;
}

function criarSecaoItensModal(itens) {
    const lista = Array.isArray(itens) ? itens : [];

    const secao = document.createElement("div");
    secao.className = "mp-modal-itens";

    const titulo = document.createElement("span");
    titulo.className = "mp-modal-label";
    titulo.textContent = `Ingredientes solicitados (${lista.length})`;
    secao.appendChild(titulo);

    if (lista.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "mp-modal-itens-vazio";
        vazio.textContent = "Nenhum ingrediente vinculado a este pedido.";
        secao.appendChild(vazio);
        return secao;
    }

    const wrap = document.createElement("div");
    wrap.className = "mp-modal-itens-wrap";

    const tabela = document.createElement("table");
    tabela.className = "mp-modal-itens-table";

    const thead = document.createElement("thead");
    const trHead = document.createElement("tr");
    ["Ingrediente", "Quantidade", "Observação"].forEach((col) => {
        const th = document.createElement("th");
        th.textContent = col;
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    const tbody = document.createElement("tbody");
    lista.forEach((item) => {
        const tr = document.createElement("tr");

        const tdNome = document.createElement("td");
        const strong = document.createElement("strong");
        strong.textContent = item.nome || `Insumo #${item.fk_insumo}`;
        tdNome.appendChild(strong);
        if (item.descricao) {
            const small = document.createElement("small");
            small.textContent = item.descricao;
            tdNome.appendChild(small);
        }

        const tdQtd = document.createElement("td");
        tdQtd.className = "mp-modal-item-qtd";
        tdQtd.textContent = `${formatarQuantidadeItem(item.quantidade)} ${item.unidade_medida || ""}`.trim();

        const tdObs = document.createElement("td");
        tdObs.textContent = String(item.obs || "").trim() || "—";

        tr.append(tdNome, tdQtd, tdObs);
        tbody.appendChild(tr);
    });

    tabela.append(thead, tbody);
    wrap.appendChild(tabela);
    secao.appendChild(wrap);
    return secao;
}

function renderizarEstrutura() {
    if (!container) return;

    container.innerHTML = `
        <div class="mp-page">
            <header class="mp-page-header">
                <div class="mp-page-icon">
                    <img src="/public/assets/lista.png" alt="Pedidos" class="mp-icon-img-lg" />
                </div>
                <div>
                    <h1>Pedidos</h1>
                    <p>Visualize e gerencie as solicitações enviadas pelos docentes.</p>
                </div>
            </header>

            <div id="apoio-pedidos-feedback" class="mp-feedback" role="status"></div>

            <section class="mp-panel">
                <div class="mp-panel-header">
                    <div class="mp-section-title">
                        <div class="mp-section-icon">
                            <img src="/public/assets/resumo.png" alt="Lista" class="mp-icon-img-md" />
                        </div>
                        <div>
                            <h2>Solicitações recebidas</h2>
                            <p>Busque por número, solicitante, ingrediente ou observação e atualize o status.</p>
                        </div>
                    </div>

                    <div class="mp-toolbar">
                        <input
                            type="search"
                            id="apoio-busca-input"
                            class="mp-search-input"
                            placeholder="Buscar por nº, e-mail, registro, ingrediente ou observação..."
                        />
                        <select id="apoio-status-select" class="mp-status-select" aria-label="Filtrar por status">
                            <option value="Todos">Todos os status</option>
                            <option value="Pendente">Pendente</option>
                            <option value="Aprovada">Aprovada</option>
                            <option value="Recusada">Recusada</option>
                            <option value="Concluída">Concluída</option>
                        </select>
                    </div>
                </div>

                <div class="mp-table-wrapper">
                    <table class="mp-table">
                        <thead>
                            <tr>
                                <th>Nº Pedido</th>
                                <th>Solicitante</th>
                                <th>Data prevista</th>
                                <th>Prioridade</th>
                                <th>Status</th>
                                <th class="mp-action-column">Ações</th>
                            </tr>
                        </thead>
                        <tbody id="apoio-pedidos-tbody">
                            <tr>
                                <td colspan="6" class="mp-empty-row">Carregando pedidos...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="mp-panel-footer">
                    <span id="apoio-total-footer">0 pedidos</span>
                </div>
            </section>
        </div>

        <div id="apoio-modal-overlay" class="mp-modal-overlay" aria-hidden="true">
            <div class="mp-modal" role="dialog" aria-modal="true" aria-labelledby="apoio-modal-titulo">
                <div class="mp-modal-header">
                    <h3 id="apoio-modal-titulo">Detalhes do pedido</h3>
                    <button type="button" id="apoio-modal-fechar" class="mp-modal-close" aria-label="Fechar">×</button>
                </div>
                <div id="apoio-modal-body" class="mp-modal-body"></div>
                <div id="apoio-modal-footer" class="mp-modal-footer"></div>
            </div>
        </div>
    `;

    const inputBusca = document.getElementById("apoio-busca-input");
    const selectStatus = document.getElementById("apoio-status-select");
    const overlay = document.getElementById("apoio-modal-overlay");
    const btnFechar = document.getElementById("apoio-modal-fechar");

    inputBusca?.addEventListener("input", (event) => {
        termoBusca = event.target.value;
        renderizarTabela();
    });

    selectStatus?.addEventListener("change", (event) => {
        statusFiltro = event.target.value;
        renderizarTabela();
    });

    const fecharModal = () => {
        pedidoAberto = null;
        overlay?.classList.remove("ativo");
        overlay?.setAttribute("aria-hidden", "true");
    };

    btnFechar?.addEventListener("click", fecharModal);
    overlay?.addEventListener("click", (event) => {
        if (event.target === overlay) fecharModal();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") fecharModal();
    });
}

function fecharModalApoio() {
    pedidoAberto = null;
    const overlay = document.getElementById("apoio-modal-overlay");
    overlay?.classList.remove("ativo");
    overlay?.setAttribute("aria-hidden", "true");
}

function criarBotaoAcao(texto, classe, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = classe;
    btn.textContent = texto;
    btn.addEventListener("click", () => onClick(btn));
    return btn;
}

async function alterarStatus(pedido, novoStatus, botaoEl) {
    if (
        novoStatus === "Recusada" &&
        !window.confirm(`Deseja realmente recusar o pedido #${formatarNumeroPedido(pedido.id_requisicao)}?`)
    ) {
        return;
    }

    if (botaoEl) botaoEl.disabled = true;
    mostrarFeedback("");

    try {
        const res = await fetch(`${ENDPOINT_REQUISICOES}/${pedido.id_requisicao}/status`, {
            method: "PATCH",
            headers: obterHeaders(),
            body: JSON.stringify({ status: novoStatus })
        });

        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(json.mensagem || json.erro || "Erro ao atualizar status.");
        }

        todasRequisicoes = todasRequisicoes.map((item) =>
            item.id_requisicao === pedido.id_requisicao
                ? { ...item, status: json.requisicao?.status || novoStatus }
                : item
        );

        renderizarTabela();
        mostrarFeedback(
            `Pedido #${formatarNumeroPedido(pedido.id_requisicao)} marcado como "${novoStatus}".`,
            "ok"
        );

        if (pedidoAberto && pedidoAberto.id_requisicao === pedido.id_requisicao) {
            fecharModalApoio();
        }
    } catch (erro) {
        console.warn("Erro ao alterar status:", erro);
        mostrarFeedback(erro.message || "Falha ao atualizar status do pedido.", "erro");
    } finally {
        if (botaoEl) botaoEl.disabled = false;
    }
}

function criarCampoModal(rotulo, conteudo) {
    const div = document.createElement("div");
    div.className = "mp-modal-field";

    const label = document.createElement("span");
    label.className = "mp-modal-label";
    label.textContent = rotulo;
    div.appendChild(label);

    if (conteudo instanceof Node) {
        div.appendChild(conteudo);
    } else {
        const valor = document.createElement("strong");
        valor.textContent = String(conteudo || "—");
        div.appendChild(valor);
    }

    return div;
}

function abrirModalPedido(pedido) {
    const overlay = document.getElementById("apoio-modal-overlay");
    const titulo = document.getElementById("apoio-modal-titulo");
    const body = document.getElementById("apoio-modal-body");
    const footer = document.getElementById("apoio-modal-footer");
    if (!overlay || !titulo || !body || !footer) return;

    pedidoAberto = pedido;
    titulo.textContent = `Pedido #${formatarNumeroPedido(pedido.id_requisicao)}`;
    body.innerHTML = "";
    footer.innerHTML = "";

    const sol = obterTextoSolicitante(pedido);
    const grid = document.createElement("div");
    grid.className = "mp-modal-grid";

    grid.appendChild(criarCampoModal("Solicitante", sol.secundario ? `${sol.principal} (${sol.secundario})` : sol.principal));
    grid.appendChild(criarCampoModal("Status", criarBadgeStatus(pedido.status)));
    grid.appendChild(criarCampoModal("Prioridade", criarBadgePrioridade(pedido.prioridade)));
    grid.appendChild(criarCampoModal("Data da solicitação", formatarDataSolicitacao(pedido.data_solicitacao)));
    grid.appendChild(criarCampoModal("Data prevista de uso", formatarDataPrevista(pedido.data_prevista_uso)));

    body.appendChild(grid);
    body.appendChild(criarSecaoItensModal(pedido.itens));

    const obsBox = document.createElement("div");
    obsBox.className = "mp-modal-obs";
    const obsLabel = document.createElement("span");
    obsLabel.className = "mp-modal-label";
    obsLabel.textContent = "Observações";
    const obsTexto = document.createElement("p");
    obsTexto.textContent = String(pedido.obs || "").trim() || "Nenhuma observação informada.";
    obsBox.appendChild(obsLabel);
    obsBox.appendChild(obsTexto);
    body.appendChild(obsBox);

    if (pedido.status === "Pendente") {
        footer.appendChild(
            criarBotaoAcao("Recusar", "mp-btn-acao mp-btn-recusar", (btn) => alterarStatus(pedido, "Recusada", btn))
        );
        footer.appendChild(
            criarBotaoAcao("Aprovar", "mp-btn-acao mp-btn-aprovar", (btn) => alterarStatus(pedido, "Aprovada", btn))
        );
    } else if (pedido.status === "Aprovada") {
        footer.appendChild(
            criarBotaoAcao("Concluir", "mp-btn-acao mp-btn-concluir", (btn) => alterarStatus(pedido, "Concluída", btn))
        );
    }

    footer.appendChild(criarBotaoAcao("Fechar", "mp-view-button", fecharModalApoio));

    overlay.classList.add("ativo");
    overlay.setAttribute("aria-hidden", "false");
}

function renderizarMensagemTabela(texto, erro = false) {
    const tbody = document.getElementById("apoio-pedidos-tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.className = erro ? "mp-empty-row mp-empty-erro" : "mp-empty-row";
    td.textContent = texto;
    tr.appendChild(td);
    tbody.appendChild(tr);
}

function renderizarTabela() {
    const tbody = document.getElementById("apoio-pedidos-tbody");
    const footer = document.getElementById("apoio-total-footer");
    if (!tbody) return;

    const filtrados = filtrarLista();

    if (footer) {
        footer.textContent = filtrados.length === 1 ? "1 pedido" : `${filtrados.length} pedidos`;
    }

    if (filtrados.length === 0) {
        renderizarMensagemTabela(
            todasRequisicoes.length === 0
                ? "Nenhuma solicitação registrada até o momento."
                : "Nenhum pedido encontrado com os filtros aplicados."
        );
        return;
    }

    tbody.innerHTML = "";

    filtrados.forEach((pedido) => {
        const tr = document.createElement("tr");
        tr.className = "mp-turma-row";

        const tdNum = document.createElement("td");
        const numWrap = document.createElement("div");
        numWrap.className = "mp-turma-info";
        const iconWrap = document.createElement("span");
        iconWrap.className = "mp-turma-icon";
        const iconImg = document.createElement("img");
        iconImg.src = "/public/assets/resumo.png";
        iconImg.alt = "Pedido";
        iconImg.className = "mp-icon-img-sm";
        iconWrap.appendChild(iconImg);
        const strongNum = document.createElement("strong");
        strongNum.textContent = formatarNumeroPedido(pedido.id_requisicao);
        numWrap.appendChild(iconWrap);
        numWrap.appendChild(strongNum);
        tdNum.appendChild(numWrap);

        const sol = obterTextoSolicitante(pedido);
        const tdSol = document.createElement("td");
        const solWrap = document.createElement("div");
        solWrap.className = "mp-turma-info";
        const solText = document.createElement("div");
        const strongSol = document.createElement("strong");
        strongSol.textContent = sol.principal;
        solText.appendChild(strongSol);
        if (sol.secundario) {
            const smallSol = document.createElement("small");
            smallSol.textContent = sol.secundario;
            solText.appendChild(smallSol);
        }
        solWrap.appendChild(solText);
        tdSol.appendChild(solWrap);

        const tdDataPrev = document.createElement("td");
        tdDataPrev.textContent = formatarDataPrevista(pedido.data_prevista_uso);

        const tdPrioridade = document.createElement("td");
        tdPrioridade.appendChild(criarBadgePrioridade(pedido.prioridade));

        const tdStatus = document.createElement("td");
        tdStatus.appendChild(criarBadgeStatus(pedido.status));

        const tdAcao = document.createElement("td");
        tdAcao.className = "mp-action-column";
        const actionsGroup = document.createElement("div");
        actionsGroup.className = "mp-actions-group";

        if (pedido.status === "Pendente") {
            actionsGroup.appendChild(
                criarBotaoAcao("Aprovar", "mp-btn-acao mp-btn-aprovar", (btn) => alterarStatus(pedido, "Aprovada", btn))
            );
            actionsGroup.appendChild(
                criarBotaoAcao("Recusar", "mp-btn-acao mp-btn-recusar", (btn) => alterarStatus(pedido, "Recusada", btn))
            );
        } else if (pedido.status === "Aprovada") {
            actionsGroup.appendChild(
                criarBotaoAcao("Concluir", "mp-btn-acao mp-btn-concluir", (btn) => alterarStatus(pedido, "Concluída", btn))
            );
        }

        const btnVer = document.createElement("button");
        btnVer.type = "button";
        btnVer.className = "mp-view-button";
        btnVer.innerHTML = `<span>Ver</span><span class="mp-arrow">→</span>`;
        btnVer.addEventListener("click", () => abrirModalPedido(pedido));
        actionsGroup.appendChild(btnVer);

        tdAcao.appendChild(actionsGroup);

        tr.appendChild(tdNum);
        tr.appendChild(tdSol);
        tr.appendChild(tdDataPrev);
        tr.appendChild(tdPrioridade);
        tr.appendChild(tdStatus);
        tr.appendChild(tdAcao);

        tbody.appendChild(tr);
    });
}

async function carregarPedidos() {
    try {
        const res = await fetch(ENDPOINT_REQUISICOES, { headers: obterHeaders() });
        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(json.mensagem || json.erro || "Erro ao carregar pedidos.");
        }

        todasRequisicoes = Array.isArray(json.requisicoes) ? json.requisicoes : [];
        renderizarTabela();
    } catch (erro) {
        console.warn("Erro ao carregar pedidos do apoio:", erro);
        renderizarMensagemTabela(erro.message || "Não foi possível carregar os pedidos.", true);
    }
}

renderizarEstrutura();
carregarPedidos();