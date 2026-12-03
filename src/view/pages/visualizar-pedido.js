import { VisualizarPedidoComponent } from "../components/visualizar.pedido.js";

const container = document.querySelector("#visualizar-pedido-container");

function escaparHTML(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function renderVisualizarPedido(container) {
  container.innerHTML = "";

  const tela = VisualizarPedidoComponent();
  container.appendChild(tela);

  // Captura o número do pedido da URL (ex: visualizar-pedido.html?pedido=000002)
  const params = new URLSearchParams(window.location.search);
  const numeroPedido = params.get("pedido");

  if (numeroPedido) {
    const titulo = tela.querySelector("#vp-titulo-pedido");
    if (titulo) {
      titulo.textContent = `Pedido #${numeroPedido}`;
    }
  }

  // Dados fictícios dos ingredientes solicitados (apenas leitura)
  const itensPedido = [
    {
      id: 1,
      nome: "Arroz tipo 1",
      quantidade: 8,
      unidade: "kg",
      observacao: "Pacotes de 1 kg."
    },
    {
      id: 2,
      nome: "Feijão carioca",
      quantidade: 5,
      unidade: "kg",
      observacao: ""
    },
    {
      id: 3,
      nome: "Peito de frango",
      quantidade: 6,
      unidade: "kg",
      observacao: "Sem tempero."
    },
    {
      id: 4,
      nome: "Tomate",
      quantidade: 3,
      unidade: "kg",
      observacao: ""
    },
    {
      id: 5,
      nome: "Cebola",
      quantidade: 2,
      unidade: "kg",
      observacao: ""
    },
    {
      id: 6,
      nome: "Óleo de soja",
      quantidade: 4,
      unidade: "L",
      observacao: "Garrafas de 1 litro."
    },
    {
      id: 7,
      nome: "Sal refinado",
      quantidade: 500,
      unidade: "g",
      observacao: ""
    },
    {
      id: 8,
      nome: "Leite integral",
      quantidade: 12,
      unidade: "L",
      observacao: "Caixas de 1 litro."
    },
    {
      id: 9,
      nome: "Açúcar refinado",
      quantidade: 3,
      unidade: "kg",
      observacao: ""
    },
    {
      id: 10,
      nome: "Farinha de trigo",
      quantidade: 2,
      unidade: "kg",
      observacao: ""
    }
  ];

  const orderBody = tela.querySelector("#vp-order-body");
  const totalItens = tela.querySelector("#vp-total-itens");
  const orderEmpty = tela.querySelector("#vp-order-empty");

  function renderLista() {
    orderBody.innerHTML = itensPedido.map((item) => `
      <tr>
        <td>
          <strong class="ep-ingredient-name">
            ${escaparHTML(item.nome)}
          </strong>
        </td>

        <td>
          ${escaparHTML(item.quantidade)}
        </td>

        <td>
          <span class="ep-unit">${escaparHTML(item.unidade)}</span>
        </td>

        <td>
          ${item.observacao ? escaparHTML(item.observacao) : '<span style="color: #94a3b8;">—</span>'}
        </td>
      </tr>
    `).join("");

    totalItens.textContent = `${itensPedido.length} ${itensPedido.length === 1 ? "item" : "itens"}`;
    orderEmpty.hidden = itensPedido.length > 0;
  }

  // Botão Voltar
  tela.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action="voltar"]');
    if (!button) return;

    // Volta para a página anterior no histórico (ou para pesquisar-pedido.html)
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.assign("pesquisar-pedido.html");
    }
  });

  renderLista();
}

if (container) {
  renderVisualizarPedido(container);
}