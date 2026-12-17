
export function EstoqueDashboard({
    indicadores,
    insumos,
    movimentacoes
}) {

    const formatarQuantidade = (valor) => {
        return Number.isInteger(valor)
            ? valor
            : valor.toLocaleString("pt-BR", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2
            });
    };

    const obterStatus = (item) => {

        if (item.saldo <= 0) {
            return {
                texto: "Vazio",
                classe: "vazio"
            };
        }

        if (item.saldo < item.minimo) {
            return {
                texto: "Abaixo",
                classe: "abaixo"
            };
        }

        return {
            texto: "Normal",
            classe: "normal"
        };
    };

    return `
        <section class="estoque-container">

            <header class="estoque-header">

                <div>
                    <h1>Estoque da cozinha</h1>
                    <p>
                        Gerencie os insumos e as movimentações de
                        estoque da cozinha pedagógica.
                    </p>
                </div>

                <button class="btn-novo-insumo" data-action="novo-insumo">
                    <span>＋</span>
                    Novo insumo
                </button>

            </header>

            <section class="estoque-indicadores">

                <article class="indicador-card">

                    <div class="indicador-icone azul">
                        <img src="/public/assets/caixa.azul.png" alt="Insumos cadastrados" class="indicador-img">
                    </div>

                    <div>
                        <strong>${indicadores.cadastrados}</strong>
                        <span>Insumos cadastrados</span>
                    </div>

                </article>

                <article class="indicador-card">

                    <div class="indicador-icone azul">
                        <img src="/public/assets/carrinho_deposito.azul.png" alt="Itens físicos" class="indicador-img">
                    </div>

                    <div>
                        <strong>${indicadores.itensFisicos}</strong>
                        <span>Itens físicos</span>
                    </div>

                </article>

                <article class="indicador-card">

                    <div class="indicador-icone laranja">
                        <img src="/public/assets/warning.laranja.png" alt="Abaixo do mínimo" class="indicador-img">
                    </div>

                    <div>
                        <strong class="numero-alerta">
                            ${indicadores.abaixoMinimo}
                        </strong>
                        <span>Abaixo do mínimo</span>
                    </div>

                </article>

                <article class="indicador-card">

                    <div class="indicador-icone vermelho">
                        <img src="/public/assets/estoque.falta.png" alt="Estoque vazio" class="indicador-img">
                    </div>

                    <div>
                        <strong class="numero-alerta">
                            ${indicadores.estoqueVazio}
                        </strong>
                        <span>Estoque vazio</span>
                    </div>

                </article>

            </section>

            <section class="estoque-filtros">

                <div class="campo-busca">

                    <span>⌕</span>

                    <input
                        type="text"
                        id="buscar-insumo"
                        placeholder="Buscar insumo ou categoria..."
                    >

                </div>

                <select id="filtro-status">

                    <option value="todos">Todos os status</option>
                    <option value="normal">Normal</option>
                    <option value="abaixo">Abaixo</option>
                    <option value="vazio">Vazio</option>

                </select>

            </section>

            <section class="tabela-container">

                <table class="tabela-estoque">

                    <thead>
                        <tr>
                            <th>
                                <button class="btn-ordenar" data-action="ordenar">
                                    Insumo ↕
                                </button>
                            </th>
                            <th>Categoria</th>
                            <th>Itens</th>
                            <th>Saldo</th>
                            <th>Estoque mínimo</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>

                    <tbody id="lista-insumos">

                        ${insumos.map(item => {

        const status = obterStatus(item);

        return `
                                <tr>
                                    <td class="nome-insumo">
                                        ${item.nome}
                                    </td>

                                    <td>${item.categoria}</td>

                                    <td>${item.itens}</td>

                                    <td>
                                        ${formatarQuantidade(item.saldo)}
                                        ${item.unidade}
                                    </td>

                                    <td>
                                        ${formatarQuantidade(item.minimo)}
                                        ${item.unidade}
                                    </td>

                                    <td>
                                        <span class="status-badge ${status.classe}">
                                            ${status.texto}
                                        </span>
                                    </td>

                                    <td class="acoes-insumo">

                                        <button
                                            type="button"
                                            class="acao-btn editar"
                                            data-action="editar-insumo"
                                            data-id="${item.id_insumo ?? item.id ?? item.nome}"
                                            title="Editar insumo"
                                        >✎</button>

                                        <button
                                            type="button"
                                            class="acao-btn entrada"
                                            data-action="registrar-entrada"
                                            data-id="${item.id_insumo ?? item.id ?? item.nome}"
                                            title="Registrar entrada"
                                        >↪</button>

                                        <button
                                            type="button"
                                            class="acao-btn saida"
                                            data-action="registrar-saida"
                                            data-id="${item.id_insumo ?? item.id ?? item.nome}"
                                            title="Registrar saída"
                                        >➜</button>

                                    </td>
                                </tr>
                            `;

    }).join("")}

                        ${insumos.length === 0 ? `
                            <tr>
                                <td colspan="7" class="tabela-vazia">
                                    Nenhum insumo encontrado.
                                </td>
                            </tr>
                        ` : ""}

                    </tbody>

                </table>

            </section>

            <section class="movimentacoes-container">

                <header class="movimentacoes-header">

                    <h2>
                        <span></span>
                        Movimentações recentes
                    </h2>

                    <button data-action="ver-movimentacoes">
                        Ver todas →
                    </button>

                </header>

                <div class="tabela-movimentacoes-wrapper">

                    <table class="tabela-movimentacoes">

                        <thead>
                            <tr>
                                <th></th>
                                <th>Data e hora</th>
                                <th>Movimentação</th>
                                <th>Insumo</th>
                                <th>Motivo</th>
                                <th>Quantidade</th>
                            </tr>
                        </thead>

                        <tbody>

                            ${movimentacoes.map(mov => `
                                <tr>

                                    <td>
                                        <span class="mov-icon ${mov.tipo === "Entrada" ? "mov-entrada" : "mov-saida"}">
                                            ${mov.tipo === "Entrada" ? "➜" : "➜"}
                                        </span>
                                    </td>

                                    <td>
                                        ${mov.data} ${mov.hora}
                                    </td>

                                    <td>${mov.tipo}</td>

                                    <td>${mov.insumo}</td>

                                    <td>${mov.motivo}</td>

                                    <td class="${mov.tipo === "Entrada" ? "quantidade-entrada" : "quantidade-saida"}">

                                        ${mov.tipo === "Entrada" ? "+" : "-"}
                                        ${formatarQuantidade(mov.quantidade)}
                                        ${mov.unidade}

                                    </td>

                                </tr>
                            `).join("")}

                            ${movimentacoes.length === 0 ? `
                                <tr>
                                    <td colspan="6" class="tabela-vazia">
                                        Nenhuma movimentação registrada.
                                    </td>
                                </tr>
                            ` : ""}

                        </tbody>

                    </table>

                </div>

            </section>

        </section>
    `;
}
