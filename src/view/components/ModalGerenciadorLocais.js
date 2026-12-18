export function ModalGerenciadorLocais() {
    return `
        <div
            class="gerenciador-estoque-overlay"
            id="gerenciador-locais"
            aria-hidden="true"
        >
            <section
                class="gerenciador-estoque-modal gerenciador-locais-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-gerenciador-locais"
            >
                <header class="gerenciador-estoque-header">
                    <div>
                        <h2 id="titulo-gerenciador-locais">Locais de armazenamento</h2>
                        <p>Gerencie os locais, adicione novos ou edite os existentes.</p>
                    </div>
                    <button
                        type="button"
                        class="gerenciador-estoque-fechar"
                        data-action="fechar-gerenciador"
                        aria-label="Fechar locais de armazenamento"
                    >×</button>
                </header>

                <section class="gerenciador-estoque-secao">
                    <h3>Novo local de armazenamento</h3>
                    <label for="novo-local">Nome e tipo do local</label>
                    <div class="gerenciador-estoque-form">
                        <input
                            type="text"
                            id="novo-local"
                            class="gerenciador-estoque-input"
                            placeholder="Ex.: Despensa 03, Câmara Fria 02, Prateleira B..."
                            autocomplete="off"
                        >
                        <select id="tipo-novo-local" class="gerenciador-estoque-input" required>
                            <option value="">Tipo</option>
                            <option value="Seco">Seco / Temperatura Ambiente</option>
                            <option value="Refrigerado">Refrigerado</option>
                            <option value="Congelado">Congelado</option>
                            <option value="Outro">Outro</option>
                        </select>
                        <button
                            type="button"
                            class="gerenciador-estoque-adicionar"
                            data-action="adicionar-local"
                        >＋ Adicionar</button>
                    </div>

                    <h3 class="gerenciador-estoque-lista-titulo">Locais cadastrados</h3>
                    <ul
                        id="lista-locais-gerenciador"
                        class="gerenciador-estoque-lista"
                    ></ul>
                </section>

                <div class="gerenciador-estoque-info">
                    <span aria-hidden="true">ⓘ</span>
                    <p>O local de armazenamento pode ser associado aos insumos durante o registro de entrada.</p>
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
                        data-action="fechar-gerenciador"
                    >Concluir</button>
                </footer>
            </section>
        </div>
    `;
}