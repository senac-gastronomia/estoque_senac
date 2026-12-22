(() => {
    const ENDPOINT_RESUMO_DOCENTE = "/docente/resumo";

    const itensResumo = [
        {
            id: "docente-resumo-realizadas",
            chave: "realizadas",
            titulo: "Solicitações realizadas",
            cor: "azul",
            icone: "/public/assets/resumo.png"
        },
        {
            id: "docente-resumo-aprovadas",
            chave: "aprovadas",
            titulo: "Aprovadas",
            cor: "verde",
            icone: "/public/assets/certo.png"
        },
        {
            id: "docente-resumo-pendentes",
            chave: "pendentes",
            titulo: "Pendentes",
            cor: "amarelo",
            icone: "/public/assets/clock.png"
        }
    ];

    function buscarResumoDocente() {
        if (!window.__docenteResumoPromise) {
            const token =
                localStorage.getItem("token") ||
                localStorage.getItem("access_token") ||
                sessionStorage.getItem("token") ||
                "";

            window.__docenteResumoPromise = fetch(ENDPOINT_RESUMO_DOCENTE, {
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                }
            }).then(async (res) => {
                const json = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(json.mensagem || json.erro || "Erro ao carregar resumo do docente.");
                }
                return json;
            });
        }

        return window.__docenteResumoPromise;
    }

    function criarSecaoResumo() {
        const summaryBox = document.createElement("div");
        summaryBox.className = "summary-box";

        const titleDiv = document.createElement("div");
        titleDiv.className = "summary-title";
        titleDiv.innerHTML = `
            <img src="/public/assets/lista.png" alt="Resumo" width="20" />
            <h3>Resumo do mês</h3>
        `;
        summaryBox.appendChild(titleDiv);

        itensResumo.forEach((item) => {
            const summaryItem = document.createElement("div");
            summaryItem.className = "summary-item";
            summaryItem.innerHTML = `
                <span>
                    <img src="${item.icone}" alt="Ícone" width="16" />
                    <span class="${item.cor}">${item.titulo}</span>
                </span>
                <strong id="${item.id}">...</strong>
            `;
            summaryBox.appendChild(summaryItem);
        });

        return summaryBox;
    }

    function preencherResumo(resumoMes) {
        itensResumo.forEach((item) => {
            const el = document.getElementById(item.id);
            if (!el) return;
            const valor = resumoMes?.[item.chave];
            el.textContent = valor === null || valor === undefined ? "—" : String(valor);
        });
    }

    async function carregarResumo() {
        try {
            const json = await buscarResumoDocente();
            preencherResumo(json.resumoMes);
        } catch (erro) {
            console.warn("Erro ao carregar resumo do mês do docente:", erro);
            preencherResumo(null);
        }
    }

    function iniciarResumoDocente() {
        const container = document.getElementById("resumo-container");
        if (!container) {
            console.error("Container de resumo não encontrado no HTML!");
            return;
        }

        container.innerHTML = "";
        container.appendChild(criarSecaoResumo());
        carregarResumo();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarResumoDocente);
    } else {
        iniciarResumoDocente();
    }
})();