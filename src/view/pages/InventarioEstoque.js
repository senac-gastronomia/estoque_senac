import { criarFiltroInventario } from "../components/filtroInventario.js";
import { criarTabela } from "../components/tabelaGenerica.js";
import { abrirDetalhesInventario } from "../components/modalDetalhesInventario.js";


const inventariosIniciais = [
  {
    hora: "11:15",
    data: "20/5/2024",
    dataISO: "2024-05-20",
    local: "Câmara fria",
    conferidos: 50,
    total: 50,
    diferencas: 0,
    situacao: "Concluído",
    responsavel: "Fabio S",
    itens: [
      { produto: "Peito de Frango Resfriado", sistema: 30, contado: 30, unidade: "kg" },
      { produto: "Linguiça Toscana", sistema: 20, contado: 20, unidade: "kg" }
    ]
  },
  {
    hora: "16:33",
    data: "15/5/2024",
    dataISO: "2024-05-15",
    local: "DML",
    conferidos: 32,
    total: 50,
    diferencas: 18,
    situacao: "Não concluído",
    responsavel: "Henrique G",
    itens: [
      { produto: "Detergente Neutro 5L", sistema: 15, contado: 12, unidade: "galão" },
      { produto: "Água Sanitária 5L", sistema: 10, contado: 8, unidade: "galão" },
      { produto: "Saco de Lixo 100L", sistema: 25, contado: 12, unidade: "pct" }
    ]
  },
  {
    hora: "14:30",
    data: "14/5/2024",
    dataISO: "2024-05-14",
    local: "Bebidas",
    conferidos: 62,
    total: 62,
    diferencas: 0,
    situacao: "Concluído",
    responsavel: "henrique G",
    itens: [
      { produto: "Água Mineral sem Gás 500ml", sistema: 40, contado: 40, unidade: "un" },
      { produto: "Suco Integral Uva 1L", sistema: 22, contado: 22, unidade: "un" }
    ]
  },
  {
    hora: "14:52",
    data: "11/5/2024",
    dataISO: "2024-05-11",
    local: "DML",
    conferidos: 198,
    total: 220,
    diferencas: 22,
    situacao: "Concluído",
    responsavel: "Juliana A",
    itens: [
      { produto: "Pano Multiuso", sistema: 120, contado: 110, unidade: "un" },
      { produto: "Esponja Dupla Face", sistema: 100, contado: 88, unidade: "un" }
    ]
  },
  {
    hora: "17:10",
    data: "07/5/2024",
    dataISO: "2024-05-07",
    local: "Despensa seca",
    conferidos: 119,
    total: 119,
    diferencas: 0,
    situacao: "Não concluído",
    responsavel: "Mariana R",
    itens: [
      { produto: "Farinha de Trigo Tipo 1", sistema: 60, contado: 60, unidade: "kg" },
      { produto: "Açúcar Cristal", sistema: 59, contado: 59, unidade: "kg" }
    ]
  }
];

function carregarInventarios() {
  const salvos = JSON.parse(localStorage.getItem("inventarios_realizados") || "[]");
  return [...salvos, ...inventariosIniciais];
}

let inventarios = carregarInventarios();

function criarBadgeSituacao(situacao) {
  const badge = document.createElement("span");
  const isConcluido = situacao === "Concluído";
  badge.className = `badge-status ${isConcluido ? "badge-sucesso" : "badge-erro"}`;
  badge.textContent = situacao;
  return badge;
}

const colunasInventario = [
  {
    key: "dataHora",
    label: "Data do inventário",
    render: (row) => `${row.hora} &nbsp; ${row.data}`
  },
  { key: "local", label: "Local" },
  {
    key: "conferidos",
    label: "Produtos conferidos",
    render: (row) => {
      const pct = row.total ? Math.round((row.conferidos / row.total) * 100) : 0;
      return `${row.conferidos}(${pct}%)`;
    }
  },
  { key: "total", label: "Total de produtos" },
  { key: "diferencas", label: "Diferenças encontradas" },
  {
    key: "situacao",
    label: "Situação",
    render: (row) => criarBadgeSituacao(row.situacao)
  },
  { key: "responsavel", label: "Responsável" },
  {
    key: "acoes",
    label: "Ações",
    render: (row) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-ver-inventario";
      btn.setAttribute("aria-label", `Ver detalhes do inventário de ${row.local}`);
      btn.setAttribute("title", "Ver detalhes do inventário");
      btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      `;
      btn.addEventListener("click", () => abrirDetalhesInventario(row));
      return btn;
    }
  }

];

function renderizarPagina() {
  inventarios = carregarInventarios();

  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = "";

  const main = document.createElement("main");
  main.className = "conteudo-principal";

  const tituloPagina = document.createElement("div");
  tituloPagina.className = "cabecalho-pagina";
  tituloPagina.innerHTML = `
    <h2>Inventário de Estoque</h2>
    <p>Acompanhe e gerencie o inventário dos produtos da cozinha pedagogica</p>
  `;

  const btnExportar = document.createElement("button");
  btnExportar.type = "button";
  btnExportar.className = "btn-exportar";
  btnExportar.textContent = "Exportar Relatório ↓";
  btnExportar.addEventListener("click", () => exportarCSV(inventarios));

  const tabelaComponent = criarTabela({
    title: "Inventários Realizados",
    icon: `<img src="/public/assets/icons8-clipboard-50.png" alt="Inventários" class="mp-icon-img-md">`,
    headerAction: btnExportar,
    columns: colunasInventario,
    rows: inventarios
  });

  const filtroComponent = criarFiltroInventario({
    onFiltrar: (filtros) => {
      const filtrados = inventarios.filter((item) => {
        const matchResp = item.responsavel.toLowerCase().includes(filtros.responsavel.toLowerCase());
        const matchLocal = item.local.toLowerCase().includes(filtros.local.toLowerCase());
        const matchSit = !filtros.situacao || item.situacao === filtros.situacao;
        const matchInicio = !filtros.dataInicio || item.dataISO >= filtros.dataInicio;
        const matchFim = !filtros.dataFim || item.dataISO <= filtros.dataFim;
        return matchResp && matchLocal && matchSit && matchInicio && matchFim;
      });
      tabelaComponent.update(filtrados);
    },
    onIniciarInventario: (dados) => {
      const params = new URLSearchParams();
      if (dados.local) params.set("local", dados.local);
      if (dados.responsavel) params.set("responsavel", dados.responsavel);
      if (dados.dataInicio) params.set("inicio", dados.dataInicio);
      if (dados.dataFim) params.set("fim", dados.dataFim);

      const queryString = params.toString();
      window.location.href = `RealizarInventario.html${queryString ? `?${queryString}` : ""}`;
    }
  });

  main.append(tituloPagina, filtroComponent, tabelaComponent.element);
  app.appendChild(main);
}

function exportarCSV(lista) {
  const cabecalho = ["Hora", "Data", "Local", "Conferidos", "Total", "Diferenças", "Situação", "Responsável"];
  const linhas = lista.map((i) => [i.hora, i.data, i.local, i.conferidos, i.total, i.diferencas, i.situacao, i.responsavel].join(";"));
  const csv = [cabecalho.join(";"), ...linhas].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "relatorio-inventarios.csv";
  link.click();
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", renderizarPagina);