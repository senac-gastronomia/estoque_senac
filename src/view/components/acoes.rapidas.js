(() => {
    const ROTA_NOVA_SOLICITACAO = "/selecionar.turma";
    const ROTA_MINHAS_SOLICITACOES = "/meus-pedidos";

    window.novaSolicitacao = function () {
        window.location.href = ROTA_NOVA_SOLICITACAO;
    };

    window.minhasSolicitacoes = function () {
        window.location.href = ROTA_MINHAS_SOLICITACOES;
    };

    function renderizarAcoesRapidas() {
        const container = document.getElementById("acoes-rapidas-container");
        if (!container) {
            console.error("Container de ações rápidas não encontrado no HTML.");
            return;
        }

        container.innerHTML = `
            <div class="acoes-rapidas-box quick-actions">
                <h3>Ações rápidas</h3>
                <div class="actions-grid">
                    <div class="action-card orange-bg" id="btn-docente-nova-solicitacao" role="button" tabindex="0">
                        <img src="/public/assets/plus.png" alt="Ícone Nova Solicitação">
                        <div>
                            <strong>Nova solicitação</strong>
                            <p>Solicitar ingredientes</p>
                        </div>
                    </div>
                    <div class="action-card blue-bg" id="btn-docente-minhas-solicitacoes" role="button" tabindex="0">
                        <img src="/public/assets/lista.png" alt="Ícone Minhas Solicitações">
                        <div>
                            <strong>Minhas solicitações</strong>
                            <p>Acompanhar solicitações</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const btnNova = document.getElementById("btn-docente-nova-solicitacao");
        const btnMinhas = document.getElementById("btn-docente-minhas-solicitacoes");

        const ligarNavegacao = (elemento, destino) => {
            if (!elemento) return;
            elemento.addEventListener("click", destino);
            elemento.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    destino();
                }
            });
        };

        ligarNavegacao(btnNova, window.novaSolicitacao);
        ligarNavegacao(btnMinhas, window.minhasSolicitacoes);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderizarAcoesRapidas);
    } else {
        renderizarAcoesRapidas();
    }
})();