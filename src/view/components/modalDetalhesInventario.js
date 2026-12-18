function garantirEstilosModalInventario() {
  if (document.querySelector('link[href*="inventarioEstoque.css"]')) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "/src/view/css/inventarioEstoque.css";
  document.head.appendChild(link);
}

export function abrirDetalhesInventario(item) {
  garantirEstilosModalInventario();

  const existente = document.getElementById("modal-detalhes-inventario");
  if (existente) existente.remove();

  const pct = item.total ? Math.round((item.conferidos / item.total) * 100) : 0;
  const listaItens = Array.isArray(item.itens) && item.itens.length > 0 ? item.itens : null;

  const backdrop = document.createElement("div");
  backdrop.id = "modal-detalhes-inventario";
  backdrop.className = "inv-modal-backdrop";

  const box = document.createElement("div");
  box.className = "inv-modal-box";

  const header = document.createElement("div");
  header.className = "inv-modal-header";

  const titulo = document.createElement("h3");
  titulo.textContent = `Detalhes do Inventário — ${item.local}`;

  const btnFecharTopo = document.createElement("button");
  btnFecharTopo.type = "button";
  btnFecharTopo.className = "inv-modal-fechar";
  btnFecharTopo.setAttribute("aria-label", "Fechar modal");
  btnFecharTopo.innerHTML = "&times;";

  header.append(titulo, btnFecharTopo);

  const body = document.createElement("div");
  body.className = "inv-modal-body";

  const resumo = document.createElement("div");
  resumo.className = "inv-resumo-grid";

  const cardsResumo = [
    ["Data / Hora", `${item.data} às ${item.hora}`],
    ["Responsável", item.responsavel],
    ["Local", item.local],
    ["Situação", item.situacao],
    ["Conferidos", `${item.conferidos} / ${item.total} (${pct}%)`],
    ["Diferenças", `${item.diferencas}`]
  ];

  cardsResumo.forEach(([rotulo, valor]) => {
    const card = document.createElement("div");
    card.className = "inv-resumo-card";

    const spanLabel = document.createElement("span");
    spanLabel.className = "inv-resumo-label";
    spanLabel.textContent = rotulo;

    const spanVal = document.createElement("span");
    spanVal.className = "inv-resumo-valor";
    spanVal.textContent = valor;

    card.append(spanLabel, spanVal);
    resumo.appendChild(card);
  });

  body.appendChild(resumo);

  if (listaItens) {
    const tabela = document.createElement("table");
    tabela.className = "inv-detalhes-tabela";
    tabela.innerHTML = `
      <thead>
        <tr>
          <th>Produto</th>
          <th>Sistema</th>
          <th>Contado</th>
          <th>Diferença</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = tabela.querySelector("tbody");
    listaItens.forEach((prod) => {
      const dif = Number(prod.contado) - Number(prod.sistema);
      const un = prod.unidade ? ` ${prod.unidade}` : "";
      const tr = document.createElement("tr");

      const tdProd = document.createElement("td");
      tdProd.textContent = prod.produto;

      const tdSis = document.createElement("td");
      tdSis.textContent = `${prod.sistema}${un}`;

      const tdCont = document.createElement("td");
      tdCont.textContent = `${prod.contado}${un}`;

      const tdDif = document.createElement("td");
      tdDif.className = dif === 0 ? "inv-diff-ok" : "inv-diff-alerta";
      tdDif.textContent = `${dif > 0 ? `+${dif}` : dif}${un}`;

      tr.append(tdProd, tdSis, tdCont, tdDif);
      tbody.appendChild(tr);
    });

    body.appendChild(tabela);
  } else {
    const msg = document.createElement("p");
    msg.style.margin = "0";
    msg.style.color = "#475467";
    msg.textContent =
      `Inventário registrado em ${item.data} (${item.hora}) no local "${item.local}", ` +
      `responsável ${item.responsavel}, com ${item.conferidos} de ${item.total} produtos conferidos ` +
      `(${item.diferencas} diferença(s) encontrada(s)).`;
    body.appendChild(msg);
  }

  const footer = document.createElement("div");
  footer.className = "inv-modal-footer";

  const btnFechar = document.createElement("button");
  btnFechar.type = "button";
  btnFechar.className = "btn-exportar";
  btnFechar.textContent = "Fechar";

  const fecharModal = () => backdrop.remove();
  btnFecharTopo.addEventListener("click", fecharModal);
  btnFechar.addEventListener("click", fecharModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) fecharModal();
  });

  footer.appendChild(btnFechar);
  box.append(header, body, footer);
  backdrop.appendChild(box);
  document.body.appendChild(backdrop);
}