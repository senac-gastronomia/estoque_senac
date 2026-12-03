import { criarPesquisarPedido } from "../components/pesquisarPedido.js";
import { criarTabela } from "../components/tabela.js";

const pedidos = [
  { numero: "000001", dataSolicitacao: "20/04/2026", turma: "9900172375 - Técnico em Confeitaria", status: "Aprovado" },
  { numero: "000002", dataSolicitacao: "25/04/2026", turma: "9900963453 - Técnico em Gastronomia", status: "Em análise" },
  { numero: "000003", dataSolicitacao: "27/04/2026", turma: "9900459137 - Técnico em Confeitaria", status: "Em análise" },
  { numero: "000004", dataSolicitacao: "03/05/2026", turma: "9900397812 - Técnico em Gastronomia", status: "Aprovado" },
  { numero: "000005", dataSolicitacao: "06/05/2026", turma: "9900214649 - Técnico em Gastronomia", status: "Em análise" },
  { numero: "000006", dataSolicitacao: "10/05/2026", turma: "9900828824 - Técnico em Confeitaria", status: "Aprovado" },
  { numero: "000007", dataSolicitacao: "12/05/2026", turma: "9900172375 - Técnico em Confeitaria", status: "Aprovado" },
  { numero: "000008", dataSolicitacao: "15/05/2026", turma: "9900963453 - Técnico em Gastronomia", status: "Em análise" }
];

const ITENS_POR_PAGINA = 6;

function criarBadgeStatusPedido(status) {
  const badge = document.createElement("span");
  const isAprovado = status === "Aprovado";
  badge.className = `badge-status ${isAprovado ? "badge-sucesso" : "badge-pendente"}`;
  badge.textContent = status;
  return badge;
}

function criarAcoesPedido(row) {
  const container = document.createElement("div");
  container.className = "acoes-pedido";

  const btnVer = document.createElement("button");
  btnVer.type = "button";
  btnVer.className = "btn-acao";
  btnVer.title = `Visualizar pedido ${row.numero}`;
  btnVer.textContent = "👁";
  btnVer.addEventListener("click", () => {
    console.log("Visualizar pedido:", row);
  });

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn-acao";
  btnEditar.title = `Editar pedido ${row.numero}`;
  btnEditar.textContent = "✎";
  btnEditar.addEventListener("click", () => {
    console.log("Editar pedido:", row);
  });

  container.append(btnVer, btnEditar);
  return container;
}

const colunasPedidos = [
  { key: "numero", label: "Nº Pedido" },
  { key: "dataSolicitacao", label: "Data da solicitação" },
  { key: "turma", label: "Turma" },
  {
    key: "status",
    label: "Status",
    render: (row) => criarBadgeStatusPedido(row.status)
  },
  {
    key: "acoes",
    label: "Ações",
    render: (row) => criarAcoesPedido(row)
  }
];

function renderizarPagina() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const main = document.createElement("main");
  main.className = "conteudo-principal";

  const tituloPagina = document.createElement("div");
  tituloPagina.className = "cabecalho-pagina";
  tituloPagina.innerHTML = `
    <div class="cabecalho-icon">🖥️</div>
    <div>
      <h2>Meus pedidos</h2>
      <p>Consulte seus pedidos de ingredientes.</p>
    </div>
  `;

  let listaFiltrada = [...pedidos];
  let paginaAtual = 1;

  const paginacaoEl = document.createElement("div");
  paginacaoEl.className = "paginacao-tabela";

  const tabelaComponent = criarTabela({
    columns: colunasPedidos,
    rows: [],
    emptyMessage: "Nenhum pedido encontrado para o número informado."
  });

  function atualizarPaginacao() {
    const totalPaginas = Math.max(1, Math.ceil(listaFiltrada.length / ITENS_POR_PAGINA));
    if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

    const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
    const itensPagina = listaFiltrada.slice(inicio, inicio + ITENS_POR_PAGINA);
    tabelaComponent.update(itensPagina);

    paginacaoEl.innerHTML = "";

    const criarBotao = (label, destino, disabled = false, active = false) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn-pagina ${active ? "ativo" : ""}`;
      btn.textContent = label;
      btn.disabled = disabled;
      btn.addEventListener("click", () => {
        paginaAtual = destino;
        atualizarPaginacao();
      });
      return btn;
    };

    paginacaoEl.appendChild(criarBotao("«", 1, paginaAtual === 1));

    for (let i = 1; i <= totalPaginas; i++) {
      paginacaoEl.appendChild(criarBotao(String(i), i, false, i === paginaAtual));
    }

    paginacaoEl.appendChild(criarBotao("»", totalPaginas, paginaAtual === totalPaginas));
  }

  const pesquisaComponent = criarPesquisarPedido({
    onBuscar: (termo) => {
      const termoLimpo = termo.toLowerCase();
      listaFiltrada = pedidos.filter((item) =>
        item.numero.toLowerCase().includes(termoLimpo)
      );
      paginaAtual = 1;
      atualizarPaginacao();
    }
  });

  tabelaComponent.element.appendChild(paginacaoEl);
  atualizarPaginacao();

  main.append(tituloPagina, pesquisaComponent, tabelaComponent.element);
  app.appendChild(main);
}

document.addEventListener("DOMContentLoaded", renderizarPagina);