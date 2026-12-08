const container = document.querySelector("#apoio-pedidos-container");

const listaPedidos = [
    { numero: "000001", data: "20/04/2026", auxiliar: "Silvio Santos", status: "Comprado" },
    { numero: "000002", data: "25/04/2026", auxiliar: "Brasil H. Silva", status: "Pendente" },
    { numero: "000003", data: "27/04/2026", auxiliar: "Caramelo H. F. Carvalho", status: "Comprado" },
    { numero: "000004", data: "03/05/2026", auxiliar: "Coxinha S. Almeida", status: "Comprado" },
    { numero: "000005", data: "06/05/2026", auxiliar: "Feijoada Ferreira", status: "Pendente" },
    { numero: "000006", data: "10/05/2026", auxiliar: "Brigadeiro S. Costa", status: "Pendente" }
];

function renderizarTabelaApoio(pedidos) {
    const linhas = pedidos.length
        ? pedidos.map((pedido) => `
            <tr class="mp-turma-row">
                <td>
                    <div class="mp-turma-info">
                        <span class="mp-turma-icon">
                            <img src="/public/assets/icons8-clipboard-50.png" alt="Pedido" class="mp-icon-img-sm" onerror="this.src='/public/assets/lupa.png'">
                        </span>
                        <strong>${pedido.numero}</strong>
                    </div>
                </td>
                <td>${pedido.data}</td>
                <td>${pedido.auxiliar}</td>
                <td>
                    <span class="mp-empty-status">
                        ${pedido.status}
                    </span>
                </td>
                <td class="mp-action-column">
                    <button type="button" class="mp-view-button" data-action="editar-pedido" data-pedido="${pedido.numero}">
                        <span>Editar pedido</span>
                        <span class="mp-arrow">&rarr;</span>
                    </button>
                </td>
            </tr>
        `).join("")
        : `
            <tr>
                <td colspan="5" class="mp-empty-row">Nenhum pedido encontrado.</td>
            </tr>
        `;

    return `
        <section class="mp-panel">
            <div class="mp-panel-header">
                <div class="mp-section-title">
                    <div class="mp-section-icon">
                        <img src="/public/assets/icons8-clipboard-50.png" alt="Pedidos" class="mp-icon-img-md" onerror="this.src='/public/assets/lupa.png'">
                    </div>
                    <div>
                        <h2>Pedidos</h2>
                        <p>Filtre pelo número do pedido ou nome do auxiliar.</p>
                    </div>
                </div>

                <div style="margin-top: 14px;">
                    <input
                        type="text"
                        id="busca-numero-pedido"
                        placeholder="Buscar por número do pedido"
                        autocomplete="off"
                        style="padding: 8px 12px; border: 1px solid #dfe5ee; border-radius: 7px; font-size: 13px; color: #142d50; width: 260px; outline: none;"
                    >
                </div>
            </div>

            <div class="mp-table-wrapper">
                <table class="mp-table">
                    <thead>
                        <tr>
                            <th>Nº Pedido</th>
                            <th>Data da solicitação</th>
                            <th>Auxiliar</th>
                            <th>Status</th>
                            <th class="mp-action-column">Ação</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhas}
                    </tbody>
                </table>
            </div>

            <footer class="mp-panel-footer">
                <span>${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"}</span>
            </footer>
        </section>
    `;
}

function renderizarPaginaApoio(dadosFiltrados = listaPedidos, termoBusca = "") {
    container.innerHTML = `
        <div class="mp-page">
            <header class="mp-page-header">
                <div class="mp-page-icon">
                    <img src="/public/assets/lupa.png" alt="Pesquisar" class="mp-icon-img-lg">
                </div>

                <div>
                    <h1>Pesquisar pedido</h1>
                    <p>Consulte e acompanhe os pedidos de ingredientes realizados.</p>
                </div>
            </header>

            ${renderizarTabelaApoio(dadosFiltrados)}
        </div>
    `;

    const inputBusca = container.querySelector("#busca-numero-pedido");
    if (inputBusca) {
        inputBusca.value = termoBusca;
        inputBusca.focus();
        inputBusca.setSelectionRange(termoBusca.length, termoBusca.length);
    }
}

renderizarPaginaApoio();

container.addEventListener("input", (event) => {
    if (event.target.id !== "busca-numero-pedido") return;

    const termo = event.target.value;
    const filtrados = listaPedidos.filter((p) =>
        p.numero.toLowerCase().includes(termo.toLowerCase()) ||
        p.auxiliar.toLowerCase().includes(termo.toLowerCase())
    );

    renderizarPaginaApoio(filtrados, termo);
});

container.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="editar-pedido"]');
    if (!button) return;

    const numeroPedido = button.dataset.pedido;
    window.location.assign(`/editar-pedido?pedido=${encodeURIComponent(numeroPedido)}`);
});