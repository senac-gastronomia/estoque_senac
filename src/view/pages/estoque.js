
import { EstoqueDashboard } from "../../view/components/EstoqueDashboard.js";
import { ModalNovoInsumo } from "../../view/components/ModalNovoInsumo.js";
import { EstoqueController } from "../../controllers/EstoqueController.js";

const app = document.querySelector("#app");

let termoBusca = "";
let filtroStatus = "todos";
let ordemAlfabetica = false;

// ==========================================
// RENDERIZAÇÃO DO DASHBOARD
// ==========================================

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

// ==========================================
// DATA ATUAL
// ==========================================

function obterDataAtual() {

    const hoje = new Date();

    return new Date(
        hoje.getTime() - hoje.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];
}

// ==========================================
// ABRIR MODAL
// ==========================================

function abrirModal() {

    const modal = document.querySelector("#modal-estoque");

    const form = document.querySelector("#form-novo-insumo");

    form.reset();

    document.querySelector("#insumo-id").value = "";

    document.querySelector("#titulo-modal").textContent = "Novo insumo";

    document.querySelector(".btn-cadastrar").innerHTML =
        "<span>✓</span> Cadastrar insumo";

    document.querySelector(".recebimento-secao").style.display = "";

    document.querySelector("#data-recebimento").value = obterDataAtual();

    // Limpa os lotes anteriores
    document.querySelector("#lista-lotes").innerHTML = "";

    // Cria três linhas iniciais
    for (let i = 0; i < 3; i++) {
        adicionarLote();
    }

    modal.classList.add("ativo");

    document.body.classList.add("modal-aberto");

    atualizarTotal();
}

// ==========================================
// FECHAR MODAL
// ==========================================

function fecharModal() {

    const modal = document.querySelector("#modal-estoque");

    modal.classList.remove("ativo");

    document.body.classList.remove("modal-aberto");

    const form = document.querySelector("#form-novo-insumo");

    form.reset();

    document.querySelector("#insumo-id").value = "";

    document.querySelector("#titulo-modal").textContent = "Novo insumo";

    document.querySelector(".btn-cadastrar").innerHTML =
        "<span>✓</span> Cadastrar insumo";

    document.querySelector(".recebimento-secao").style.display = "";

    document.querySelector("#lista-lotes").innerHTML = "";
}

// ==========================================
// ADICIONAR LOTE
// ==========================================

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
                type="text"
                class="lote-codigo"
                value="${dados.codigo || ""}"
                placeholder="Nº do lote"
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
                title="Excluir lote"
            >▤</button>
        </td>
    `;

    tbody.appendChild(linha);

    atualizarNumeracao();

    atualizarTotal();
}

// ==========================================
// ATUALIZAR NUMERAÇÃO DOS LOTES
// ==========================================

function atualizarNumeracao() {

    const linhas = document.querySelectorAll("#lista-lotes tr");

    linhas.forEach((linha, indice) => {

        linha.querySelector(".numero-lote").textContent = indice + 1;

    });

    document.querySelector("#quantidade-lotes").value = linhas.length;
}

// ==========================================
// CALCULAR TOTAL RECEBIDO
// ==========================================

function atualizarTotal() {

    const quantidades = document.querySelectorAll(".lote-quantidade");

    let total = 0;

    quantidades.forEach(input => {

        total += Number(input.value) || 0;

    });

    const unidade = document.querySelector("#unidade-insumo").value;

    document.querySelector("#total-recebido").textContent =
        `${total.toLocaleString("pt-BR", {
            minimumFractionDigits: 3,
            maximumFractionDigits: 3
        })} ${unidade}`;
}

// ==========================================
// REPLICAR PRIMEIRA LINHA
// ==========================================

function replicarPrimeiraLinha() {

    const primeira = document.querySelector(".linha-lote");

    if (!primeira) return;

    const dados = {

        marca: primeira.querySelector(".lote-marca").value,

        codigo: primeira.querySelector(".lote-codigo").value,

        validade: primeira.querySelector(".lote-validade").value,

        quantidade: Number(
            primeira.querySelector(".lote-quantidade").value
        ),

        local: primeira.querySelector(".lote-local").value

    };

    adicionarLote(dados);
}

// ==========================================
// COLETAR DADOS DO FORMULÁRIO
// ==========================================

function coletarDadosFormulario() {

    const lotes = [...document.querySelectorAll(".linha-lote")].map(
        linha => ({

            marca: linha.querySelector(".lote-marca").value.trim(),

            codigo: linha.querySelector(".lote-codigo").value.trim(),

            validade: linha.querySelector(".lote-validade").value,

            quantidade: Number(
                linha.querySelector(".lote-quantidade").value
            ),

            local: linha.querySelector(".lote-local").value

        })
    );

    if (lotes.some(lote =>
        !lote.marca ||
        !lote.codigo ||
        !lote.validade ||
        !lote.local ||
        !Number.isFinite(lote.quantidade) ||
        lote.quantidade <= 0
    )) {

        throw new Error(
            "Preencha corretamente todas as informações dos lotes."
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

// ==========================================
// EDITAR INSUMO
// ==========================================

function editarInsumo(id) {

    const item = EstoqueController.buscar(id);

    if (!item) return;

    const modal = document.querySelector("#modal-estoque");

    // Limpa o formulário
    document.querySelector("#form-novo-insumo").reset();

    document.querySelector("#lista-lotes").innerHTML = "";

    // Altera o título
    document.querySelector("#titulo-modal").textContent = "Editar insumo";

    // Guarda o ID
    document.querySelector("#insumo-id").value = item.id;

    // Preenche os dados
    document.querySelector("#nome-insumo").value = item.nome;

    document.querySelector("#categoria-insumo").value = item.categoria;

    document.querySelector("#unidade-insumo").value = item.unidade;

    document.querySelector("#estoque-minimo").value = item.minimo;

    document.querySelector("#descricao-insumo").value = "";

    document.querySelector("#motivo-insumo").value = "Atualização cadastral";

    document.querySelector("#observacao-insumo").value = "";

    // Preenche a data
    document.querySelector("#data-recebimento").value = obterDataAtual();

    // Oculta recebimento inicial durante a edição
    document.querySelector(".recebimento-secao").style.display = "none";

    // Altera o botão
    document.querySelector(".btn-cadastrar").innerHTML =
        "<span>✓</span> Salvar alterações";

    modal.classList.add("ativo");

    document.body.classList.add("modal-aberto");
}

// ==========================================
// REGISTRAR ENTRADA OU SAÍDA
// ==========================================

function registrarMovimentacao(id, tipo) {

    const item = EstoqueController.buscar(id);

    if (!item) return;

    const quantidadeTexto = prompt(
        `${tipo} de ${item.nome}\n` +
        `Saldo atual: ${item.saldo} ${item.unidade}\n\n` +
        "Informe a quantidade:"
    );

    if (quantidadeTexto === null) return;

    const quantidade = Number(
        quantidadeTexto.replace(",", ".")
    );

    if (!Number.isFinite(quantidade) || quantidade <= 0) {

        alert("Informe uma quantidade válida.");

        return;
    }

    const motivo = prompt("Informe o motivo da movimentação:");

    if (motivo === null || !motivo.trim()) return;

    try {

        EstoqueController.movimentar(
            id,
            tipo,
            quantidade,
            motivo.trim()
        );

        renderizarDashboard();

    } catch (erro) {

        alert(erro.message);

    }
}

// ==========================================
// SALVAR INSUMO (CADASTRO E EDIÇÃO)
// ==========================================

function salvarInsumo(event) {

    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    try {

        const id = document.querySelector("#insumo-id").value;

        // ==================================
        // EDIÇÃO
        // ==================================

        if (id) {

            const dados = {

                nome: document.querySelector("#nome-insumo").value.trim(),

                categoria: document.querySelector("#categoria-insumo").value,

                unidade: document.querySelector("#unidade-insumo").value,

                minimo: Number(
                    document.querySelector("#estoque-minimo").value
                )

            };

            EstoqueController.editar(id, dados);

            fecharModal();

            renderizarDashboard();

            alert("Insumo atualizado com sucesso!");

        }

        // ==================================
        // NOVO CADASTRO
        // ==================================

        else {

            const dados = coletarDadosFormulario();

            EstoqueController.cadastrar(dados);

            fecharModal();

            renderizarDashboard();

            alert("Insumo cadastrado com sucesso!");

        }

    } catch (erro) {

        alert(erro.message);

    }
}

// ==========================================
// TRATAR CLIQUES
// ==========================================

function tratarClique(event) {

    const botao = event.target.closest("[data-action]");

    if (!botao) return;

    const acao = botao.dataset.action;

    const id = botao.dataset.id;

    switch (acao) {

        case "novo-insumo":

            abrirModal();

            break;

        case "fechar-modal":

            fecharModal();

            break;

        case "adicionar-lote":

            adicionarLote();

            break;

        case "excluir-lote": {

            const linhas = document.querySelectorAll(".linha-lote");

            if (linhas.length <= 1) {

                alert("É necessário manter pelo menos um lote.");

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
                alert("Limite máximo de 30 lotes.");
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

        case "editar":

            editarInsumo(id);

            break;

        case "entrada":

            registrarMovimentacao(id, "Entrada");

            break;

        case "saida":

            registrarMovimentacao(id, "Saída");

            break;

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

// ==========================================
// TRATAR PESQUISA E FILTROS
// ==========================================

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

    // Atualiza total dos lotes
    if (
        event.target.matches(".lote-quantidade") ||
        event.target.matches("#unidade-insumo")
    ) {

        atualizarTotal();

    }
}

// ==========================================
// EVENTOS
// ==========================================

app.addEventListener("click", tratarClique);

app.addEventListener("input", tratarMudancas);

app.addEventListener("change", tratarMudancas);

app.addEventListener("submit", event => {

    if (event.target.id === "form-novo-insumo") {

        salvarInsumo(event);

    }

});

// Fechar modal clicando fora
app.addEventListener("click", event => {

    const overlay = document.querySelector("#modal-estoque");

    if (event.target === overlay) {

        fecharModal();

    }

});

// Fechar modal com ESC
document.addEventListener("keydown", event => {

    const modal = document.querySelector("#modal-estoque");

    if (
        event.key === "Escape" &&
        modal?.classList.contains("ativo")
    ) {

        fecharModal();

    }

});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

renderizarDashboard();
