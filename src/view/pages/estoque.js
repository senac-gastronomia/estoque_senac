import { EstoqueDashboard } from "../components/estoqueDashboard.js";
import { ModalNovoInsumo } from "../components/modalNovoInsumo.js";
import { EstoqueController } from "../../controllers/estoqueController.js";
import { editar } from "../../view/components/editar.js";
import { renderRegistrarEntrada } from "../../view/components/renderRegistrarEntrada.js";
import { renderRegistrarSaida } from "../../view/components/renderRegistrarSaida.js";
import { renderVisualizarItens } from "../../view/components/visualizarItens.js";

const app = document.querySelector("#app");

let termoBusca = "";
let filtroStatus = "todos";
let ordemAlfabetica = false;

// Listas gerenciáveis durante a execução
let categoriasGerenciadas = [
    "Farináceos",
    "Confeitaria",
    "Laticínios",
    "Óleos e gorduras",
    "Hortifruti",
    "Carnes",
    "Temperos",
    "Outros"
];

let locaisGerenciados = [
    "Despensa 01",
    "Despensa 02",
    "Refrigerador 01",
    "Freezer 01"
];

let itemEmEdicao = null;
let tipoGerenciadorAtual = null;
let categoriaSelecionadaGerenciador = "";
let elementoQueAbriuGerenciador = null;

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

    atualizarSelectsGerenciados();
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

    atualizarSelectsGerenciados();

    if (dados.local) {
        linha.querySelector(".lote-local").value = dados.local;
    }

    atualizarNumeracao();

    atualizarTotal();
}

function atualizarNumeracao() {
    const linhas = document.querySelectorAll("#lista-lotes tr");

    linhas.forEach((linha, indice) => {
        linha.querySelector(".numero-lote").textContent = indice + 1;
    });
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
    const locais = EstoqueController.obterDados().locais || [];

    const itens = [...document.querySelectorAll(".linha-lote")].map((linha) => {
        const localValor = linha.querySelector(".lote-local").value;
        const localEncontrado = locais.find(
            (l) => String(l.id_local) === String(localValor) || l.nome === localValor
        );

        return {
            marca: linha.querySelector(".lote-marca").value.trim(),
            data_validade: linha.querySelector(".lote-validade").value,
            quant_medida: Number(linha.querySelector(".lote-quantidade").value),
            fk_local: localEncontrado ? Number(localEncontrado.id_local) : Number(localValor)
        };
    });

    if (
        itens.some(
            (item) =>
                !item.marca ||
                !item.data_validade ||
                !item.fk_local ||
                !Number.isFinite(item.quant_medida) ||
                item.quant_medida <= 0
        )
    ) {
        throw new Error("Preencha corretamente todas as informações dos itens.");
    }

    const categoriaNome = document.querySelector("#categoria-insumo").value;

    return {
        nome: document.querySelector("#nome-insumo").value.trim(),
        descricao: document.querySelector("#descricao-insumo").value.trim(),
        categoria: { nome: categoriaNome },
        unidade_medida: document.querySelector("#unidade-insumo").value,
        estoque_minimo: Number(document.querySelector("#estoque-minimo").value),
        movimentacao: {
            data_recebimento: document.querySelector("#data-recebimento").value,
            motivo: document.querySelector("#motivo-insumo").value.trim(),
            observacao: document.querySelector("#observacao-insumo").value.trim()
        },
        itens
    };
}

async function salvarInsumo(event) {

    event.preventDefault();

    const form = event.target;

    if (!form.reportValidity()) return;

    try {

        const dados = coletarDadosFormulario();

        await EstoqueController.cadastrar(dados);

        fecharModal();

        renderizarDashboard();

        mostrarToast("Insumo cadastrado com sucesso!");

    } catch (erro) {

        mostrarToast(erro.message, "erro");

    }
}


function atualizarSelectsGerenciados(opcaoRenomeada = null) {
    const categoriaSelect = document.querySelector("#categoria-insumo");

    if (categoriaSelect) {
        const valorAtual = opcaoRenomeada?.tipo === "categoria" &&
            categoriaSelect.value === opcaoRenomeada.anterior
            ? opcaoRenomeada.novo
            : categoriaSelect.value;

        categoriaSelect.replaceChildren(
            new Option("Selecione", ""),
            ...categoriasGerenciadas.map(categoria => new Option(categoria, categoria))
        );

        if (categoriasGerenciadas.includes(valorAtual)) categoriaSelect.value = valorAtual;
    }

    const locaisBanco = EstoqueController.obterDados().locais || [];

    document.querySelectorAll(".lote-local").forEach(select => {
        const valorAtual = select.value;

        select.replaceChildren(
            new Option("Selecione", ""),
            ...locaisBanco.map(local => new Option(local.nome, local.id_local))
        );

        if (locaisBanco.some(local => String(local.id_local) === String(valorAtual))) {
            select.value = valorAtual;
        }
    });
}

function abrirGerenciador(tipo) {
    tipoGerenciadorAtual = tipo;
    itemEmEdicao = null;
    elementoQueAbriuGerenciador = document.activeElement;
    categoriaSelecionadaGerenciador = tipo === "categoria"
        ? document.querySelector("#categoria-insumo").value
        : "";

    const overlay = document.querySelector(
        tipo === "categoria"
            ? "#gerenciador-categorias"
            : "#gerenciador-locais"
    );

    overlay.querySelector("input").value = "";
    overlay.querySelector(".gerenciador-estoque-adicionar").textContent = "＋ Adicionar";

    overlay.classList.add("ativo");
    overlay.setAttribute("aria-hidden", "false");

    renderizarListaGerenciador();
    overlay.querySelector("input").focus();
}

function fecharGerenciador() {
    document.querySelectorAll(".gerenciador-estoque-overlay").forEach(overlay => {
        overlay.classList.remove("ativo");
        overlay.setAttribute("aria-hidden", "true");
    });

    itemEmEdicao = null;
    tipoGerenciadorAtual = null;
    categoriaSelecionadaGerenciador = "";

    if (elementoQueAbriuGerenciador?.isConnected) {
        elementoQueAbriuGerenciador.focus();
    }

    elementoQueAbriuGerenciador = null;
}

function renderizarListaGerenciador() {
    if (!tipoGerenciadorAtual) return;

    const locaisBanco = EstoqueController.obterDados().locais || [];
    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisBanco.map((local) => local.nome);

    const elemento = document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#lista-categorias-gerenciador"
            : "#lista-locais-gerenciador"
    );

    elemento.replaceChildren();

    if (lista.length === 0) {
        const vazio = document.createElement("li");
        vazio.className = "gerenciador-estoque-vazio";
        vazio.textContent = "Nenhum registro cadastrado.";
        elemento.appendChild(vazio);
        return;
    }

    lista.forEach((item, indice) => {
        const linha = document.createElement("li");
        linha.className = "gerenciador-estoque-item";

        if (
            tipoGerenciadorAtual === "categoria" &&
            categoriaSelecionadaGerenciador === item
        ) {
            linha.classList.add("selecionado");
        }

        if (tipoGerenciadorAtual === "categoria") {
            const selecionar = document.createElement("button");
            selecionar.type = "button";
            selecionar.className = "gerenciador-estoque-item-nome";
            selecionar.dataset.action = "selecionar-item-gerenciador";
            selecionar.dataset.indice = indice;
            selecionar.setAttribute(
                "aria-pressed",
                String(categoriaSelecionadaGerenciador === item)
            );
            selecionar.textContent = item;
            linha.appendChild(selecionar);
        } else {
            const nome = document.createElement("span");
            nome.className = "gerenciador-estoque-item-nome";
            nome.textContent = item;
            linha.appendChild(nome);
        }

        const acoes = document.createElement("div");
        acoes.className = "gerenciador-estoque-acoes";

        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "gerenciador-estoque-editar";
        editar.dataset.action = "editar-item-gerenciador";
        editar.dataset.indice = indice;
        editar.setAttribute("aria-label", `Editar ${item}`);

        const iconeEditar = document.createElement("span");
        iconeEditar.setAttribute("aria-hidden", "true");
        iconeEditar.textContent = "✎";
        editar.append(iconeEditar, document.createTextNode("Editar"));

        const excluir = document.createElement("button");
        excluir.type = "button";
        excluir.className = "gerenciador-estoque-excluir";
        excluir.dataset.action = "excluir-item-gerenciador";
        excluir.dataset.indice = indice;
        excluir.setAttribute("aria-label", `Excluir ${item}`);
        excluir.title = `Excluir ${item}`;

        const iconeLixeira = document.createElement("img");
        iconeLixeira.src = "/public/assets/lixeira.vermelha.png";
        iconeLixeira.alt = `Excluir ${item}`;
        iconeLixeira.className = "gerenciador-estoque-icone-lixeira";
        excluir.appendChild(iconeLixeira);

        acoes.append(editar, excluir);
        linha.appendChild(acoes);
        elemento.appendChild(linha);
    });
}

async function adicionarItemGerenciador() {
    if (!tipoGerenciadorAtual) return;

    const input = document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#nova-categoria"
            : "#novo-local"
    );

    const nome = input.value.trim();

    if (!nome) {
        alert("Digite um nome antes de adicionar.");
        input.focus();
        return;
    }

    if (tipoGerenciadorAtual === "local" && itemEmEdicao === null) {
        const tipoSelect = document.querySelector("#tipo-novo-local");
        const tipo = tipoSelect ? tipoSelect.value : "";

        if (!tipo) {
            mostrarToast("Selecione o tipo do local de armazenamento.", "erro");
            tipoSelect?.focus();
            return;
        }

        try {
            await EstoqueController.cadastrarLocal({ nome, tipo });
            input.value = "";
            tipoSelect.value = "";
            renderizarListaGerenciador();
            atualizarSelectsGerenciados();
            mostrarToast("Local de armazenamento cadastrado!");
        } catch (erro) {
            mostrarToast(erro.message, "erro");
        }
        return;
    }

    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisGerenciados;

    const duplicado = lista.some((item, indice) =>
        item.toLowerCase() === nome.toLowerCase() &&
        indice !== itemEmEdicao
    );

    if (duplicado) {
        alert("Esse item já está cadastrado.");
        return;
    }

    let opcaoRenomeada = null;

    if (itemEmEdicao !== null) {
        const nomeAnterior = lista[itemEmEdicao];
        lista[itemEmEdicao] = nome;
        opcaoRenomeada = {
            tipo: tipoGerenciadorAtual,
            anterior: nomeAnterior,
            novo: nome
        };

        if (categoriaSelecionadaGerenciador === nomeAnterior) {
            categoriaSelecionadaGerenciador = nome;
        }

        itemEmEdicao = null;
    } else {
        lista.push(nome);
    }

    input.value = "";
    document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#gerenciador-categorias"
            : "#gerenciador-locais"
    ).querySelector(".gerenciador-estoque-adicionar").textContent = "＋ Adicionar";

    renderizarListaGerenciador();
    atualizarSelectsGerenciados(opcaoRenomeada);
}

function editarItemGerenciador(indice) {
    if (!tipoGerenciadorAtual) return;

    const locaisBanco = EstoqueController.obterDados().locais || [];
    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisBanco.map((local) => local.nome);

    const input = document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#nova-categoria"
            : "#novo-local"
    );

    itemEmEdicao = indice;
    input.value = lista[indice];
    document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#gerenciador-categorias"
            : "#gerenciador-locais"
    ).querySelector(".gerenciador-estoque-adicionar").textContent = "Salvar edição";
    input.focus();
    input.select();
}

function selecionarItemGerenciador(indice) {
    if (tipoGerenciadorAtual !== "categoria") return;

    categoriaSelecionadaGerenciador = categoriasGerenciadas[indice] || "";
    renderizarListaGerenciador();
}

function confirmarSelecaoGerenciador() {
    if (tipoGerenciadorAtual === "categoria" && categoriaSelecionadaGerenciador) {
        const categoriaSelect = document.querySelector("#categoria-insumo");
        if (categoriasGerenciadas.includes(categoriaSelecionadaGerenciador)) {
            categoriaSelect.value = categoriaSelecionadaGerenciador;
        }
    }

    fecharGerenciador();
}

function excluirItemGerenciador(indice) {
    if (!tipoGerenciadorAtual) return;

    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisGerenciados;

    const nome = lista[indice];

    if (!confirm(`Deseja excluir "${nome}"?`)) return;

    // Impede apagar uma opção que já esteja sendo usada no formulário.
    const categoriaEmUso =
        tipoGerenciadorAtual === "categoria" &&
        document.querySelector("#categoria-insumo")?.value === nome;

    const localEmUso =
        tipoGerenciadorAtual === "local" &&
        [...document.querySelectorAll(".lote-local")]
            .some(select => select.value === nome);

    if (categoriaEmUso || localEmUso) {
        alert("Esse item está selecionado no formulário. Altere a seleção antes de excluí-lo.");
        return;
    }

    if (categoriaSelecionadaGerenciador === nome) {
        categoriaSelecionadaGerenciador = "";
    }

    lista.splice(indice, 1);
    itemEmEdicao = null;

    const inputEmEdicao = document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#nova-categoria"
            : "#novo-local"
    );
    inputEmEdicao.value = "";
    document.querySelector(
        tipoGerenciadorAtual === "categoria"
            ? "#gerenciador-categorias"
            : "#gerenciador-locais"
    ).querySelector(".gerenciador-estoque-adicionar").textContent = "＋ Adicionar";

    renderizarListaGerenciador();
    atualizarSelectsGerenciados();
}

// ==========================================
// TRATAR CLIQUES
// ==========================================

async function tratarClique(event) {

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
                editar(
                    insumo,
                    async (dadosAtualizados) => {
                        try {
                            await EstoqueController.editar(insumo.id_insumo ?? insumo.id, dadosAtualizados);
                            renderizarDashboard();
                            mostrarToast("Insumo atualizado com sucesso!");
                        } catch (erro) {
                            mostrarToast(erro.message, "erro");
                        }
                    },
                    categoriasGerenciadas
                )
            );
            break;
        }

        case "registrar-entrada": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            document.body.appendChild(
                renderRegistrarEntrada(insumo, async (payload) => {
                    try {
                        await EstoqueController.registrarEntrada(insumo.id_insumo ?? insumo.id, payload);
                        renderizarDashboard();
                        mostrarToast("Entrada registrada com sucesso!");
                    } catch (erro) {
                        mostrarToast(erro.message, "erro");
                    }
                })
            );
            break;
        }

        case "registrar-saida": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            document.body.appendChild(
                renderRegistrarSaida(insumo, async (payload) => {
                    try {
                        await EstoqueController.registrarSaida(insumo.id_insumo ?? insumo.id, payload);
                        renderizarDashboard();
                        mostrarToast("Saída registrada com sucesso!");
                    } catch (erro) {
                        mostrarToast(erro.message, "erro");
                    }
                })
            );
            break;
        }

        case "ver-itens": {
            const insumo = buscarInsumoPorId(botao.dataset.id);
            const id = insumo.id_insumo ?? insumo.id;

            if (!Array.isArray(insumo.estoqueItens) && id) {
                try {
                    const resposta = await EstoqueController.listarItensInsumo(id);
                    insumo.estoqueItens = Array.isArray(resposta)
                        ? resposta
                        : resposta.itens || resposta.estoqueItens || [];
                } catch (erro) {
                    mostrarToast(erro.message, "erro");
                }
            }

            document.body.appendChild(renderVisualizarItens(insumo));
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

        case "ordenar":

            ordemAlfabetica = !ordemAlfabetica;

            renderizarDashboard();

            break;

        case "ver-movimentacoes":
            window.location.href = "/movimentacoes-recentes";
            break;

        case "gerenciar-categorias":
            abrirGerenciador("categoria");
            break;

        case "gerenciar-locais":
            abrirGerenciador("local");
            break;

        case "fechar-gerenciador":
            fecharGerenciador();
            break;

        case "selecionar-item-gerenciador":
            selecionarItemGerenciador(Number(botao.dataset.indice));
            break;

        case "confirmar-selecao-gerenciador":
            confirmarSelecaoGerenciador();
            break;

        case "adicionar-categoria":
        case "adicionar-local":
            adicionarItemGerenciador();
            break;

        case "editar-item-gerenciador":
            editarItemGerenciador(Number(botao.dataset.indice));
            break;

        case "excluir-item-gerenciador":
            excluirItemGerenciador(Number(botao.dataset.indice));
            break;
    }
}

function mostrarToast(mensagem, tipo = "sucesso") {
    const toastAnterior = document.querySelector(".toast-notificacao");
    if (toastAnterior) toastAnterior.remove();

    const toast = document.createElement("div");
    toast.className = `toast-notificacao ${tipo === "erro" ? "toast-erro" : "toast-sucesso"}`;
    toast.textContent = mensagem;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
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

app.addEventListener("keydown", event => {
    if (
        event.key === "Enter" &&
        event.target.matches(".gerenciador-estoque-input")
    ) {
        event.preventDefault();
        adicionarItemGerenciador();
    }
});

app.addEventListener("submit", event => {

    if (event.target.id === "form-novo-insumo") {

        salvarInsumo(event);

    }

});

app.addEventListener("click", event => {

    const gerenciadorOverlay = event.target.closest(".gerenciador-estoque-overlay");

    if (event.target === gerenciadorOverlay) {
        fecharGerenciador();
        return;
    }

    const overlay = document.querySelector("#modal-estoque");

    if (event.target === overlay) {

        fecharModal();

    }

});

document.addEventListener("keydown", event => {

    const modal = document.querySelector("#modal-estoque");

    if (event.key === "Escape" && tipoGerenciadorAtual) {
        fecharGerenciador();
    } else if (event.key === "Escape" && modal?.classList.contains("ativo")) {
        fecharModal();
    }

});

async function iniciarEstoque() {
    try {
        await EstoqueController.carregarDados();
    } catch (erro) {
        mostrarToast(erro.message, "erro");
    }
    renderizarDashboard();
}

iniciarEstoque();