(() => {
  const ENDPOINT_RESUMO_APOIO = "/apoio/resumo";

  const definicaoCartoes = [
    {
      idValor: "card-valor-pedidos",
      idUnidade: "card-unidade-pedidos",
      chave: "pedidosPendentes",
      titulo: "Pedidos pendentes",
      unidadeSingular: "pedido",
      unidadePlural: "pedidos",
      descricao: "aguardando análise",
      classeCard: "apoio-card-laranja",
      classeIcone: "apoio-card-icon-laranja",
      icone: "/public/assets/resumo.laranja.png"
    },
    {
      idValor: "card-valor-usuarios",
      idUnidade: "card-unidade-usuarios",
      chave: "usuariosCadastrados",
      titulo: "Usuários ativos",
      unidadeSingular: "usuário",
      unidadePlural: "usuários",
      descricao: "ativos no sistema",
      classeCard: "apoio-card-azul",
      classeIcone: "apoio-card-icon-azul",
      icone: "/public/assets/grupo-auxiliar.png"
    }
  ];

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

    const descHtml = descricao ? `<div class="card-desc">${descricao}</div>` : "";

    card.innerHTML = `
            <div class="card-icon apoio-card-icon ${classeIcone}">
                <img src="${icone}" alt="${titulo}" />
            </div>
            <div>
                <div class="card-title">${titulo}</div>
                <div class="card-value">
                    <span id="${idValor}">...</span>
                    <span id="${idUnidade}">${unidadePlural}</span>
                </div>
                ${descHtml}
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

  async function carregarValoresCards() {
    try {
      const res = await fetch(ENDPOINT_RESUMO_APOIO, { headers: obterHeaders() });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.mensagem || json.erro || "Erro ao carregar cards do painel.");
      }

      definicaoCartoes.forEach((cartao) => {
        atualizarCartao(cartao, json.cards?.[cartao.chave]);
      });
    } catch (erro) {
      console.warn("Erro ao carregar cards do Apoio:", erro);
      definicaoCartoes.forEach((cartao) => atualizarCartao(cartao, null));
    }
  }

  function iniciarCardsApoio() {
    const container = document.getElementById("dashboard-container");
    if (!container) return;

    container.innerHTML = "";
    definicaoCartoes.forEach((dados) => {
      container.appendChild(criarCartaoStat(dados));
    });

    carregarValoresCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarCardsApoio);
  } else {
    iniciarCardsApoio();
  }
})();