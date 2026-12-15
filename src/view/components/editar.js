
export const editar = () => {

    // =====================================
    // 1. CONTAINER PRINCIPAL
    // =====================================

    const container = document.createElement('div');
    container.className = 'modal-saida-container';

    // =====================================
    // 2. OVERLAY E POPUP
    // =====================================

    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const popup = document.createElement('div');
    popup.className = 'popup';

    // =====================================
    // 3. CABEÇALHO
    // =====================================

    const header = document.createElement('div');
    header.className = 'popupHeader';

    const headerText = document.createElement('div');
    headerText.className = 'headerText';

    const titulo = document.createElement('h2');
    titulo.textContent = 'Editar insumo';

    const subtitulo = document.createElement('p');
    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.textContent = '×';
    btnFechar.className = 'btnFechar';

    headerText.appendChild(titulo);
    headerText.appendChild(subtitulo);

    header.appendChild(headerText);
    header.appendChild(btnFechar);

    // =====================================
    // 4. FORMULÁRIO
    // =====================================

    const form = document.createElement('form');
    form.className = 'formEditar';

    const tabelaCampos = document.createElement('div');
    tabelaCampos.className = 'tabelaCampos';

    // Função para criar os campos
    const criarCampo = (nome, elemento) => {

        const campo = document.createElement('div');
        campo.className = 'campo';

        const label = document.createElement('label');
        label.textContent = nome;

        campo.appendChild(label);
        campo.appendChild(elemento);

        return campo;
    };

    // =====================================
    // 5. NOME DO INSUMO
    // =====================================

    const inputNome = document.createElement('input');
    inputNome.type = 'text';
    inputNome.placeholder = 'Ex: farinha de trigo';


    const campoNome = criarCampo(
        'Nome do insumo *',
        inputNome
    );

    // =====================================
    // 6. DESCRIÇÃO
    // =====================================

    const descricao = document.createElement('textarea');

    descricao.placeholder = 'Digite uma descrição...';
    descricao.rows = 2;

    descricao.className = 'campoDescricao';

    const campoDescricao = criarCampo(
        'Descrição',
        descricao
    );

    // =====================================
    // 7. CATEGORIA
    // =====================================

    const selectCategoria = document.createElement('select');


    const categorias = [
        'Proteínas Animais',
        'FVL (Frutas, Legumes, Vegetais)',
        'Laticínios',
        'Bebidas',
        'Farináceos',
        'Confeitaria',
        'Óleos e Gorduras',
        'Condimentos'
    ];

    categorias.forEach(categoria => {

        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;

      
        selectCategoria.appendChild(option);
    });

    const campoCategoria = criarCampo(
        'Categoria *',
        selectCategoria
    );

    // =====================================
    // 8. UNIDADE DE MEDIDA
    // =====================================

    const selectMedida = document.createElement('select');
    selectMedida.required = true;

    const medidas = [
        'KG',
        'Lata',
        'Litros',
        'Unidade',
        'ML',
        'Caixa',
        'Maço'
    ];

    medidas.forEach(medida => {

        const option = document.createElement('option');
        option.value = medida;
        option.textContent = medida;


        selectMedida.appendChild(option);
    });

    const campoMedida = criarCampo(
        'Unidade de medida *',
        selectMedida
    );

    // =====================================
    // 9. ESTOQUE MÍNIMO
    // =====================================

    const inputQuantidade = document.createElement('input');

    inputQuantidade.type = 'number';
    inputQuantidade.min = '0';
    inputQuantidade.value = '10';
    inputQuantidade.required = true;

    const campoQuantidade = criarCampo(
        'Estoque mínimo *',
        inputQuantidade
    );

    // =====================================
    // 10. SALDO ATUAL
    // =====================================

    const inputSaldo = document.createElement('input');

    inputSaldo.type = 'text';
    inputSaldo.value = '40 KG';
    inputSaldo.readOnly = true;
    inputSaldo.className = 'saldoAtual';

    const campoSaldo = criarCampo(
        'Saldo atual',
        inputSaldo
    );

    // =====================================
    // 11. ORGANIZAÇÃO DOS CAMPOS
    // =====================================

    const linha1 = document.createElement('div');
    linha1.className = 'linhaCampos';

    linha1.appendChild(campoNome);
    linha1.appendChild(campoDescricao);

    const linha2 = document.createElement('div');
    linha2.className = 'linhaCampos';

    linha2.appendChild(campoCategoria);
    linha2.appendChild(campoMedida);

    const linha3 = document.createElement('div');
    linha3.className = 'linhaCampos';

    linha3.appendChild(campoQuantidade);
    linha3.appendChild(campoSaldo);

    tabelaCampos.appendChild(linha1);
    tabelaCampos.appendChild(linha2);
    tabelaCampos.appendChild(linha3);

    // =====================================
    // 12. AVISO INFORMATIVO
    // =====================================

    const aviso = document.createElement('div');
    aviso.className = 'aviso';

    const iconeAviso = document.createElement('span');
    iconeAviso.textContent = '!';

    const textoAviso = document.createElement('p');

    textoAviso.textContent =
        'A quantidade em estoque só pode ser alterada por meio das ações de entrada e saída.';

    aviso.appendChild(iconeAviso);
    aviso.appendChild(textoAviso);

    // =====================================
    // 13. BOTÕES
    // =====================================

    const rodape = document.createElement('div');
    rodape.className = 'rodape';

    const btnCancelar = document.createElement('button');

    btnCancelar.type = 'button';
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.className = 'btnCancelar';

    const btnSalvar = document.createElement('button');

    btnSalvar.type = 'submit';
    btnSalvar.textContent = ' Salvar alterações';
    btnSalvar.className = 'btnSalvar';

    rodape.appendChild(btnCancelar);
    rodape.appendChild(btnSalvar);

    // =====================================
    // 14. MONTAGEM DO POPUP
    // =====================================

    form.appendChild(tabelaCampos);
    form.appendChild(aviso);
    form.appendChild(rodape);

    popup.appendChild(header);
    popup.appendChild(form);

    overlay.appendChild(popup);
    container.appendChild(overlay);

    // =====================================
    // 15. ANIMAÇÃO
    // =====================================

    requestAnimationFrame(() => {
        overlay.classList.add('ativo');
    });

    // =====================================
    // 16. FECHAR MODAL
    // =====================================

    const fecharModal = () => {

        overlay.classList.remove('ativo');

        setTimeout(() => {
            container.remove();
        }, 300);

    };

    btnFechar.addEventListener('click', fecharModal);

    btnCancelar.addEventListener('click', fecharModal);

    overlay.addEventListener('click', (e) => {

        if (e.target === overlay) {
            fecharModal();
        }

    });

    // =====================================
    // 17. SALVAR ALTERAÇÕES
    // =====================================

    form.addEventListener('submit', (e) => {

        e.preventDefault();

        alert(
            `Insumo atualizado!\n\n` +
            `Nome: ${inputNome.value}\n` +
            `Descrição: ${descricao.value}\n` +
            `Categoria: ${selectCategoria.value}\n` +
            `Medida: ${selectMedida.value}\n` +
            `Estoque mínimo: ${inputQuantidade.value}\n` +
            `Saldo atual: ${inputSaldo.value}`
        );

        fecharModal();

    });

    return container;
};
