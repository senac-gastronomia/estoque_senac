function renderizarAcoesRapidas() {
    const container = document.getElementById('acoes-rapidas-container');

    if (!container) {
        console.error('Container de ações rápidas não encontrado no HTML.');
        return;
    }

    container.innerHTML = `
        <div class="acoes-rapidas-box quick-actions">
            <h3>Ações rápidas</h3>
            <div class="actions-grid">
                <div class="action-card orange-bg" onclick="abrirAgenda()">
                    <img src="/public/assets/calendario.laranja.png" alt="Ícone Agenda">
                    <div>
                        <strong>Agenda</strong>
                        <p>Acompanhar agendamentos</p>
                    </div>
                </div>
                <div class="action-card blue-bg" onclick="minhasSolicitacoes()">
                    <img src="/public/assets/lista.png" alt="Ícone Minhas Solicitações">
                    <div>
                        <strong>Minhas solicitações</strong>
                        <p>Acompanhar solicitações</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

window.abrirAgenda = function () {
    window.location.href = "/apoio_agenda";
};

window.minhasSolicitacoes = function () {
    window.location.href = "/apoio/pedidos";
};

renderizarAcoesRapidas();