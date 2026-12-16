function criarCardKpi({ titulo, valorTexto, classeValor, badgeTexto, classeBadge, descricao }) {
    const card = document.createElement('div');
    card.className = 'mov-kpi-card';

    const spanTitulo = document.createElement('span');
    spanTitulo.className = 'mov-kpi-titulo';
    spanTitulo.textContent = titulo;

    const linhaValor = document.createElement('div');
    linhaValor.className = 'mov-kpi-linha-valor';

    const spanValor = document.createElement('span');
    spanValor.className = `mov-kpi-valor ${classeValor || ''}`.trim();
    spanValor.textContent = valorTexto;
    linhaValor.appendChild(spanValor);

    if (badgeTexto) {
        const spanBadge = document.createElement('span');
        spanBadge.className = `mov-kpi-badge ${classeBadge || ''}`.trim();
        spanBadge.textContent = badgeTexto;
        linhaValor.appendChild(spanBadge);
    }

    const spanDesc = document.createElement('span');
    spanDesc.className = 'mov-kpi-desc';
    spanDesc.textContent = descricao;

    card.appendChild(spanTitulo);
    card.appendChild(linhaValor);
    card.appendChild(spanDesc);

    return card;
}

export function criarKpisMovimentacao(resumo = {}) {
    const grid = document.createElement('div');
    grid.className = 'mov-kpis-grid';

    grid.appendChild(criarCardKpi({
        titulo: 'Entradas (Mês)',
        valorTexto: resumo.entradasTexto || '+1.240,50 kg',
        classeValor: 'entrada',
        badgeTexto: resumo.entradasBadge || '↗ +14.2%',
        classeBadge: 'positivo',
        descricao: 'Recebimentos em despensa e câmaras'
    }));

    grid.appendChild(criarCardKpi({
        titulo: 'Saídas (Mês)',
        valorTexto: resumo.saidasTexto || '-892,30 kg',
        classeValor: 'saida',
        badgeTexto: resumo.saidasBadge || '↘ -8.5%',
        classeBadge: 'negativo',
        descricao: 'Requisições de aulas e preparos'
    }));

    grid.appendChild(criarCardKpi({
        titulo: 'Ajustes / Perdas',
        valorTexto: resumo.ajustesTexto || '-18,20 kg',
        classeValor: 'ajuste',
        badgeTexto: resumo.ajustesBadge || '6 ocorrências',
        classeBadge: '',
        descricao: 'Descartes, avarias e divergências'
    }));

    grid.appendChild(criarCardKpi({
        titulo: 'Total Operações',
        valorTexto: resumo.totalTexto || '142 mov.',
        classeValor: '',
        badgeTexto: resumo.totalBadge || '+22 hoje',
        classeBadge: 'positivo',
        descricao: 'Registradas no período atual'
    }));

    return grid;
}