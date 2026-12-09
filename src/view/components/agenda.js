// src/view/components/agenda.js

function escapeHTMLAgenda(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function formatarDataAgendaBR(dataISO) {
    if (!dataISO) return '—';
    const apenasData = String(dataISO).split('T')[0];
    const partes = apenasData.split('-');
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function criarTelaAgenda() {
    const paramsUrl = new URLSearchParams(window.location.search);
    const tokenDaUrl = paramsUrl.get('token');
    if (tokenDaUrl) {
        localStorage.setItem('token', tokenDaUrl);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const token = localStorage.getItem('token');
    let agendaCompleta = [];

    const container = document.createElement('div');
    container.className = 'agenda-page-wrapper';

    const styleTag = document.createElement('style');
    styleTag.textContent = `
        .agenda-resumo-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 16px;
            margin-bottom: 20px;
        }
        .agenda-stat-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 16px 18px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }
        .agenda-stat-label {
            font-size: 13px;
            color: #6b7280;
            font-weight: 600;
            display: block;
            margin-bottom: 6px;
        }
        .agenda-stat-valor {
            font-size: 24px;
            font-weight: 700;
            color: #111827;
        }
        .agenda-filtros-card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 16px 20px;
            margin-bottom: 20px;
            display: grid;
            grid-template-columns: 2fr 1fr 1fr;
            gap: 14px;
            align-items: end;
        }
        @media (max-width: 768px) {
            .agenda-filtros-card {
                grid-template-columns: 1fr;
            }
        }
        .agenda-dias-lista {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
        }
        .agenda-dia-badge {
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
            font-size: 11px;
            font-weight: 600;
            padding: 2px 7px;
            border-radius: 999px;
        }
        .agenda-situacao-badge {
            display: inline-block;
            font-size: 12px;
            font-weight: 700;
            padding: 4px 10px;
            border-radius: 999px;
        }
        .agenda-situacao-andamento {
            background: #dcfce7;
            color: #15803d;
        }
        .agenda-situacao-agendada {
            background: #dbeafe;
            color: #1d4ed8;
        }
        .agenda-situacao-concluida {
            background: #f3f4f6;
            color: #4b5563;
        }
    `;
    container.appendChild(styleTag);

    // Cabeçalho
    const header = document.createElement('div');
    header.className = 'header cadastro-page-header';
    header.innerHTML = `
        <h1>Agenda de Turmas e Cursos</h1>
        <p>Acompanhe as ofertas agendadas, turnos, dias de aula e períodos de execução.</p>
    `;

    // Cards de Resumo
    const resumoGrid = document.createElement('div');
    resumoGrid.className = 'agenda-resumo-grid';
    resumoGrid.innerHTML = `
        <div class="agenda-stat-card">
            <span class="agenda-stat-label">Total de Turmas</span>
            <span class="agenda-stat-valor" id="stat-total">0</span>
        </div>
        <div class="agenda-stat-card">
            <span class="agenda-stat-label">Em Andamento</span>
            <span class="agenda-stat-valor" style="color: #16a34a;" id="stat-andamento">0</span>
        </div>
        <div class="agenda-stat-card">
            <span class="agenda-stat-label">Agendadas (Futuras)</span>
            <span class="agenda-stat-valor" style="color: #2563eb;" id="stat-agendadas">0</span>
        </div>
        <div class="agenda-stat-card">
            <span class="agenda-stat-label">Concluídas</span>
            <span class="agenda-stat-valor" style="color: #6b7280;" id="stat-concluidas">0</span>
        </div>
    `;

    // Barra de Filtros
    const filtrosCard = document.createElement('div');
    filtrosCard.className = 'agenda-filtros-card';
    filtrosCard.innerHTML = `
        <div class="produto-form-group" style="margin: 0;">
            <label class="produto-form-label" for="filtro-busca-agenda">Buscar turma, curso ou docente</label>
            <input type="text" id="filtro-busca-agenda" class="produto-form-control" placeholder="Ex: 123456, Gastronomia, Reg. 12345...">
        </div>
        <div class="produto-form-group" style="margin: 0;">
            <label class="produto-form-label" for="filtro-turno-agenda">Turno</label>
            <div class="produto-select-wrapper">
                <select id="filtro-turno-agenda" class="produto-form-control">
                    <option value="">Todos os turnos</option>
                    <option value="Manhã">Manhã</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noite">Noite</option>
                    <option value="Integral">Integral</option>
                </select>
            </div>
        </div>
        <div class="produto-form-group" style="margin: 0;">
            <label class="produto-form-label" for="filtro-situacao-agenda">Situação</label>
            <div class="produto-select-wrapper">
                <select id="filtro-situacao-agenda" class="produto-form-control">
                    <option value="">Todas</option>
                    <option value="Em andamento">Em andamento</option>
                    <option value="Agendada">Agendada</option>
                    <option value="Concluída">Concluída</option>
                </select>
            </div>
        </div>
    `;

    // Tabela da Agenda
    const tableSection = document.createElement('section');
    tableSection.className = 'table-section tabela-autorizados-box';
    tableSection.innerHTML = `
        <div class="table-header">
            <h3>Cronograma de Ofertas</h3>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Oferta / Curso</th>
                    <th>Turno</th>
                    <th>Dias da Semana</th>
                    <th>Início</th>
                    <th>Conclusão</th>
                    <th>Docente</th>
                    <th>Situação</th>
                </tr>
            </thead>
            <tbody id="agenda-tbody">
                <tr>
                    <td colspan="7">Carregando agenda...</td>
                </tr>
            </tbody>
        </table>
    `;

    container.append(header, resumoGrid, filtrosCard, tableSection);

    const inputBusca = filtrosCard.querySelector('#filtro-busca-agenda');
    const selectTurno = filtrosCard.querySelector('#filtro-turno-agenda');
    const selectSituacao = filtrosCard.querySelector('#filtro-situacao-agenda');
    const tbody = tableSection.querySelector('#agenda-tbody');

    const statTotal = resumoGrid.querySelector('#stat-total');
    const statAndamento = resumoGrid.querySelector('#stat-andamento');
    const statAgendadas = resumoGrid.querySelector('#stat-agendadas');
    const statConcluidas = resumoGrid.querySelector('#stat-concluidas');

    function atualizarResumo(lista) {
        statTotal.textContent = lista.length;
        statAndamento.textContent = lista.filter((i) => i.situacao === 'Em andamento').length;
        statAgendadas.textContent = lista.filter((i) => i.situacao === 'Agendada').length;
        statConcluidas.textContent = lista.filter((i) => i.situacao === 'Concluída').length;
    }

    function renderizarTabelaAgenda() {
        const termo = inputBusca.value.trim().toLowerCase();
        const turnoFiltro = selectTurno.value;
        const situacaoFiltro = selectSituacao.value;

        const filtrados = agendaCompleta.filter((item) => {
            const matchTexto = !termo ||
                String(item.cod_oferta).toLowerCase().includes(termo) ||
                String(item.curso).toLowerCase().includes(termo) ||
                String(item.docentes).toLowerCase().includes(termo);

            const matchTurno = !turnoFiltro || item.periodo === turnoFiltro;
            const matchSituacao = !situacaoFiltro || item.situacao === situacaoFiltro;

            return matchTexto && matchTurno && matchSituacao;
        });

        tbody.innerHTML = '';

        if (filtrados.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">Nenhuma turma encontrada para os filtros selecionados.</td>
                </tr>
            `;
            return;
        }

        filtrados.forEach((item) => {
            const tr = document.createElement('tr');

            const cargaTexto = item.carga_horaria ? ` (${item.carga_horaria}h)` : '';
            const subInfo = [item.modalidade, item.formato].filter((v) => v && v !== '—').join(' • ');

            const diasHTML = (item.dias_semana && item.dias_semana.length > 0)
                ? `<div class="agenda-dias-lista">${item.dias_semana
                      .map((d) => `<span class="agenda-dia-badge">${escapeHTMLAgenda(d.slice(0, 3))}</span>`)
                      .join('')}</div>`
                : '<span style="color: #9ca3af; font-size: 12px;">Não definidos</span>';

            let classeSituacao = 'agenda-situacao-andamento';
            if (item.situacao === 'Agendada') classeSituacao = 'agenda-situacao-agendada';
            if (item.situacao === 'Concluída') classeSituacao = 'agenda-situacao-concluida';

            tr.innerHTML = `
                <td>
                    <strong>${escapeHTMLAgenda(item.cod_oferta)} - ${escapeHTMLAgenda(item.curso)}${escapeHTMLAgenda(cargaTexto)}</strong>
                    ${subInfo ? `<div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${escapeHTMLAgenda(subInfo)}</div>` : ''}
                </td>
                <td>${escapeHTMLAgenda(item.periodo)}</td>
                <td>${diasHTML}</td>
                <td>${formatarDataAgendaBR(item.data_inicio)}</td>
                <td>${formatarDataAgendaBR(item.data_conclusao)}</td>
                <td>${escapeHTMLAgenda(item.docentes)}</td>
                <td><span class="agenda-situacao-badge ${classeSituacao}">${escapeHTMLAgenda(item.situacao)}</span></td>
            `;

            tbody.appendChild(tr);
        });
    }

    async function carregarAgenda() {
        if (!token) {
            tbody.innerHTML = '<tr><td colspan="7">Sessão expirada. Faça login novamente.</td></tr>';
            return;
        }

        try {
            const res = await fetch('/agenda', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const dados = await res.json();

            if (!res.ok) {
                throw new Error(dados.mensagem || dados.error || 'Erro ao carregar agenda.');
            }

            agendaCompleta = dados.agenda || [];
            atualizarResumo(agendaCompleta);
            renderizarTabelaAgenda();
        } catch (erro) {
            tbody.innerHTML = `<tr><td colspan="7" style="color: #dc2626;">${escapeHTMLAgenda(erro.message)}</td></tr>`;
        }
    }

    inputBusca.addEventListener('input', renderizarTabelaAgenda);
    selectTurno.addEventListener('change', renderizarTabelaAgenda);
    selectSituacao.addEventListener('change', renderizarTabelaAgenda);

    carregarAgenda();
    return container;
}

document.addEventListener('DOMContentLoaded', () => {
    const alvo = document.getElementById('agenda-container');
    if (alvo) {
        alvo.appendChild(criarTelaAgenda());
    }
});