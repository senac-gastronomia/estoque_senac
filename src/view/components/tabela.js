(() => {
  const ENDPOINT_RESUMO_DOCENTE = "/docente/resumo";
  const ROTA_MEUS_PEDIDOS = "/meus-pedidos";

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
          throw new Error(json.mensagem || json.erro || "Erro ao carregar solicitações.");
        }
        return json;
      });
    }

    return window.__docenteResumoPromise;
  }

  function formatarDataCurta(valor) {
    if (!valor) return "—";

    const matchDataPura = String(valor).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (matchDataPura) {
      return `${matchDataPura[3]}/${matchDataPura[2]}`;
    }

    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return "—";

    return data.toLocaleDateString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit"
    });
  }

  function obterClasseStatus(status) {
    if (status === "Aprovada" || status === "Concluída") return "green-text";
    if (status === "Recusada") return "red-text";
    return "yellow-text";
  }

  function criarLinhaMensagem(texto, erro = false) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 3;
    td.className = erro ? "docente-tabela-vazia erro" : "docente-tabela-vazia";
    td.textContent = texto;
    tr.appendChild(td);
    return tr;
  }

  function criarSecaoTabela() {
    const section = document.createElement("section");
    section.className = "table-section";

    const headerDiv = document.createElement("div");
    headerDiv.className = "table-header";
    headerDiv.innerHTML = `
            <img src="/public/assets/lista.png" alt="Ícone Tabela" width="20" />
            <h3>Solicitações</h3>
        `;
    section.appendChild(headerDiv);

    const tabela = document.createElement("table");
    tabela.innerHTML = `
            <thead>
                <tr>
                    <th>Data prevista</th>
                    <th>Detalhes</th>
                    <th>Situação</th>
                </tr>
            </thead>
            <tbody id="docente-solicitacoes-tbody"></tbody>
        `;
    section.appendChild(tabela);

    const tbody = tabela.querySelector("tbody");
    tbody.appendChild(criarLinhaMensagem("Carregando solicitações..."));

    const footerDiv = document.createElement("div");
    footerDiv.className = "table-footer";

    const btnVerTodas = document.createElement("button");
    btnVerTodas.type = "button";
    btnVerTodas.textContent = "Ver todas as Solicitações";
    btnVerTodas.addEventListener("click", () => {
      window.location.href = ROTA_MEUS_PEDIDOS;
    });

    footerDiv.appendChild(btnVerTodas);
    section.appendChild(footerDiv);

    return section;
  }

  function preencherTabela(lista) {
    const tbody = document.getElementById("docente-solicitacoes-tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (!Array.isArray(lista) || lista.length === 0) {
      tbody.appendChild(criarLinhaMensagem("Nenhuma solicitação registrada até o momento."));
      return;
    }

    lista.forEach((item) => {
      const tr = document.createElement("tr");

      const tdData = document.createElement("td");
      tdData.textContent = formatarDataCurta(item.data_prevista_uso || item.data_solicitacao);

      const tdDetalhes = document.createElement("td");
      const observacao = String(item.obs || "").trim();
      const prioridade = item.prioridade ? `Prioridade ${item.prioridade}` : "Sem prioridade";
      tdDetalhes.textContent = observacao
        ? `#${item.id_requisicao} — ${observacao}`
        : `Requisição #${item.id_requisicao} (${prioridade})`;

      const tdStatus = document.createElement("td");
      const spanStatus = document.createElement("span");
      const textoStatus = item.status || "Pendente";
      spanStatus.className = `status ${obterClasseStatus(textoStatus)}`;
      spanStatus.textContent = textoStatus;
      tdStatus.appendChild(spanStatus);

      tr.appendChild(tdData);
      tr.appendChild(tdDetalhes);
      tr.appendChild(tdStatus);
      tbody.appendChild(tr);
    });
  }

  async function carregarSolicitacoes() {
    try {
      const json = await buscarResumoDocente();
      preencherTabela(json.solicitacoesRecentes);
    } catch (erro) {
      console.warn("Erro ao carregar solicitações do docente:", erro);
      const tbody = document.getElementById("docente-solicitacoes-tbody");
      if (tbody) {
        tbody.innerHTML = "";
        tbody.appendChild(criarLinhaMensagem("Não foi possível carregar as solicitações.", true));
      }
    }
  }

  function iniciarTabelaDocente() {
    const container = document.getElementById("tabela-container");

    if (container) {
      container.innerHTML = "";
      container.appendChild(criarSecaoTabela());
    } else {
      const secaoGrafico = document.querySelector(".bottom-grid");
      const containerPai = document.querySelector(".container") || document.body;

      if (secaoGrafico) {
        containerPai.insertBefore(criarSecaoTabela(), secaoGrafico);
      } else {
        containerPai.appendChild(criarSecaoTabela());
      }
    }

    carregarSolicitacoes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarTabelaDocente);
  } else {
    iniciarTabelaDocente();
  }
})();