import { EstoqueDashboard } from "../components/estoqueDashboard.js";
import { ModalNovoInsumo } from "../components/modalNovoInsumo.js";
import { EstoqueController } from "../../controllers/estoqueController.js";
import { editar } from "../../view/components/editar.js";
import { renderRegistrarEntrada } from "../../view/components/renderRegistrarEntrada.js";
import { renderRegistrarSaida } from "../../view/components/renderRegistrarSaida.js";

const app = document.querySelector("#app");

let termoBusca = "";
let filtroStatus = "todos";
let ordemAlfabetica = false;

function renderizarDashboard() {

    const dados = EstoqueController.obterDados();

    const insumosFiltrados = EstoqueController.filtrarInsumos(
        termoBusca,
        filtroStatus
    );

    if (ordemAlfabetica) {
        insumosFiltrados.sort((a, b) =>
            a.nome.localeCompare(b.nome)
        );
    }

    app.innerHTML = `
        ${EstoqueDashboard({
        ...dados,
        insumos: insumosFiltrados
    })}

        ${ModalNovoInsumo()}
    `;
}

function obterDataAtual() {

    const hoje = new Date();

    return new Date(
        hoje.getTime() - hoje.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];
}

function abrirModal() {

    const modal = document.querySelector("#modal-estoque");

    const form = document.querySelector("#form-novo-insumo");

    form.reset();

    document.querySelector("#titulo-modal").textContent = "Novo insumo";

    document.querySelector(".btn-cadastrar").innerHTML =
        "<span>✓</span> Cadastrar insumo";

    document.querySelector(".recebimento-secao").style.display = "";

    document.querySelector("#data-recebimento").value = obterDataAtual();

    document.querySelector("#lista-lotes").innerHTML = "";

    for (let i = 0; i < 3; i++) {
        adicionarLote();
    }

    modal.classList.add("ativo");

    document.body.classList.add("modal-aberto");

    atualizarTotal();
}

function fecharModal() {

    const modal = document.querySelector("#modal-estoque");

    modal.classList.remove("ativo");

    document.body.classList.remove("modal-aberto");

    const form = document.querySelector("#form-novo-insumo");

    form.reset();

    document.querySelector("#titulo-modal").textContent = "Novo insumo";

    document.querySelector(".btn-cadastrar").innerHTML =
        "<span>✓</span> Cadastrar insumo";

    document.querySelector(".recebimento-secao").style.display = "";

    document.querySelector("#lista-lotes").innerHTML = "";
}

function buscarInsumoPorId(id) {
    const dados = EstoqueController.obterDados();
    return dados.insumos.find(
        item => String(item.id_insumo ?? item.id ?? item.nome) === String(id)
    ) || {};
}

function adicionarLote(dados = {}) {

    const tbody = document.querySelector("#lista-lotes");

    const numero = tbody.querySelectorAll("tr").length + 1;

    const linha = document.createElement("tr");

    linha.className = "linha-lote";

    linha.innerHTML = `

        <td class="numero-lote">${numero}</td>

        <td>
            <input
                type="text"
                class="lote-marca"
                value="${dados.marca || ""}"
                placeholder="Marca"
                required
            >
        </td>

        <td>
            <input
                type="date"
                class="lote-validade"
                value="${dados.validade || ""}"
                required
            >
        </td>

        <td>
            <input
                type="number"
                class="lote-quantidade"
                value="${dados.quantidade ?? 1}"
                min="0.01"
                step="0.01"
                required
            >
        </td>

        <td>
            <select class="lote-local" required>

                <option value="">Selecione</option>

                <option value="Despensa 01"
                    ${dados.local === "Despensa 01" ? "selected" : ""}>
                    Despensa 01
                </option>

                <option value="Despensa 02"
                    ${dados.local === "Despensa 02" ? "selected" : ""}>
                    Despensa 02
                </option>

                <option value="Refrigerador 01"
                    ${dados.local === "Refrigerador 01" ? "selected" : ""}>
                    Refrigerador 01
                </option>

                <option value="Freezer 01"
                    ${dados.local === "Freezer 01" ? "selected" : ""}>
                    Freezer 01
                </option>

            </select>
        </td>

        <td>
            <button
                type="button"
                class="btn-excluir-lote"
                data-action="excluir-lote"
                title="Excluir linha">
                <img
                    src="/public/assets/lixeira.vermelha.png"
                    alt="Excluir linha"
                    class="icone-excluir-lote">
            </button>
        </td>
            `;

    tbody.appendChild(linha);

    atualizarNumeracao();

    atualizarTotal();
}

function atualizarNumeracao() {

    const linhas = document.querySelectorAll("#lista-lotes tr");

    linhas.forEach((linha, indice) => {

        linha.querySelector(".numero-lote").textContent = indice + 1;

    });

    document.querySelector("#quantidade-lotes").value = linhas.length;
}

function atualizarTotal() {
    const quantidades = document.querySelectorAll(".lote-quantidade");
    let total = 0;

    quantidades.forEach(input => {
        total += Number(input.value) || 0;
    });

    const unidade = document.querySelector("#unidade-insumo").value;

    document.querySelector("#total-recebido").textContent =
        `${total.toLocaleString("pt-BR", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 3
        })} ${unidade}`;
}

function replicarPrimeiraLinha() {

    const primeira = document.querySelector(".linha-lote");

    if (!primeira) return;

    const dados = {

        marca: primeira.querySelector(".lote-marca").value,

        validade: primeira.querySelector(".lote-validade").value,

        quantidade: Number(
            primeira.querySelector(".lote-quantidade").value
        ),

        local: primeira.querySelector(".lote-local").value

    };

    adicionarLote(dados);
}

function coletarDadosFormulario() {

    const lotes = [...document.querySelectorAll(".linha-lote")].map(
        linha => ({

            marca: linha.querySelector(".lote-marca").value.trim(),

            validade: linha.querySelector(".lote-validade").value,

            quantidade: Number(
                linha.querySelector(".lote-quantidade").value
            ),

            local: linha.querySelector(".lote-local").value

        })
    );

    if (lotes.some(lote =>
        !lote.marca ||
        !lote.validade ||
        !lote.local ||
        !Number.isFinite(lote.quantidade) ||
        lote.quantidade <= 0
    )) {

        throw new Error(
            "Preencha corretamente todas as informações dos itens."
        );

    }

    return {

        nome: document.querySelector("#nome-insumo").value.trim(),

        descricao: document.querySelector("#descricao-insumo").value.trim(),

        categoria: document.querySelector("#categoria-insumo").value,

        unidade: document.querySelector("#unidade-insumo").value,

        minimo: Number(document.querySelector("#estoque-minimo").value),

        dataRecebimento: document.querySelector("#data-recebimento").value,

        motivo: document.querySelector("#motivo-insumo").value.trim(),

        observacao: document.querySelector("#observacao-insumo").value.trim(),

        lotes

    };
}

function salvarInsumo(event) {

    event.preventDefault();

    const form = event.target;

    if (!form.reportValidity()) return;

    try {

        const dados = coletarDadosFormulario();

        EstoqueController.cadastrar(dados);

        fecharModal();

        renderizarDashboard();

        alert("Insumo cadastrado com sucesso!");

    } catch (erro) {

        alert(erro.message);

    }
}

function tratarClique(event) {

    const botao = event.target.closest("[data-action]");

    if (!botao) return;

    const acao = botao.dataset.action;

    switch (acao) {

        case "novo-insumo":

            abrirModal();

            break;

        case "fechar-modal":

            fecharModal();

            break;

        case "editar-insumo": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            document.body.appendChild(
                editar(insumo, (dadosAtualizados) => {
                    EstoqueController.editar(insumo.id, dadosAtualizados);
                    renderizarDashboard();
                })
            );
            break;
        }

        case "registrar-entrada": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            document.body.appendChild(
                renderRegistrarEntrada(insumo, (payload) => {
                    try {
                        EstoqueController.registrarEntrada(insumo.id, payload);
                        renderizarDashboard();
                    } catch (erro) {
                        alert(erro.message);
                    }
                })
            );
            break;
        }

        case "registrar-saida": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            document.body.appendChild(
                renderRegistrarSaida(insumo, (payload) => {
                    try {
                        EstoqueController.registrarSaida(insumo.id, payload);
                        renderizarDashboard();
                    } catch (erro) {
                        alert(erro.message);
                    }
                })
            );
            break;
        }

        case "adicionar-lote":

            adicionarLote();

            break;

        case "excluir-lote": {

            const linhas = document.querySelectorAll(".linha-lote");

            if (linhas.length <= 1) {

                alert("É necessário manter pelo menos um item.");

                return;
            }

            botao.closest("tr").remove();

            atualizarNumeracao();

            atualizarTotal();

            break;
        }

        case "replicar-linha":

            replicarPrimeiraLinha();

            break;

        case "aumentar-lotes":

            if (document.querySelectorAll(".linha-lote").length >= 30) {
                alert("Limite máximo de 30 itens.");
                return;
            }

            adicionarLote();

            break;

        case "diminuir-lotes": {

            const linhas = document.querySelectorAll(".linha-lote");

            if (linhas.length <= 1) return;

            linhas[linhas.length - 1].remove();

            atualizarNumeracao();

            atualizarTotal();

            break;
        }

        case "ordenar":

            ordemAlfabetica = !ordemAlfabetica;

            renderizarDashboard();

            break;

        case "ver-movimentacoes":

            alert(
                "A visualização completa das movimentações será integrada posteriormente."
            );

            break;
    }
}

function tratarMudancas(event) {

    if (
        event.target.matches("#buscar-insumo") ||
        event.target.matches("#filtro-status")
    ) {

        termoBusca = document.querySelector("#buscar-insumo").value;

        filtroStatus = document.querySelector("#filtro-status").value;

        const posicao = document.querySelector(
            "#buscar-insumo"
        ).selectionStart;

        renderizarDashboard();

        const novoCampo = document.querySelector("#buscar-insumo");

        novoCampo.value = termoBusca;

        novoCampo.focus();

        novoCampo.setSelectionRange(posicao, posicao);

        document.querySelector("#filtro-status").value = filtroStatus;
    }

    if (
        event.target.matches(".lote-quantidade") ||
        event.target.matches("#unidade-insumo")
    ) {

        atualizarTotal();

    }
}

app.addEventListener("click", tratarClique);

app.addEventListener("input", tratarMudancas);

app.addEventListener("change", tratarMudancas);

app.addEventListener("submit", event => {

    if (event.target.id === "form-novo-insumo") {

        salvarInsumo(event);

    }

});

app.addEventListener("click", event => {

    const overlay = document.querySelector("#modal-estoque");

    if (event.target === overlay) {

        fecharModal();

    }

});

document.addEventListener("keydown", event => {

    const modal = document.querySelector("#modal-estoque");

    if (
        event.key === "Escape" &&
        modal?.classList.contains("ativo")
    ) {

        fecharModal();

    }

});

renderizarDashboard();