const ENDPOINT_MINHAS = "/requisicoes/minhas";
const container = document.querySelector("#pesquisar-pedido-container");

let todasRequisicoes = [];
let termoBusca = "";
let statusFiltro = "Todos";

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

function filtrarLista() {
    const termo = termoBusca.trim().toLowerCase();

    return todasRequisicoes.filter((item) => {
        const passaStatus = statusFiltro === "Todos" || item.status === statusFiltro;
        if (!passaStatus) return false;
        if (!termo) return true;

        const numero = formatarNumeroPedido(item.id_requisicao);
        const obs = String(item.obs || "").toLowerCase();
        const prioridade = String(item.prioridade || "").toLowerCase();
        const textoItens = (Array.isArray(item.itens) ? item.itens : [])
            .map((it) => [it.nome, it.descricao].filter(Boolean).join(" "))
            .join(" ")
            .toLowerCase();

        return (
            numero.includes(termo) ||
            String(item.id_requisicao).includes(termo) ||
            obs.includes(termo) ||
            prioridade.includes(termo) ||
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
                    <img src="/public/assets/lupa.png" alt="Pesquisar" class="mp-icon-img-lg" />
                </div>
                <div>
                    <h1>Pesquisar pedido</h1>
                    <p>Consulte e acompanhe o status das suas solicitações realizadas.</p>
                </div>
            </header>

            <section class="mp-panel">
                <div class="mp-panel-header">
                    <div class="mp-section-title">
                        <div class="mp-section-icon">
                            <img src="/public/assets/lista.png" alt="Solicitações" class="mp-icon-img-md" />
                        </div>
                        <div>
                            <h2>Solicitações</h2>
                            <p>Filtre pelo número do pedido, ingrediente, prioridade, observação ou status.</p>
                        </div>
                    </div>

                    <div class="mp-toolbar">
                        <input
                            type="search"
                            id="mp-busca-input"
                            class="mp-search-input"
                            placeholder="Buscar por número, ingrediente ou observação..."
                        />
                        <select id="mp-status-select" class="mp-status-select" aria-label="Filtrar por status">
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
                                <th>Data da solicitação</th>
                                <th>Data prevista</th>
                                <th>Prioridade</th>
                                <th>Status</th>
                                <th class="mp-action-column">Ação</th>
                            </tr>
                        </thead>
                        <tbody id="mp-tbody">
                            <tr>
                                <td colspan="6" class="mp-empty-row">Carregando pedidos...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="mp-panel-footer">
                    <span id="mp-total-footer">0 pedidos</span>
                </div>
            </section>
        </div>

        <div id="mp-modal-overlay" class="mp-modal-overlay" aria-hidden="true">
            <div class="mp-modal" role="dialog" aria-modal="true" aria-labelledby="mp-modal-titulo">
                <div class="mp-modal-header">
                    <h3 id="mp-modal-titulo">Detalhes do pedido</h3>
                    <button type="button" id="mp-modal-fechar" class="mp-modal-close" aria-label="Fechar">×</button>
                </div>
                <div id="mp-modal-body" class="mp-modal-body"></div>
                <div class="mp-modal-footer">
                    <button type="button" id="mp-modal-ok" class="mp-view-button">Fechar</button>
                </div>
            </div>
        </div>
    `;

    const inputBusca = document.getElementById("mp-busca-input");
    const selectStatus = document.getElementById("mp-status-select");
    const overlay = document.getElementById("mp-modal-overlay");
    const btnFechar = document.getElementById("mp-modal-fechar");
    const btnOk = document.getElementById("mp-modal-ok");

    inputBusca?.addEventListener("input", (event) => {
        termoBusca = event.target.value;
        renderizarTabela();
    });

    selectStatus?.addEventListener("change", (event) => {
        statusFiltro = event.target.value;
        renderizarTabela();
    });

    const fecharModal = () => {
        overlay?.classList.remove("ativo");
        overlay?.setAttribute("aria-hidden", "true");
    };

    btnFechar?.addEventListener("click", fecharModal);
    btnOk?.addEventListener("click", fecharModal);
    overlay?.addEventListener("click", (event) => {
        if (event.target === overlay) fecharModal();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") fecharModal();
    });
}

function criarCampoModal(rotulo, conteudo, classeExtra = "") {
    const div = document.createElement("div");
    div.className = `mp-modal-field ${classeExtra}`.trim();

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
    const overlay = document.getElementById("mp-modal-overlay");
    const titulo = document.getElementById("mp-modal-titulo");
    const body = document.getElementById("mp-modal-body");
    if (!overlay || !titulo || !body) return;

    titulo.textContent = `Pedido #${formatarNumeroPedido(pedido.id_requisicao)}`;
    body.innerHTML = "";

    const grid = document.createElement("div");
    grid.className = "mp-modal-grid";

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

    overlay.classList.add("ativo");
    overlay.setAttribute("aria-hidden", "false");
}

function renderizarMensagemTabela(texto, erro = false) {
    const tbody = document.getElementById("mp-tbody");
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
    const tbody = document.getElementById("mp-tbody");
    const footer = document.getElementById("mp-total-footer");
    if (!tbody) return;

    const filtrados = filtrarLista();

    if (footer) {
        footer.textContent = filtrados.length === 1 ? "1 pedido" : `${filtrados.length} pedidos`;
    }

    if (filtrados.length === 0) {
        renderizarMensagemTabela(
            todasRequisicoes.length === 0
                ? "Você ainda não realizou nenhuma solicitação."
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
        const strong = document.createElement("strong");
        strong.textContent = formatarNumeroPedido(pedido.id_requisicao);
        numWrap.appendChild(iconWrap);
        numWrap.appendChild(strong);
        tdNum.appendChild(numWrap);

        const tdDataSol = document.createElement("td");
        tdDataSol.textContent = formatarDataSolicitacao(pedido.data_solicitacao);

        const tdDataPrev = document.createElement("td");
        tdDataPrev.textContent = formatarDataPrevista(pedido.data_prevista_uso);

        const tdPrioridade = document.createElement("td");
        tdPrioridade.appendChild(criarBadgePrioridade(pedido.prioridade));

        const tdStatus = document.createElement("td");
        tdStatus.appendChild(criarBadgeStatus(pedido.status));

        const tdAcao = document.createElement("td");
        tdAcao.className = "mp-action-column";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mp-view-button";
        btn.innerHTML = `<span>Ver pedido</span><span class="mp-arrow">→</span>`;
        btn.addEventListener("click", () => abrirModalPedido(pedido));
        tdAcao.appendChild(btn);

        tr.appendChild(tdNum);
        tr.appendChild(tdDataSol);
        tr.appendChild(tdDataPrev);
        tr.appendChild(tdPrioridade);
        tr.appendChild(tdStatus);
        tr.appendChild(tdAcao);

        tbody.appendChild(tr);
    });
}

async function carregarPedidos() {
    try {
        const res = await fetch(ENDPOINT_MINHAS, { headers: obterHeaders() });
        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(json.mensagem || json.erro || "Erro ao carregar seus pedidos.");
        }

        todasRequisicoes = Array.isArray(json.requisicoes) ? json.requisicoes : [];
        renderizarTabela();
    } catch (erro) {
        console.warn("Erro ao carregar meus pedidos:", erro);
        renderizarMensagemTabela(erro.message || "Não foi possível carregar os pedidos.", true);
    }
}

renderizarEstrutura();
carregarPedidos();