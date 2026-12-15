const API_URL = "http://localhost:3600";

let itensInventario = [];
let nomeResponsavelLimpo = "Auxiliar";

function obterToken() {
    return (
        localStorage.getItem("token") ||
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("token") ||
        ""
    );
}

function obterHeadersAuth() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${obterToken()}`
    };
}

function formatarDataBR(dataISO) {
    if (!dataISO || !dataISO.includes("-")) return dataISO || "";
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
}

function preencherMetadados() {
    const params = new URLSearchParams(window.location.search);

    // Data e hora de início
    const agora = new Date();
    const dia = String(agora.getDate()).padStart(2, "0");
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const ano = agora.getFullYear();
    const hora = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

    const inputData = document.getElementById("input-data-inicio-inv");
    if (inputData) {
        inputData.value = `${dia}/${mes}/${ano} - ${hora}`;
    }

    // Responsável (prioriza o que veio do filtro ou pega do usuário logado)
    let responsavelParam = params.get("responsavel") || "";
    if (!responsavelParam) {
        responsavelParam = localStorage.getItem("userName") || localStorage.getItem("nome") || "";
        if (!responsavelParam) {
            try {
                const token = obterToken();
                if (token.includes(".")) {
                    const payload = JSON.parse(atob(token.split(".")[1]));
                    responsavelParam =
                        payload?.user_metadata?.nome ||
                        payload?.user_metadata?.full_name ||
                        payload?.email?.split("@")[0] ||
                        "Auxiliar";
                }
            } catch {
                responsavelParam = "Auxiliar";
            }
        }
    }

    nomeResponsavelLimpo = responsavelParam;
    const inputResp = document.getElementById("input-responsavel-inv");
    if (inputResp) {
        inputResp.value = `${responsavelParam} (Auxiliar de estoque)`;
    }

    // Período selecionado
    const inicio = params.get("inicio");
    const fim = params.get("fim");
    const badgePeriodo = document.getElementById("periodo-inventario-badge");
    if (badgePeriodo && (inicio || fim)) {
        badgePeriodo.textContent = `Período do Inventário: ${formatarDataBR(inicio) || "--/--/----"} até ${formatarDataBR(fim) || "--/--/----"}`;
        badgePeriodo.classList.remove("oculto");
    }
}

async function carregarEstoqueParaConferencia() {
    const params = new URLSearchParams(window.location.search);
    const localInicial = params.get("local") || "";

    try {
        const resInsumos = await fetch(`${API_URL}/insumos`, {
            headers: obterHeadersAuth()
        });

        if (!resInsumos.ok) throw new Error("Erro ao buscar insumos.");

        const insumos = await resInsumos.json();
        const locaisSet = new Set();

        const listaCompleta = await Promise.all(
            insumos.map(async (insumo) => {
                let localNome = "Estoque Geral";
                try {
                    const resItens = await fetch(`${API_URL}/insumos/${insumo.id_insumo}/itens`, {
                        headers: obterHeadersAuth()
                    });
                    if (resItens.ok) {
                        const itens = await resItens.json();
                        const comLocal = itens.find((it) => it?.local_armazenamento?.nome);
                        if (comLocal) {
                            localNome = comLocal.local_armazenamento.nome;
                        }
                    }
                } catch {
                    // Mantém Estoque Geral se não houver lote vinculado
                }

                locaisSet.add(localNome);

                return {
                    id_insumo: insumo.id_insumo,
                    nome: insumo.nome,
                    categoria: insumo.categoria?.nome || "Sem categoria",
                    local: localNome,
                    unidade: (insumo.unidade_medida || "").toUpperCase(),
                    saldoDigital: Number(insumo.quantidade_disponivel || 0),
                    contagemFisica: null,
                    observacao: ""
                };
            })
        );

        itensInventario = listaCompleta;

        const selectLocal = document.getElementById("select-local-conferencia");
        if (selectLocal) {
            selectLocal.innerHTML = `<option value="todos">Todos os locais</option>`;
            Array.from(locaisSet)
                .sort()
                .forEach((loc) => {
                    const opt = document.createElement("option");
                    opt.value = loc;
                    opt.textContent = loc;
                    if (localInicial && loc.toLowerCase().includes(localInicial.toLowerCase())) {
                        opt.selected = true;
                    }
                    selectLocal.appendChild(opt);
                });
        }

        renderizarTabela();
    } catch (erro) {
        console.error("Erro ao carregar itens para inventário:", erro);
        const tbody = document.getElementById("tbody-conferencia");
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="inv-tabela-vazia">Não foi possível carregar os itens do estoque.</td>
                </tr>
            `;
        }
    }
}

function obterItensFiltrados() {
    const localSelecionado = document.getElementById("select-local-conferencia")?.value || "todos";
    const busca = (document.getElementById("input-busca-ingrediente")?.value || "").trim().toLowerCase();

    return itensInventario.filter((item) => {
        const matchLocal = localSelecionado === "todos" || item.local === localSelecionado;
        const matchBusca = !busca || item.nome.toLowerCase().includes(busca);
        return matchLocal && matchBusca;
    });
}

function atualizarKPIs(listaVisivel) {
    const total = listaVisivel.length;
    let conferidos = 0;
    let divergencias = 0;

    listaVisivel.forEach((item) => {
        if (item.contagemFisica !== null && item.contagemFisica !== "") {
            conferidos += 1;
            const dif = Number((Number(item.contagemFisica) - item.saldoDigital).toFixed(4));
            if (dif !== 0) {
                divergencias += 1;
            }
        }
    });

    const pct = total > 0 ? Math.round((conferidos / total) * 100) : 0;

    document.getElementById("kpi-total-produtos").textContent = total;
    document.getElementById("kpi-produtos-conferidos").textContent = `${conferidos} / ${total} (${pct}%)`;
    document.getElementById("kpi-divergencias-encontradas").textContent = divergencias;
}

function calcularStatus(item) {
    if (item.contagemFisica === null || item.contagemFisica === "") {
        return {
            difTexto: "-",
            difClasse: "",
            sitTexto: "Pendente",
            sitClasse: "sit-pendente",
            placeholder: "Aguardando contagem..."
        };
    }

    const dif = Number((Number(item.contagemFisica) - item.saldoDigital).toFixed(4));

    if (dif === 0) {
        return {
            difTexto: `0 ${item.unidade}`.trim(),
            difClasse: "dif-zero",
            sitTexto: "Concluído",
            sitClasse: "sit-concluido",
            placeholder: "Sem divergência"
        };
    }

    const sinal = dif > 0 ? "+" : "";
    return {
        difTexto: `${sinal}${dif} ${item.unidade}`.trim(),
        difClasse: dif < 0 ? "dif-negativa" : "dif-positiva",
        sitTexto: "Divergente",
        sitClasse: "sit-divergente",
        placeholder: "Descreva o motivo da divergência..."
    };
}

function renderizarTabela() {
    const tbody = document.getElementById("tbody-conferencia");
    if (!tbody) return;

    const lista = obterItensFiltrados();
    atualizarKPIs(lista);

    if (lista.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="inv-tabela-vazia">Nenhum produto encontrado para o filtro selecionado.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = lista
        .map((item) => {
            const st = calcularStatus(item);
            const valor = item.contagemFisica !== null ? item.contagemFisica : "";

            return `
                <tr data-id="${item.id_insumo}">
                    <td><strong>${item.nome}</strong></td>
                    <td>${item.categoria}</td>
                    <td>${item.local}</td>
                    <td><strong>${item.saldoDigital} ${item.unidade}</strong></td>
                    <td>
                        <input
                            type="number"
                            step="any"
                            min="0"
                            class="input-contagem"
                            data-id="${item.id_insumo}"
                            value="${valor}"
                        />
                    </td>
                    <td class="celula-dif ${st.difClasse}">${st.difTexto}</td>
                    <td class="celula-sit">
                        <span class="badge-situacao ${st.sitClasse}">${st.sitTexto}</span>
                    </td>
                    <td>
                        <input
                            type="text"
                            class="input-justificativa"
                            data-id="${item.id_insumo}"
                            value="${item.observacao}"
                            placeholder="${st.placeholder}"
                        />
                    </td>
                </tr>
            `;
        })
        .join("");

    tbody.querySelectorAll(".input-contagem").forEach((input) => {
        input.addEventListener("input", (e) => {
            const id = Number(e.target.dataset.id);
            const item = itensInventario.find((i) => i.id_insumo === id);
            if (!item) return;

            item.contagemFisica = e.target.value === "" ? null : Number(e.target.value);

            const tr = e.target.closest("tr");
            const st = calcularStatus(item);

            const tdDif = tr.querySelector(".celula-dif");
            tdDif.textContent = st.difTexto;
            tdDif.className = `celula-dif ${st.difClasse}`;

            const tdSit = tr.querySelector(".celula-sit");
            tdSit.innerHTML = `<span class="badge-situacao ${st.sitClasse}">${st.sitTexto}</span>`;

            tr.querySelector(".input-justificativa").placeholder = st.placeholder;

            atualizarKPIs(obterItensFiltrados());
        });
    });

    tbody.querySelectorAll(".input-justificativa").forEach((input) => {
        input.addEventListener("input", (e) => {
            const id = Number(e.target.dataset.id);
            const item = itensInventario.find((i) => i.id_insumo === id);
            if (item) {
                item.observacao = e.target.value;
            }
        });
    });
}

document.addEventListener("DOMContentLoaded", () => {
    preencherMetadados();
    carregarEstoqueParaConferencia();

    document.getElementById("select-local-conferencia")?.addEventListener("change", renderizarTabela);
    document.getElementById("input-busca-ingrediente")?.addEventListener("input", renderizarTabela);

    document.getElementById("btn-confirmar-sem-divergencia")?.addEventListener("click", () => {
        const visiveis = obterItensFiltrados();
        visiveis.forEach((item) => {
            if (item.contagemFisica === null || item.contagemFisica === "") {
                item.contagemFisica = item.saldoDigital;
            }
        });
        renderizarTabela();
    });

    document.getElementById("btn-voltar-inventarios")?.addEventListener("click", () => {
        window.location.href = "InventarioEstoque.html";
    });

    document.getElementById("btn-cancelar-conferencia")?.addEventListener("click", () => {
        if (confirm("Deseja cancelar a conferência atual? As alterações não salvas serão descartadas.")) {
            window.location.href = "InventarioEstoque.html";
        }
    });

    document.getElementById("btn-concluir-conferencia")?.addEventListener("click", () => {
        const listaConferida = obterItensFiltrados();

        if (listaConferida.length === 0) {
            alert("Não há itens para concluir neste local.");
            return;
        }

        const pendentes = listaConferida.filter(
            (i) => i.contagemFisica === null || i.contagemFisica === ""
        );

        if (pendentes.length > 0) {
            alert(`Ainda existem ${pendentes.length} item(ns) pendente(s) de contagem.`);
            return;
        }

        const divergentesSemObs = listaConferida.filter((i) => {
            const dif = Number((Number(i.contagemFisica) - i.saldoDigital).toFixed(4));
            return dif !== 0 && !i.observacao.trim();
        });

        if (divergentesSemObs.length > 0) {
            alert("Preencha a justificativa para todos os itens com divergência antes de concluir.");
            return;
        }

        const diferencas = listaConferida.filter((i) => {
            const dif = Number((Number(i.contagemFisica) - i.saldoDigital).toFixed(4));
            return dif !== 0;
        }).length;

        const agora = new Date();
        const hora = agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        const data = `${agora.getDate()}/${agora.getMonth() + 1}/${agora.getFullYear()}`;
        const dataISO = agora.toLocaleDateString("sv-SE");

        const localSelect = document.getElementById("select-local-conferencia");
        const localNome =
            localSelect && localSelect.value !== "todos" ? localSelect.value : "Todos os locais";

        const novoRegistro = {
            hora,
            data,
            dataISO,
            local: localNome,
            conferidos: listaConferida.length,
            total: listaConferida.length,
            diferencas,
            situacao: "Concluído",
            responsavel: nomeResponsavelLimpo
        };

        const anteriores = JSON.parse(localStorage.getItem("inventarios_realizados") || "[]");
        anteriores.unshift(novoRegistro);
        localStorage.setItem("inventarios_realizados", JSON.stringify(anteriores));

        alert("Inventário concluído com sucesso!");
        window.location.href = "InventarioEstoque.html";
    });
});