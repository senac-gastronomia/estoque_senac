function criarComponenteTurma() {
    const paramsUrl = new URLSearchParams(window.location.search);
    const tokenDaUrl = paramsUrl.get('token');
    if (tokenDaUrl) {
        localStorage.setItem('token', tokenDaUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem('token');
    const wrapper = document.createElement('div');

    wrapper.innerHTML = `
        <!-- Cabeçalho com o ícone de chave -->
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px; margin-top: 10px;">
            <div style="background-color: #ffcc80; width: 32px; height: 32px; border-radius: 50%; display: flex; justify-content: center; align-items: center;">
                <img src="/public/assets/key.png" alt="Chave" style="width: 16px; object-fit: contain;" onerror="this.style.display='none'; this.parentNode.innerHTML='🔑'; this.parentNode.style.fontSize='16px';">
            </div>
            <h2 style="font-size: 16px; color: #222; font-weight: bold; margin: 0;">Selecione o código de turma</h2>
        </div>

        <!-- Box de seleção -->
        <div class="turma-selector-box" style="margin: 0; max-width: 100%;">
            <div class="turma-header">
                <img src="/public/assets/icons8-clipboard-50.png" alt="Clipboard">
                <h3>Código de turma</h3>
            </div>
            
            <div class="turma-body">
                <label class="turma-label">Turmas</label>
                <div style="position: relative; width: 100%;">
                    <select id="turma-select-redirect" style="width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; appearance: none; background: white; cursor: pointer; outline: none;">
                        <option value="" disabled selected>Carregando turmas...</option>
                    </select>
                    <span style="position: absolute; right: 15px; top: 50%; transform: translateY(-50%); pointer-events: none; font-size: 12px; color: #555;">▼</span>
                </div>
            </div>
        </div>
    `;

    const selectElement = wrapper.querySelector('#turma-select-redirect');

    async function carregarTurmas() {
        if (!token) {
            selectElement.innerHTML = '<option value="" disabled selected>Faça login para visualizar as turmas</option>';
            return;
        }

        try {
            const res = await fetch('/turmas', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const dados = await res.json();

            if (!res.ok) {
                throw new Error(dados.erro || dados.error || 'Erro ao carregar turmas.');
            }

            const turmas = dados.turmas || [];
            selectElement.innerHTML = '';

            if (turmas.length === 0) {
                selectElement.innerHTML = '<option value="" disabled selected>Nenhuma turma cadastrada no sistema</option>';
                return;
            }

            const optDefault = document.createElement('option');
            optDefault.value = '';
            optDefault.disabled = true;
            optDefault.selected = true;
            optDefault.textContent = 'Selecione...';
            selectElement.appendChild(optDefault);

            turmas.forEach((t) => {
                const rotulo = `${t.cod_oferta} - ${t.curso?.titulo || 'Sem curso'}`;
                const option = document.createElement('option');
                option.value = t.id_turma;
                option.textContent = rotulo;
                selectElement.appendChild(option);
            });
        } catch (erro) {
            selectElement.innerHTML = `<option value="" disabled selected>${erro.message}</option>`;
        }
    }

    selectElement.addEventListener('change', (e) => {
        if (e.target.value) {
            const idTurma = e.target.value;
            const textoTurma = e.target.options[e.target.selectedIndex].text;
            localStorage.setItem('turmaSelecionada', textoTurma);
            localStorage.setItem('idTurmaSelecionada', idTurma);
            window.location.href = `nova.solicitacao.html?turma=${encodeURIComponent(textoTurma)}&id_turma=${encodeURIComponent(idTurma)}`;
        }
    });

    carregarTurmas();
    return wrapper;
}

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('selecionar-turma-container');
    if (container) {
        container.appendChild(criarComponenteTurma());
    }
});