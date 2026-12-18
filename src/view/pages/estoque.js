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

    atualizarSelectsGerenciados();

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

    document.querySelectorAll(".lote-local").forEach(select => {
        const valorAtual = opcaoRenomeada?.tipo === "local" &&
            select.value === opcaoRenomeada.anterior
            ? opcaoRenomeada.novo
            : select.value;

        select.replaceChildren(
            new Option("Selecione", ""),
            ...locaisGerenciados.map(local => new Option(local, local))
        );

        if (locaisGerenciados.includes(valorAtual)) select.value = valorAtual;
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

    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisGerenciados;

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

        const iconeLixeira = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        iconeLixeira.setAttribute("viewBox", "0 0 18 18");
        iconeLixeira.setAttribute("aria-hidden", "true");
        iconeLixeira.classList.add("gerenciador-estoque-icone-lixeira");

        const caminhoLixeira = document.createElementNS("http://www.w3.org/2000/svg", "path");
        caminhoLixeira.setAttribute(
            "d",
            "M3 5h12M7 5V3.5h4V5m2 0-.6 9.5H5.6L5 5m2.5 2.5v4m3-4v4"
        );
        iconeLixeira.appendChild(caminhoLixeira);
        excluir.appendChild(iconeLixeira);

        acoes.append(editar, excluir);
        linha.appendChild(acoes);
        elemento.appendChild(linha);
    });
}

function adicionarItemGerenciador() {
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

    const lista = tipoGerenciadorAtual === "categoria"
        ? categoriasGerenciadas
        : locaisGerenciados;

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

renderizarDashboard();