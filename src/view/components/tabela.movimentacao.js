function obterTokenDashboard() {
    return (
        localStorage.getItem("token") ||
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("token") ||
        ""
    );
}

async function criarTabelaMovimentacoes() {
    const wrapper = document.createElement("div");
    wrapper.className = "movimentacoes-wrapper";

    let dados = [];

    try {
        const resposta = await fetch("http://localhost:3600/relatorios/movimentacoes-recentes?limite=5", {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${obterTokenDashboard()}`
            }
        });

        if (resposta.ok) {
            dados = await resposta.json();
        }
    } catch (erro) {
        console.error("Erro ao carregar movimentações recentes no dashboard:", erro);
    }

    let linhasTabela = "";

    if (!Array.isArray(dados) || dados.length === 0) {
        linhasTabela = `
            <tr class="tabela-linha">
                <td colspan="5" class="tabela-celula" style="text-align: center; color: #64748b; padding: 28px;">
                    Nenhuma movimentação registrada recentemente.
                </td>
            </tr>
        `;
    } else {
        dados.forEach((item) => {
            const tipoLower = String(item.movement || "").trim().toLowerCase();

            let corTexto = "#dc2626";
            let corFundo = "#fee2e2";
            let iconeSeta = "↓";
            let textoExibido = "Saída";

            if (tipoLower === "entrada") {
                corTexto = "#16a34a";
                corFundo = "#dcfce7";
                iconeSeta = "↑";
                textoExibido = "Entrada";
            } else if (tipoLower === "descarte") {
                corTexto = "#ea580c";
                corFundo = "#ffedd5";
                iconeSeta = "✕";
                textoExibido = "Descarte";
            }

            linhasTabela += `
                <tr class="tabela-linha">
                    <td class="tabela-celula font-bold">${item.product}</td>
                    <td class="tabela-celula">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="color: ${corTexto}; font-weight: bold; font-size: 16px;">${iconeSeta}</span>
                            <span style="background-color: ${corFundo}; color: ${corTexto}; padding: 4px 16px; border-radius: 12px; font-weight: bold; font-size: 13px;">
                                ${textoExibido}
                            </span>
                        </div>
                    </td>
                    <td class="tabela-celula font-bold">${item.quantity}</td>
                    <td class="tabela-celula font-bold">${item.responsible}</td>
                    <td class="tabela-celula font-bold">${item.time}</td>
                </tr>
            `;
        });
    }

    wrapper.innerHTML = `
        <style>
            .movimentacoes-card {
                background: #ffffff;
                border: 1px solid #e5e5e5;
                border-radius: 12px;
                font-family: Arial, sans-serif;
                overflow: hidden;
                width: 100%;
                box-shadow: 0 2px 4px rgba(0,0,0,0.02);
            }
            .movimentacoes-header {
                padding: 20px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .movimentacoes-header h2 {
                margin: 0;
                font-size: 18px;
                color: #111;
                font-weight: bold;
            }
            .movimentacoes-table {
                width: 100%;
                border-collapse: collapse;
                text-align: left;
            }
            .tabela-cabecalho {
                background-color: #f8f9fa;
            }
            .tabela-cabecalho th {
                padding: 15px 20px;
                font-size: 15px;
                color: #111;
                font-weight: bold;
            }
            .tabela-linha {
                border-bottom: 1px solid #f0f0f0;
            }
            .tabela-linha:last-child {
                border-bottom: none;
            }
            .tabela-celula {
                padding: 15px 20px;
                font-size: 14px;
                color: #111;
                vertical-align: middle;
            }
            .font-bold {
                font-weight: bold;
            }
            .movimentacoes-footer {
                padding: 15px 20px;
                display: flex;
                justify-content: flex-end;
                border-top: 1px solid #f0f0f0;
            }
            .btn-ver-todas {
                background: #ffffff;
                border: 1px solid #e5e5e5;
                padding: 8px 16px;
                border-radius: 6px;
                font-size: 13px;
                color: #111;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 6px;
                transition: background 0.2s;
            }
            .btn-ver-todas:hover {
                background: #f8f9fa;
            }
        </style>

        <div class="movimentacoes-card">
            <div class="movimentacoes-header">
                <img src="/public/assets/transferir.png" alt="Movimentações" style="width: 24px; object-fit: contain;" onerror="this.style.display='none';">
                <h2>Movimentações recentes</h2>
            </div>

            <div style="overflow-x: auto;">
                <table class="movimentacoes-table">
                    <thead>
                        <tr class="tabela-cabecalho">
                            <th>Produtos</th>
                            <th>Movimentações</th>
                            <th>Quantidade</th>
                            <th>Responsável</th>
                            <th>Data / Horário</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhasTabela}
                    </tbody>
                </table>
            </div>

            <div class="movimentacoes-footer">
                <button class="btn-ver-todas" type="button">
                    Ver todas as movimentações <span>›</span>
                </button>
            </div>
        </div>
    `;

    const btnVerTodas = wrapper.querySelector(".btn-ver-todas");
    if (btnVerTodas) {
        btnVerTodas.addEventListener("click", () => {
            window.location.href = "/src/view/relatoriosAuxiliar.html";
        });
    }

    return wrapper;
}

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("movimentacoes-container");
    if (container) {
        const tabela = await criarTabelaMovimentacoes();
        container.appendChild(tabela);
    }
});