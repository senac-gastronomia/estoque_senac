async function criarCartaoAlertas() {
    const wrapper = document.createElement("div");
    wrapper.className = "alertas-card";

    let todosAlertas = [];

    try {
        const resumo = window.obterResumoDashboardAuxiliar
            ? await window.obterResumoDashboardAuxiliar()
            : null;
        if (resumo) {
            todosAlertas = resumo.todosAlertas || [];
        }
    } catch (erro) {
        console.error("Erro ao carregar alertas do dashboard:", erro);
    }

    function renderizarItens(lista) {
        if (!Array.isArray(lista) || lista.length === 0) {
            return `
                <div class="alerta-item" style="background-color: #f0fdf4; border: 1px solid #bbf7d0; width: 100%;">
                    <span class="alerta-dot" style="background-color: #16a34a;"></span>
                    <strong style="color: #166534;">Nenhum alerta crítico de validade ou estoque no momento.</strong>
                </div>
            `;
        }

        return lista
            .map((alerta) => {
                const ehVermelho = alerta.severidade === "red";
                const classeCard = ehVermelho ? "alerta-red" : "alerta-yellow";
                const classeDot = ehVermelho ? "red" : "yellow";

                return `
                    <div class="alerta-item ${classeCard}">
                        <span class="alerta-dot ${classeDot}"></span>
                        <strong>${alerta.titulo}</strong>
                        <span class="alerta-data">${alerta.detalhe}</span>
                    </div>
                `;
            })
            .join("");
    }

    wrapper.innerHTML = `
        <div class="alertas-header">
            <img src="/public/assets/warning-red.png" alt="Alerta" onerror="this.src='/public/assets/warning.png'">
            <h3>Alertas Importantes</h3>
        </div>
        
        <div class="alertas-body" id="alertas-body-lista" style="flex-wrap: wrap; margin-bottom: 0;">
            ${renderizarItens(todosAlertas)}
        </div>
    `;

    return wrapper;
}

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("alertas-container");
    if (container) {
        const cartaoAlertas = await criarCartaoAlertas();
        container.appendChild(cartaoAlertas);
    }
});