const API_URL = "http://localhost:3600";

let graficoLinha = null;
let graficoDistribuicao = null;
let mostrarTodosProdutos = false;

function obterToken() {
    return (
        localStorage.getItem("token") ||
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("token") ||
        ""
    );
}

function obterHeadersAuth() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${obterToken()}`
    };
}

// ==========================================
// 1. GRÁFICO DE ENTRADA E SAÍDA (LINHA)
// ==========================================
async function carregarGraficoEntradaSaida(periodo = "month") {
    const canvas = document.getElementById("movement-line-chart");
    const wrapper = document.getElementById("movement-chart-wrapper");
    const empty = document.getElementById("movement-chart-empty");
    if (!canvas || !wrapper || !empty) return;

    try {
        const resposta = await fetch(`${API_URL}/relatorios/entrada-saida?periodo=${periodo}`, {
            headers: obterHeadersAuth()
        });

        if (!resposta.ok) throw new Error("Erro ao carregar série de entrada e saída.");

        const dados = await resposta.json();
        const labels = dados.labels || [];
        const entradas = dados.entradas || [];
        const saidas = dados.saidas || [];

        if (labels.length === 0) {
            wrapper.classList.remove("ativo");
            empty.classList.remove("oculto");
            return;
        }

        empty.classList.add("oculto");
        wrapper.classList.add("ativo");

        if (graficoLinha) graficoLinha.destroy();

        graficoLinha = new Chart(canvas.getContext("2d"), {
            type: "line",
            data: {
                labels,
                datasets: [
                    {
                        label: "Entrada",
                        data: entradas,
                        borderColor: "#16a34a",
                        backgroundColor: "#16a34a",
                        tension: 0.2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        fill: false
                    },
                    {
                        label: "Saída",
                        data: saidas,
                        borderColor: "#ef4444",
                        backgroundColor: "#ef4444",
                        tension: 0.2,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: "#f1f5f9" }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    } catch (erro) {
        console.error("Erro no gráfico de entrada e saída:", erro);
    }
}

// ==========================================
// 2. DISTRIBUIÇÃO DE RELATÓRIO (ROSCA)
// ==========================================
async function carregarGraficoDistribuicao(periodo = "month") {
    const canvas = document.getElementById("distribution-pie-chart");
    const wrapper = document.getElementById("distribution-chart-wrapper");
    const empty = document.getElementById("distribution-chart-empty");
    if (!canvas || !wrapper || !empty) return;

    try {
        const resposta = await fetch(`${API_URL}/relatorios/distribuicao?periodo=${periodo}`, {
            headers: obterHeadersAuth()
        });

        if (!resposta.ok) throw new Error("Erro ao carregar distribuição.");

        const dados = await resposta.json();
        const entrada = Number(dados.entrada || 0);
        const saida = Number(dados.saida || 0);
        const descarte = Number(dados.descarte || 0);
        const temDados = entrada + saida + descarte > 0;

        if (!temDados) {
            wrapper.classList.remove("ativo");
            empty.classList.remove("oculto");
            return;
        }

        empty.classList.add("oculto");
        wrapper.classList.add("ativo");

        if (graficoDistribuicao) graficoDistribuicao.destroy();

        graficoDistribuicao = new Chart(canvas.getContext("2d"), {
            type: "doughnut",
            data: {
                labels: ["Entrada", "Saída", "Descarte"],
                datasets: [
                    {
                        data: [entrada, saida, descarte],
                        backgroundColor: ["#16a34a", "#ef4444", "#f97316"],
                        borderWidth: 2,
                        borderColor: "#ffffff"
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "65%",
                plugins: {
                    legend: { display: false }
                }
            }
        });
    } catch (erro) {
        console.error("Erro no gráfico de distribuição:", erro);
    }
}

// ==========================================
// 3. MOVIMENTAÇÕES RECENTES (TABELA)
// ==========================================
async function carregarMovimentacoesRecentes() {
    const container = document.getElementById("movements-table");
    if (!container) return;

    try {
        const resposta = await fetch(`${API_URL}/relatorios/movimentacoes-recentes?limite=5`, {
            headers: obterHeadersAuth()
        });

        if (!resposta.ok) throw new Error("Erro ao carregar movimentações recentes.");

        const movimentacoes = await resposta.json();

        const linhasHTML =
            !Array.isArray(movimentacoes) || movimentacoes.length === 0
                ? `
                    <tr>
                        <td colspan="5" class="table-empty">
                            <div class="table-empty-content">
                                <span class="empty-icon">▤</span>
                                <p>Nenhuma movimentação registrada</p>
                                <small>As movimentações aparecerão aqui assim que forem realizadas</small>
                            </div>
                        </td>
                    </tr>
                `
                : movimentacoes
                    .map((mov) => {
                        const tipoLower = String(mov.movement || "").trim().toLowerCase();
                        let classeBadge = "mov-saida";
                        let prefixo = "↓";
                        let textoExibido = "Saída";

                        if (tipoLower === "entrada") {
                            classeBadge = "mov-entrada";
                            prefixo = "↑";
                            textoExibido = "Entrada";
                        } else if (tipoLower === "descarte") {
                            classeBadge = "mov-descarte";
                            prefixo = "✕";
                            textoExibido = "Descarte";
                        }

                        return `
                              <tr>
                                  <td>${mov.product}</td>
                                  <td>
                                      <span class="badge-mov ${classeBadge}">
                                          ${prefixo} ${textoExibido}
                                      </span>
                                  </td>
                                  <td>${mov.quantity}</td>
                                  <td>${mov.responsible}</td>
                                  <td>${mov.time}</td>
                              </tr>
                          `;
                    })
                    .join("");

        container.innerHTML = `
            <div class="table-container">
                <table class="custom-table">
                    <thead>
                        <tr>
                            <th>Produtos</th>
                            <th>Movimentações</th>
                            <th>Quantidade</th>
                            <th>Responsável</th>
                            <th>Data / Horário</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhasHTML}
                    </tbody>
                </table>
            </div>
            <button type="button" id="ver-mais-movimentacoes-btn" class="btn-ver-mais-movimentacoes">
                Ver mais movimentações
            </button>
        `;

    } catch (erro) {
        console.error("Erro ao carregar movimentações recentes:", erro);
    }
    const verMaisBtn = document.getElementById("ver-mais-movimentacoes-btn");
    if (verMaisBtn) {
        verMaisBtn.addEventListener("click", () => {
            window.location.href = "/movimentacoes-recentes";
        });
    }
}

// ==========================================
// 4. PRODUTOS MAIS UTILIZADOS (RANKING)
// ==========================================
async function carregarProdutosMaisUtilizados(periodo = "month") {
    const listaEl = document.getElementById("most-used-list");
    const emptyState = document.getElementById("most-used-empty");
    if (!listaEl || !emptyState) return;

    const limite = mostrarTodosProdutos ? 20 : 5;

    try {
        const resposta = await fetch(
            `${API_URL}/relatorios/produtos-mais-utilizados?periodo=${periodo}&limite=${limite}`,
            {
                headers: obterHeadersAuth()
            }
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os produtos mais utilizados.");
        }

        const produtos = await resposta.json();

        if (!Array.isArray(produtos) || produtos.length === 0) {
            listaEl.classList.add("oculto");
            emptyState.classList.remove("oculto");
            return;
        }

        emptyState.classList.add("oculto");
        listaEl.classList.remove("oculto");

        listaEl.innerHTML = produtos
            .map(
                (item) => `
                <li class="most-used-item">
                    <div class="most-used-info">
                        <span>
                            <span class="most-used-rank">#${item.posicao}</span>
                            ${item.nome}
                        </span>
                        <span class="most-used-qtd">${item.quantidadeFormatada}</span>
                    </div>
                    <div class="most-used-bar-bg">
                        <div class="most-used-bar-fill" style="width: ${item.percentual}%"></div>
                    </div>
                </li>
            `
            )
            .join("");
    } catch (erro) {
        console.error("Erro ao carregar produtos mais utilizados:", erro);
        listaEl.classList.add("oculto");
        emptyState.classList.remove("oculto");
    }
}

// ==========================================
// 5. BAIXAR RELATÓRIO (CSV PARA EXCEL)
// ==========================================
async function baixarRelatorioCSV() {
    const botao = document.getElementById("download-report");
    const periodFilter = document.getElementById("period-filter");
    const periodo = periodFilter ? periodFilter.value : "month";

    const nomesPeriodo = {
        week: "Esta semana",
        month: "Este mês",
        year: "Este ano"
    };

    try {
        if (botao) {
            botao.disabled = true;
            botao.innerHTML = `Gerando relatório... <span>⏳</span>`;
        }

        const headers = obterHeadersAuth();

        const [resDist, resProd, resMov] = await Promise.all([
            fetch(`${API_URL}/relatorios/distribuicao?periodo=${periodo}`, { headers }),
            fetch(`${API_URL}/relatorios/produtos-mais-utilizados?periodo=${periodo}&limite=50`, { headers }),
            fetch(`${API_URL}/relatorios/movimentacoes-recentes?limite=50`, { headers })
        ]);

        if (!resDist.ok || !resProd.ok || !resMov.ok) {
            throw new Error("Falha ao buscar os dados para exportação.");
        }

        const [distribuicao, produtos, movimentacoes] = await Promise.all([
            resDist.json(),
            resProd.json(),
            resMov.json()
        ]);

        const dataGeracao = new Date().toLocaleString("pt-BR");
        const linhas = [];

        linhas.push(`"RELATÓRIO DE ESTOQUE - COZINHA PEDAGÓGICA SENAC"`);
        linhas.push(`"Período:";"${nomesPeriodo[periodo] || periodo}"`);
        linhas.push(`"Gerado em:";"${dataGeracao}"`);
        linhas.push("");

        linhas.push(`"RESUMO DE MOVIMENTAÇÕES"`);
        linhas.push(`"Categoria";"Quantidade Total"`);
        linhas.push(`"Entrada";"${distribuicao.entrada ?? 0}"`);
        linhas.push(`"Saída (Consumo)";"${distribuicao.saida ?? 0}"`);
        linhas.push(`"Descarte";"${distribuicao.descarte ?? 0}"`);
        linhas.push(`"Total Geral";"${distribuicao.total ?? 0}"`);
        linhas.push("");

        linhas.push(`"PRODUTOS MAIS UTILIZADOS"`);
        linhas.push(`"Posição";"Produto";"Quantidade Utilizada";"Participação (%)"`);
        if (Array.isArray(produtos) && produtos.length > 0) {
            produtos.forEach((p) => {
                linhas.push(`"${p.posicao}º";"${p.nome}";"${p.quantidadeFormatada}";"${p.percentual}%"`);
            });
        } else {
            linhas.push(`"Sem dados de utilização no período"`);
        }
        linhas.push("");

        linhas.push(`"MOVIMENTAÇÕES RECENTES"`);
        linhas.push(`"Produto";"Tipo";"Quantidade";"Responsável";"Data / Horário"`);
        if (Array.isArray(movimentacoes) && movimentacoes.length > 0) {
            movimentacoes.forEach((m) => {
                linhas.push(`"${m.product}";"${m.movement}";"${m.quantity}";"${m.responsible}";"${m.time}"`);
            });
        } else {
            linhas.push(`"Nenhuma movimentação registrada"`);
        }

        const csvConteudo = "\uFEFF" + linhas.join("\n");
        const blob = new Blob([csvConteudo], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const dataArquivo = new Date().toLocaleDateString("sv-SE");
        const link = document.createElement("a");
        link.href = url;
        link.download = `relatorio-estoque-${periodo}-${dataArquivo}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (erro) {
        console.error("Erro ao baixar relatório:", erro);
        alert("Não foi possível gerar o relatório no momento.");
    } finally {
        if (botao) {
            botao.disabled = false;
            botao.innerHTML = `Baixar relatório <span>⇩</span>`;
        }
    }
}

// ==========================================
// INICIALIZAÇÃO E EVENTOS
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const periodFilter = document.getElementById("period-filter");
    const completeReportBtn = document.getElementById("complete-report-btn");
    const downloadBtn = document.getElementById("download-report");

    const periodoInicial = periodFilter ? periodFilter.value : "month";

    carregarGraficoEntradaSaida(periodoInicial);
    carregarGraficoDistribuicao(periodoInicial);
    carregarMovimentacoesRecentes();
    carregarProdutosMaisUtilizados(periodoInicial);

    if (periodFilter) {
        periodFilter.addEventListener("change", (event) => {
            const novoPeriodo = event.target.value;
            carregarGraficoEntradaSaida(novoPeriodo);
            carregarGraficoDistribuicao(novoPeriodo);
            carregarProdutosMaisUtilizados(novoPeriodo);
        });
    }

    if (completeReportBtn) {
        completeReportBtn.addEventListener("click", () => {
            mostrarTodosProdutos = !mostrarTodosProdutos;
            completeReportBtn.textContent = mostrarTodosProdutos
                ? "Ver resumo (Top 5)"
                : "Ver relatório completo";
            const periodoAtual = periodFilter ? periodFilter.value : "month";
            carregarProdutosMaisUtilizados(periodoAtual);
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener("click", baixarRelatorioCSV);
    }
});