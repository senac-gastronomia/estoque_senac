function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

export function PesquisarPedidoTable(pedidos = []) {
    const linhas = pedidos.length > 0
        ? pedidos.map(pedido => {
            const isComprado = pedido.status.toLowerCase() === "comprado";
            const statusClass = isComprado ? "mp-status-comprado" : "mp-status-pendente";

            return `
                <tr class="mp-turma-row">
                    <td>
                        <div class="mp-turma-info">
                            <span class="mp-turma-icon">
                                <img src="/public/assets/resumo.png" alt="Pedido" class="mp-icon-img-sm">
                            </span>
                            <strong>${escapeHTML(pedido.numero)}</strong>
                        </div>
                    </td>
                    <td>${escapeHTML(pedido.data)}</td>
                    <td>${escapeHTML(pedido.auxiliar)}</td>
                    <td>
                        <span class="mp-empty-status ${statusClass}">
                            ${escapeHTML(pedido.status)}
                        </span>
                    </td>
                    <td class="mp-action-column">
                        <button 
                            type="button" 
                            class="mp-view-button" 
                            data-action="ver-pedido" 
                            data-pedido="${escapeHTML(pedido.numero)}">
                            <span>Ver pedido</span>
                            <span class="mp-arrow">→</span>
                        </button>
                    </td>
                </tr>
            `;
        }).join("")
        : `
            <tr>
                <td colspan="5" class="mp-empty-row">
                    Nenhum pedido encontrado.
                </td>
            </tr>
        `;

    return `
        <section class="mp-panel">
            <div class="mp-panel-header mp-search-header">
                <div class="mp-section-title">
                    <div class="mp-section-icon">
                        <img src="/public/assets/icons8-clipboard-50.png" alt="Solicitações" class="mp-icon-img-md">
                    </div>
                    <div>
                        <h2>Solicitações</h2>
                        <p>Filtre pelo número do pedido ou nome do auxiliar.</p>
                    </div>
                </div>

                <input 
                    type="text" 
                    id="busca-numero-pedido" 
                    class="mp-search-input"
                    placeholder="Buscar por número do pedido..." 
                />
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

            <div class="mp-panel-footer">
                ${pedidos.length} ${pedidos.length === 1 ? "pedido" : "pedidos"}
            </div>
        </section>
    `;
}