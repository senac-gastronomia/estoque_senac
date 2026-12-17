
import { ModalGerenciadorCategorias } from "./ModalGerenciadorCategorias.js";
import { ModalGerenciadorLocais } from "./ModalGerenciadorLocais.js";

export function ModalNovoInsumo() {
    return `
        <div class="modal-overlay" id="modal-estoque">

            <section
                class="modal-novo-insumo"
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-modal"
            >

                <header class="modal-header">
                    <div class="modal-titulo">
                        <span class="modal-icone">▱</span>
                        <div>
                            <h2 id="titulo-modal">Novo insumo</h2>
                            <p>
                                Cadastre um novo insumo e registre o
                                recebimento inicial do estoque.
                            </p>
                        </div>
                    </div>

                    <button
                        class="modal-fechar"
                        data-action="fechar-modal"
                        type="button"
                        aria-label="Fechar"
                    >×</button>
                </header>

                <form id="form-novo-insumo">

                    <section class="form-secao">
                        <h3>Informações do insumo</h3>

                        <div class="form-grid informacoes-grid">
                            <div class="form-campo">
                                <label for="nome-insumo">
                                    Nome do insumo <span>*</span>
                                </label>
                                <input
                                    type="text"
                                    id="nome-insumo"
                                    name="nome"
                                    placeholder="Ex.: Chocolate em pó"
                                    required
                                >
                            </div>

                            <div class="form-campo">
                                <label for="descricao-insumo">Descrição</label>
                                <input
                                    type="text"
                                    id="descricao-insumo"
                                    name="descricao"
                                    placeholder="Descrição do insumo"
                                >
                            </div>
                        </div>

                        <div class="form-grid tres-colunas">

                            <div class="form-campo">
                                <div class="campo-label-gerenciavel">
                                    <label for="categoria-insumo">
                                        Categoria <span>*</span>
                                    </label>

                                    <button
                                        type="button"
                                        class="btn-gerenciar"
                                        data-action="gerenciar-categorias"
                                        title="Gerenciar categorias"
                                    >+</button>
                                </div>

                                <select
                                    id="categoria-insumo"
                                    name="categoria"
                                    required
                                >
                                    <option value="">Selecione</option>
                                    <option>Farináceos</option>
                                    <option>Confeitaria</option>
                                    <option>Laticínios</option>
                                    <option>Óleos e gorduras</option>
                                    <option>Hortifruti</option>
                                    <option>Carnes</option>
                                    <option>Temperos</option>
                                    <option>Outros</option>
                                </select>
                            </div>

                            <div class="form-campo">
                                <label for="unidade-insumo">
                                    Unidade de medida <span>*</span>
                                </label>

                                <select id="unidade-insumo" name="unidade" required>
                                    <option value="kg">kg</option>
                                    <option value="g">g</option>
                                    <option value="L">L</option>
                                    <option value="ml">ml</option>
                                    <option value="un">Unidade</option>
                                    <option value="pct">Pacote</option>
                                    <option value="cx">Caixa</option>
                                </select>
                            </div>

                            <div class="form-campo">
                                <label for="estoque-minimo">
                                    Estoque mínimo <span>*</span>
                                </label>
                                <input
                                    type="number"
                                    id="estoque-minimo"
                                    name="minimo"
                                    min="0"
                                    step="0.01"
                                    value="5"
                                    required
                                >
                            </div>
                        </div>
                    </section>

                    <section class="form-secao recebimento-secao">
                        <h3>Recebimento inicial</h3>

                        <div class="recebimento-topo">
                            <div class="form-campo data-campo">
                                <label for="data-recebimento">
                                    Data de recebimento <span>*</span>
                                </label>
                                <input
                                    type="date"
                                    id="data-recebimento"
                                    name="dataRecebimento"
                                    required
                                >
                            </div>

                            <div class="form-campo quantidade-campo">
                                <label for="quantidade-lotes">
                                    Quantidade de itens recebidos <span>*</span>
                                </label>

                                <div class="controle-quantidade">
                                    <button type="button" data-action="diminuir-lotes">−</button>
                                    <input
                                        type="number"
                                        id="quantidade-lotes"
                                        value="3"
                                        min="1"
                                        max="30"
                                    >
                                    <button type="button" data-action="aumentar-lotes">+</button>
                                </div>
                            </div>

                            <button
                                type="button"
                                class="btn-replicar"
                                data-action="replicar-linha"
                            >▣ Replicar 1ª linha</button>

                            <div class="total-recebido">
                                <span>▱</span>
                                <div>
                                    <small>Total recebido</small>
                                    <strong id="total-recebido">3,000 kg</strong>
                                </div>
                            </div>
                        </div>

                        <div class="tabela-lotes-wrapper">
                            <table class="tabela-lotes">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Marca <span>*</span></th>
                                        <th>Lote <span>*</span></th>
                                        <th>Validade <span>*</span></th>
                                        <th>Quantidade <span>*</span></th>
                                        <th>
                                            <div class="cabecalho-local">
                                                <span>Local de armazenamento <span>*</span></span>
                                                <button
                                                    type="button"
                                                    class="btn-gerenciar"
                                                    data-action="gerenciar-locais"
                                                    title="Gerenciar locais"
                                                >+</button>
                                            </div>
                                        </th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>

                                <tbody id="lista-lotes">
                                    ${[1, 2, 3].map((numero) => `
                                        <tr class="linha-lote">
                                            <td class="numero-lote">${numero}</td>

                                            <td>
                                                <input
                                                    type="text"
                                                    class="lote-marca"
                                                    value="${numero === 3 ? "Garoto" : "Nestlé"}"
                                                    required
                                                >
                                            </td>

                                            <td>
                                                <input
                                                    type="text"
                                                    class="lote-codigo"
                                                    value="${numero === 3 ? "GT001" : `CH00${numero}`}"
                                                    required
                                                >
                                            </td>

                                            <td>
                                                <input
                                                    type="date"
                                                    class="lote-validade"
                                                    value="${numero === 1 ? "2026-12-15" : numero === 2 ? "2027-02-15" : "2027-02-10"}"
                                                    required
                                                >
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    class="lote-quantidade"
                                                    value="1"
                                                    min="0.01"
                                                    step="0.01"
                                                    required
                                                >
                                            </td>

                                            <td>
                                                <select class="lote-local" required>
                                                    <option value="Despensa 01">Despensa 01</option>
                                                    <option value="Despensa 02">Despensa 02</option>
                                                    <option value="Refrigerador 01">Refrigerador 01</option>
                                                    <option value="Freezer 01">Freezer 01</option>
                                                </select>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    class="btn-excluir-lote"
                                                    data-action="excluir-lote"
                                                >▤</button>
                                            </td>
                                        </tr>
                                    `).join("")}
                                </tbody>
                            </table>
                        </div>

                        <button
                            type="button"
                            class="btn-adicionar-linha"
                            data-action="adicionar-lote"
                        >＋ Adicionar linha</button>
                    </section>

                    <section class="form-secao movimentacao-secao">
                        <h3>Informações da movimentação</h3>

                        <div class="form-grid movimentacao-grid">
                            <div class="form-campo">
                                <label for="motivo-insumo">
                                    Motivo <span>*</span>
                                </label>
                                <input
                                    type="text"
                                    id="motivo-insumo"
                                    value="Recebimento de mercadoria"
                                    required
                                >
                            </div>

                            <div class="form-campo">
                                <label for="observacao-insumo">Observação</label>
                                <input
                                    type="text"
                                    id="observacao-insumo"
                                    placeholder="Digite uma observação..."
                                >
                            </div>
                        </div>
                    </section>

                    <footer class="modal-footer">
                        <button
                            type="button"
                            class="btn-cancelar"
                            data-action="fechar-modal"
                        >Cancelar</button>

                        <button type="submit" class="btn-cadastrar">
                            <span>✓</span>
                            Cadastrar insumo
                        </button>
                    </footer>
                </form>
            </section>

            ${ModalGerenciadorCategorias()}
            ${ModalGerenciadorLocais()}

        </div>
    `;
}
