import { criarFiltroInventario } from "../components/filtroInventario.js";
import { criarTabela } from "../components/tabelaGenerica.js";

let inventarios = [
  { hora: "11:15", data: "20/5/2024", dataISO: "2024-05-20", local: "Câmara fria", conferidos: 50, total: 50, diferencas: 0, situacao: "Concluído", responsavel: "Fabio S" },
  { hora: "16:33", data: "15/5/2024", dataISO: "2024-05-15", local: "DML", conferidos: 32, total: 50, diferencas: 18, situacao: "Não concluído", responsavel: "Henrique G" },
  { hora: "14:30", data: "14/5/2024", dataISO: "2024-05-14", local: "Bebidas", conferidos: 62, total: 62, diferencas: 0, situacao: "Concluído", responsavel: "henrique G" },
  { hora: "14:52", data: "11/5/2024", dataISO: "2024-05-11", local: "DML", conferidos: 198, total: 220, diferencas: 22, situacao: "Concluído", responsavel: "Juliana A" },
  { hora: "17:10", data: "07/5/2024", dataISO: "2024-05-07", local: "Despensa seca", conferidos: 119, total: 119, diferencas: 0, situacao: "Não concluído", responsavel: "Mariana R" }
];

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
    label: "produtos conferidos",
    render: (row) => {
      const pct = row.total ? Math.round((row.conferidos / row.total) * 100) : 0;
      return `${row.conferidos}(${pct}%)`;
    }
  },
  { key: "total", label: "Total de produtos" },
  { key: "diferencas", label: "Diferenças encontradas" },
  {
    key: "situacao",
    label: "situação",
    render: (row) => criarBadgeSituacao(row.situacao)
  },
  { key: "responsavel", label: "responsavel" }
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
      if (!dados.responsavel || !dados.local) {
        alert("Preencha pelo menos Responsável e Local para iniciar um inventário.");
        return;
      }

      const agora = new Date();
      const hora = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      const data = `${agora.getDate()}/${agora.getMonth() + 1}/${agora.getFullYear()}`;
      const dataISO = agora.toISOString().split("T")[0];

      inventarios.unshift({
        hora,
        data,
        dataISO,
        local: dados.local,
        conferidos: 0,
        total: 50,
        diferencas: 0,
        situacao: dados.situacao || "Não concluído",
        responsavel: dados.responsavel
      });

      tabelaComponent.update(inventarios);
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