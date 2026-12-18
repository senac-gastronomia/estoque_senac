export function ModalGerenciadorCategorias() {
    return `
        <div
            class="gerenciador-estoque-overlay"
            id="gerenciador-categorias"
            aria-hidden="true"
        >
            <section
                class="gerenciador-estoque-modal gerenciador-categorias-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-gerenciador-categorias"
            >
                <header class="gerenciador-estoque-header">
                    <div>
                        <h2 id="titulo-gerenciador-categorias">Categorias de insumos</h2>
                        <p>Selecione, adicione novas ou edite as categorias existentes.</p>
                    </div>
                    <button
                        type="button"
                        class="gerenciador-estoque-fechar"
                        data-action="fechar-gerenciador"
                        aria-label="Fechar categorias"
                    >×</button>
                </header>

                <section class="gerenciador-estoque-secao">
                    <h3>Nova categoria</h3>
                    <label for="nova-categoria">Nome da nova categoria</label>
                    <div class="gerenciador-estoque-form">
                        <input
                            type="text"
                            id="nova-categoria"
                            class="gerenciador-estoque-input"
                            placeholder="Digite o nome da categoria..."
                            autocomplete="off"
                        >
                        <button
                            type="button"
                            class="gerenciador-estoque-adicionar"
                            data-action="adicionar-categoria"
                        >＋ Adicionar</button>
                    </div>

                    <h3 class="gerenciador-estoque-lista-titulo">Categorias existentes</h3>
                    <ul
                        id="lista-categorias-gerenciador"
                        class="gerenciador-estoque-lista"
                    ></ul>
                </section>

                <div class="gerenciador-estoque-info">
                    <span aria-hidden="true">ⓘ</span>
                    <p>Selecione uma categoria para preencher o campo ou conclua o gerenciamento.</p>
                </div>

                <footer class="gerenciador-estoque-footer">
                    <button
                        type="button"
                        class="gerenciador-estoque-cancelar"
                        data-action="fechar-gerenciador"
                    >Cancelar</button>
                    <button
                        type="button"
                        class="gerenciador-estoque-confirmar"
                        data-action="confirmar-selecao-gerenciador"
                    >Confirmar seleção</button>
                </footer>
            </section>
        </div>
    `;
}
