(() => {
    const ENDPOINT_RESUMO_DOCENTE = "/docente/resumo";

    const definicaoCartoes = [
        {
            idValor: "docente-card-valor-estoque",
            idUnidade: "docente-card-unidade-estoque",
            chave: "produtosEstoque",
            titulo: "Produtos em estoque",
            unidadeSingular: "item",
            unidadePlural: "itens",
            descricao: "total de produtos disponíveis",
            classeCard: "docente-card-laranja",
            classeIcone: "docente-card-icon-laranja",
            icone: "/public/assets/caixa.png"
        },
        {
            idValor: "docente-card-valor-pendentes",
            idUnidade: "docente-card-unidade-pendentes",
            chave: "solicitacoesPendentes",
            titulo: "Solicitações pendentes",
            unidadeSingular: "solicitação",
            unidadePlural: "solicitações",
            descricao: "Aguardando aprovação",
            classeCard: "docente-card-amarelo",
            classeIcone: "docente-card-icon-amarelo",
            icone: "/public/assets/clock.png"
        },
        {
            idValor: "docente-card-valor-aprovadas",
            idUnidade: "docente-card-unidade-aprovadas",
            chave: "solicitacoesAprovadas",
            titulo: "Solicitações aprovadas",
            unidadeSingular: "solicitação",
            unidadePlural: "solicitações",
            descricao: "Aprovadas",
            classeCard: "docente-card-verde",
            classeIcone: "docente-card-icon-verde",
            icone: "/public/assets/certo.png"
        },
        {
            idValor: "docente-card-valor-indisponiveis",
            idUnidade: "docente-card-unidade-indisponiveis",
            chave: "itensIndisponiveis",
            titulo: "Itens indisponíveis",
            unidadeSingular: "item",
            unidadePlural: "itens",
            descricao: "Sem estoque disponível",
            classeCard: "docente-card-vermelho",
            classeIcone: "docente-card-icon-vermelho",
            icone: "/public/assets/warning.png"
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

    function criarCartaoStat({
        idValor,
        idUnidade,
        titulo,
        unidadePlural,
        descricao,
        classeCard,
        classeIcone,
        icone
    }) {
        const card = document.createElement("div");
        card.className = `card ${classeCard}`;

        card.innerHTML = `
            <div class="card-icon docente-card-icon ${classeIcone}">
                <img src="${icone}" alt="${titulo}" />
            </div>
            <div>
                <div class="card-title">${titulo}</div>
                <div class="card-value">
                    <span id="${idValor}">...</span>
                    <span id="${idUnidade}">${unidadePlural}</span>
                </div>
                <div class="card-desc">${descricao}</div>
            </div>
        `;

        return card;
    }

    function atualizarCartao(cartao, valor) {
        const elValor = document.getElementById(cartao.idValor);
        const elUnidade = document.getElementById(cartao.idUnidade);

        if (elValor) {
            elValor.textContent = valor === null || valor === undefined ? "—" : String(valor);
        }

        if (elUnidade) {
            elUnidade.textContent = valor === 1 ? cartao.unidadeSingular : cartao.unidadePlural;
        }
    }

    async function carregarCartoes() {
        try {
            const json = await buscarResumoDocente();
            definicaoCartoes.forEach((cartao) => {
                atualizarCartao(cartao, json.cards?.[cartao.chave]);
            });
        } catch (erro) {
            console.warn("Erro ao carregar cards do docente:", erro);
            definicaoCartoes.forEach((cartao) => atualizarCartao(cartao, null));
        }
    }

    function iniciarCardsDocente() {
        const container = document.getElementById("dashboard-container");
        if (!container) {
            console.error("Contêiner com id 'dashboard-container' não foi encontrado no HTML.");
            return;
        }

        container.classList.add("cards-grid");
        container.innerHTML = "";

        definicaoCartoes.forEach((dados) => {
            container.appendChild(criarCartaoStat(dados));
        });

        carregarCartoes();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarCardsDocente);
    } else {
        iniciarCardsDocente();
    }
})();