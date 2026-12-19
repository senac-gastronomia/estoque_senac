const ENDPOINT_AGENDA = "/agenda";
const ROTA_AGENDA = "/apoio_agenda";
const LIMITE_TURMAS = 6;

function obterTokenTurmas() {
    return (
        localStorage.getItem("token") ||
        localStorage.getItem("access_token") ||
        sessionStorage.getItem("token") ||
        ""
    );
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function formatarDataTurma(dataISO) {
    if (!dataISO) return "—";
    const [ano, mes, dia] = String(dataISO).split("T")[0].split("-");
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataISO;
}

function obterClasseSituacao(situacao) {
    if (situacao === "Agendada") return "agendada";
    if (situacao === "Concluída") return "concluida";
    return "andamento";
}

function ordenarTurmasDashboard(a, b) {
    const peso = {
        "Em andamento": 0,
        "Agendada": 1,
        "Concluída": 2
    };

    const diffPeso = (peso[a.situacao] ?? 9) - (peso[b.situacao] ?? 9);
    if (diffPeso !== 0) return diffPeso;

    const dataA = a.data_inicio ? String(a.data_inicio).split("T")[0] : "9999-12-31";
    const dataB = b.data_inicio ? String(b.data_inicio).split("T")[0] : "9999-12-31";
    return dataA.localeCompare(dataB);
}

function renderizarBlocoTurmas(agenda = [], mensagemErro = "", classeErro = "") {
    const container = document.getElementById("turmas-container");
    if (!container) return;

    const turmasDashboard = (Array.isArray(agenda) ? agenda : [])
        .filter((item) => item && (item.situacao === "Em andamento" || item.situacao === "Agendada"))
        .sort(ordenarTurmasDashboard)
        .slice(0, LIMITE_TURMAS);

    const linhasHTML = mensagemErro
        ? `
            <tr>
                <td colspan="6" class="turmas-vazio ${classeErro}">${escaparHTML(mensagemErro)}</td>
            </tr>
        `
        : turmasDashboard.length === 0
            ? `
                <tr>
                    <td colspan="6" class="turmas-vazio">Nenhuma turma em andamento ou agendada no momento.</td>
                </tr>
            `
            : turmasDashboard.map((item) => {
                const cargaTexto = item.carga_horaria ? ` (${item.carga_horaria}h)` : "";
                const subInfo = [item.modalidade, item.formato]
                    .filter((v) => v && v !== "—")
                    .join(" • ");

                const diasHTML = Array.isArray(item.dias_semana) && item.dias_semana.length > 0
                    ? `<div class="turmas-dias-lista">${item.dias_semana
                        .map((d) => `<span class="turmas-dia-badge">${escaparHTML(String(d).slice(0, 3))}</span>`)
                        .join("")}</div>`
                    : `<span class="turmas-sem-dias">Não definidos</span>`;

                const dataConclusaoHTML = item.data_conclusao
                    ? `<div class="turma-subinfo">até ${escaparHTML(formatarDataTurma(item.data_conclusao))}</div>`
                    : "";

                const classeSituacao = obterClasseSituacao(item.situacao);

                return `
                    <tr>
                        <td>
                            <div class="turma-curso">
                                ${escaparHTML(item.cod_oferta)} - ${escaparHTML(item.curso)}${escaparHTML(cargaTexto)}
                            </div>
                            ${subInfo ? `<div class="turma-subinfo">${escaparHTML(subInfo)}</div>` : ""}
                        </td>
                        <td>${escaparHTML(item.periodo || "—")}</td>
                        <td>${diasHTML}</td>
                        <td>
                            <div>${escaparHTML(formatarDataTurma(item.data_inicio))}</div>
                            ${dataConclusaoHTML}
                        </td>
                        <td>${escaparHTML(item.docentes || "Não atribuído")}</td>
                        <td>
                            <span class="status-turma ${classeSituacao}">
                                ${escaparHTML(item.situacao)}
                            </span>
                        </td>
                    </tr>
                `;
            }).join("");

    container.innerHTML = `
        <section class="turmas-box">
            <header class="turmas-header">
                <div class="turmas-titulo">
                    <img src="/public/assets/calendario.png" alt="Turmas e agendamentos" class="turmas-icone">
                    <div>
                        <h3>Turmas ativas e próximos agendamentos</h3>
                        <p>Acompanhe as ofertas em andamento e as próximas datas de início.</p>
                    </div>
                </div>
                <a href="${ROTA_AGENDA}" class="btn-ver-agenda">Ver agenda →</a>
            </header>

            <div class="turmas-tabela-wrapper">
                <table class="turmas-tabela">
                    <thead>
                        <tr>
                            <th>Oferta / Curso</th>
                            <th>Turno</th>
                            <th>Dias</th>
                            <th>Período</th>
                            <th>Docente</th>
                            <th>Situação</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhasHTML}
                    </tbody>
                </table>
            </div>
        </section>
    `;
}

async function carregarTurmasAtivas() {
    const token = obterTokenTurmas();

    if (!token) {
        renderizarBlocoTurmas([], "Sessão expirada. Faça login novamente.", "erro");
        return;
    }

    renderizarBlocoTurmas([], "Carregando turmas...");

    try {
        const resposta = await fetch(ENDPOINT_AGENDA, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(dados.mensagem || dados.error || "Erro ao carregar agenda.");
        }

        renderizarBlocoTurmas(dados.agenda || []);
    } catch (erro) {
        console.warn("Erro ao carregar turmas ativas:", erro);
        renderizarBlocoTurmas([], erro.message || "Não foi possível carregar as turmas no momento.", "erro");
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", carregarTurmasAtivas);
} else {
    carregarTurmasAtivas();
}