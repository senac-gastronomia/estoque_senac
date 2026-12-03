function escaparHTML(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function criarTabelaVisualizarPedido() {
  const wrapper = document.createElement("div");
  wrapper.className = "vp-wrapper";

  // Dados fictícios dos ingredientes solicitados (apenas leitura)
  const itensPedido = [
    { id: 1, nome: "Arroz tipo 1", quantidade: 8, unidade: "kg", observacao: "Pacotes de 1 kg." },
    { id: 2, nome: "Feijão carioca", quantidade: 5, unidade: "kg", observacao: "" },
    { id: 3, nome: "Peito de frango", quantidade: 6, unidade: "kg", observacao: "Sem tempero." },
    { id: 4, nome: "Tomate", quantidade: 3, unidade: "kg", observacao: "" },
    { id: 5, nome: "Cebola", quantidade: 2, unidade: "kg", observacao: "" },
    { id: 6, nome: "Óleo de soja", quantidade: 4, unidade: "L", observacao: "Garrafas de 1 litro." },
    { id: 7, nome: "Sal refinado", quantidade: 500, unidade: "g", observacao: "" },
    { id: 8, nome: "Leite integral", quantidade: 12, unidade: "L", observacao: "Caixas de 1 litro." },
    { id: 9, nome: "Açúcar refinado", quantidade: 3, unidade: "kg", observacao: "" },
    { id: 10, nome: "Farinha de trigo", quantidade: 2, unidade: "kg", observacao: "" }
  ];

  const linhasHTML = itensPedido.map((item) => `
    <tr>
      <td>
        <strong class="ep-ingredient-name">${escaparHTML(item.nome)}</strong>
      </td>
      <td>${escaparHTML(item.quantidade)}</td>
      <td>
        <span class="ep-unit">${escaparHTML(item.unidade)}</span>
      </td>
      <td>
        ${item.observacao ? escaparHTML(item.observacao) : '<span class="vp-empty-obs">—</span>'}
      </td>
    </tr>
  `).join("");

  wrapper.innerHTML = `
    <section class="ep-panel vp-panel-spacing">
      <div class="ep-panel-header vp-header-flex">
        <div>
          <h2>Itens solicitados</h2>
          <p>Lista de ingredientes registrados na solicitação.</p>
        </div>
        <span class="ep-unit vp-total-badge">
          ${itensPedido.length} ${itensPedido.length === 1 ? "item" : "itens"}
        </span>
      </div>

      <div class="ep-table-wrapper">
        <table class="ep-table">
          <thead>
            <tr>
              <th>Ingrediente</th>
              <th>Quantidade</th>
              <th>Unidade</th>
              <th>Observação</th>
            </tr>
          </thead>
          <tbody>
            ${linhasHTML}
          </tbody>
        </table>
      </div>
    </section>
  `;

  return wrapper;
}

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("visualizar-pedido-container");
  if (container) {
    container.appendChild(criarTabelaVisualizarPedido());
  }
});