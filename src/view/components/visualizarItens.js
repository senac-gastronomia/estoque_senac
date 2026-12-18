import { EstoqueController } from "../../controllers/estoqueController.js";

function obterNomeLocal(item) {
    if (item.local?.nome) return item.local.nome;

    const locais = EstoqueController.obterDados().locais || [];
    const localEncontrado = locais.find(
        (l) => String(l.id_local) === String(item.fk_local ?? item.local)
    );

    return localEncontrado ? localEncontrado.nome : (item.fk_local ?? item.local ?? "-");
}

function formatarNumero(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3
    });
}

function formatarData(dataISO) {
    if (!dataISO) return "-";
    const [ano, mes, dia] = String(dataISO).split("-");
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataISO;
}

export function renderVisualizarItens(insumo = {}) {
    const nome = insumo.nome || "Insumo";
    const categoria = insumo.categoria?.nome || "-";
    const unidade = insumo.unidade_medida || "";
    const saldo = insumo.quantidade_disponivel ?? 0;
    const lotes = Array.isArray(insumo.estoqueItens)
        ? insumo.estoqueItens
        : Array.isArray(insumo.itens)
            ? insumo.itens
            : [];

    const container = document.createElement("div");
    container.className = "modal-overlay ativo";

    const linhasHTML =
        lotes.length === 0
            ? `
                <tr>
                    <td colspan="4" class="tabela-vazia">
                        Nenhum item cadastrado para este insumo.
                    </td>
                </tr>
            `
            : lotes
                .map(
                    (item) => `
                        <tr>
                            <td>${item.marca || "-"}</td>
                            <td>${formatarData(item.data_validade)}</td>
                            <td>${formatarNumero(item.quant_medida)} ${insumo.unidade_medida}</td>
                            <td>${obterNomeLocal(item)}</td>
                        </tr>
                    `
                )
                .join("");

    container.innerHTML = `
        <section class="modal-novo-insumo modal-visualizar-itens" role="dialog" aria-modal="true">
            <header class="modal-header">
                <div class="modal-titulo">
                    <span class="modal-icone">
                        <img src="/public/assets/caixa.png" alt="Itens do insumo" class="modal-icone-img">
                    </span>
                    <div>
                        <h2>Itens cadastrados — ${nome}</h2>
                        <p>Categoria: ${categoria} • Saldo total: ${formatarNumero(saldo)} ${unidade}</p>
                    </div>
                </div>
                <button type="button" class="modal-fechar" data-fechar-itens aria-label="Fechar">×</button>
            </header>

            <div class="tabela-lotes-wrapper">
                <table class="tabela-lotes">
                    <thead>
                        <tr>
                            <th>Marca</th>
                            <th>Validade</th>
                            <th>Quantidade</th>
                            <th>Local de armazenamento</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${linhasHTML}
                    </tbody>
                </table>
            </div>

            <footer class="modal-footer">
                <button type="button" class="btn-cancelar" data-fechar-itens>Fechar</button>
            </footer>
        </section>
    `;

    const fechar = () => container.remove();

    container.querySelectorAll("[data-fechar-itens]").forEach((btn) => {
        btn.addEventListener("click", fechar);
    });

    container.addEventListener("click", (e) => {
        if (e.target === container) fechar();
    });

    return container;
}