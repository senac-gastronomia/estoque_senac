export function criarTabela({
  title = "",
  icon = "",
  headerAction = null,
  columns = [],
  rows = [],
  emptyMessage = "Nenhum registro encontrado."
}) {
  const wrapper = document.createElement("section");
  wrapper.className = "card-tabela";

  if (title || headerAction) {
    const header = document.createElement("div");
    header.className = "card-tabela-header";

    const left = document.createElement("div");
    left.className = "card-tabela-titulo";

    if (icon) {
      const iconEl = document.createElement("span");
      iconEl.className = "card-tabela-icone";
      if (typeof icon === "string" && icon.trim().startsWith("<img")) {
        iconEl.innerHTML = icon;
      } else {
        iconEl.textContent = icon;
      }
      left.appendChild(iconEl);
    }

    if (title) {
      const h3 = document.createElement("h3");
      h3.textContent = title;
      left.appendChild(h3);
    }

    header.appendChild(left);

    if (headerAction instanceof Node) {
      header.appendChild(headerAction);
    }

    wrapper.appendChild(header);
  }

  const tableResponsive = document.createElement("div");
  tableResponsive.className = "tabela-container";

  const table = document.createElement("table");
  table.className = "tabela-base";

  const thead = document.createElement("thead");
  const trHead = document.createElement("tr");

  columns.forEach((col) => {
    const th = document.createElement("th");
    th.textContent = col.label;
    if (col.align) th.style.textAlign = col.align;
    trHead.appendChild(th);
  });

  thead.appendChild(trHead);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  let currentRows = rows;

  function renderRows(novasLinhas = currentRows) {
    currentRows = novasLinhas;
    tbody.innerHTML = "";

    if (!novasLinhas.length) {
      const trEmpty = document.createElement("tr");
      const tdEmpty = document.createElement("td");
      tdEmpty.colSpan = columns.length;
      tdEmpty.className = "tabela-vazia";
      tdEmpty.textContent = emptyMessage;
      trEmpty.appendChild(tdEmpty);
      tbody.appendChild(trEmpty);
      return;
    }

    novasLinhas.forEach((row) => {
      const tr = document.createElement("tr");

      columns.forEach((col) => {
        const td = document.createElement("td");
        if (col.align) td.style.textAlign = col.align;

        const conteudo = col.render ? col.render(row) : row[col.key] ?? "";
        if (conteudo instanceof Node) {
          td.appendChild(conteudo);
        } else {
          td.innerHTML = String(conteudo);
        }

        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });
  }

  renderRows(rows);
  table.appendChild(tbody);
  tableResponsive.appendChild(table);
  wrapper.appendChild(tableResponsive);

  return {
    element: wrapper,
    update: renderRows,
    atualizarDados: renderRows
  };
}