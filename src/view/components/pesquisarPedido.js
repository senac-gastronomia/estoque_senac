export function criarPesquisarPedido({ onBuscar }) {
  const section = document.createElement("section");
  section.className = "card-filtro card-pesquisa-pedido";

  section.innerHTML = `
    <form class="form-pesquisa-pedido" id="form-pesquisar-pedido">
      <h3 class="titulo-pesquisa">
        <span class="icone-pesquisa">🔍</span>
        Pesquisar pedido
      </h3>
      <div class="campo-busca-pedido">
        <input
          type="search"
          id="input-buscar-pedido"
          name="termo"
          placeholder="Buscar por número do pedido..."
          autocomplete="off"
        />
        <button type="submit" class="btn-lupa" aria-label="Buscar pedido">🔍</button>
      </div>
    </form>
  `;

  const form = section.querySelector("#form-pesquisar-pedido");
  const input = section.querySelector("#input-buscar-pedido");

  const emitirBusca = () => {
    onBuscar?.(input.value.trim());
  };

  input.addEventListener("input", emitirBusca);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    emitirBusca();
  });

  return section;
}