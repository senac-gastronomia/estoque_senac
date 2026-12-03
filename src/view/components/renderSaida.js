export const renderSaida = () => {

    // =====================================
    // 1. CONTAINER PRINCIPAL
    // =====================================

    const container = document.createElement('div');
    container.className = 'modal-saida-container';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.zIndex = '9999';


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
    titulo.textContent = 'Saída de Produtos';

    const subtitulo = document.createElement('a');
    subtitulo.textContent = 'Registre a retirada do produto no estoque';

    const btnFechar = document.createElement('button');
    btnFechar.type = 'button';
    btnFechar.textContent = 'X';
    btnFechar.className = 'btnFechar';

    // Organização do cabeçalho
    headerText.appendChild(titulo);
    headerText.appendChild(subtitulo);

    header.appendChild(headerText);
    header.appendChild(btnFechar);


    // =====================================
    // 4. TABELA DOS CAMPOS
    // =====================================

    const tabelaCampos = document.createElement('div');
    tabelaCampos.className = 'tabelaCampos';

    // Subdiv dos quatro campos
    const tabelaSUBcampos = document.createElement('div');
    tabelaSUBcampos.className = 'tabelaSUBcampos';

    // Primeira linha
    const linhaCampos = document.createElement('div');
    linhaCampos.className = 'linhaCampos';

    // Segunda linha
    const linhaCampos2 = document.createElement('div');
    linhaCampos2.className = 'linhaCampos';


    // =====================================
    // 5. NOME DO PRODUTO
    // =====================================

    const campoNome = document.createElement('div');
    campoNome.className = 'campo';

    const LabelNome = document.createElement('label');
    LabelNome.textContent = 'Nome do produto';

    const InputNome = document.createElement('input');
    InputNome.type = 'text';
    InputNome.placeholder = 'Ex: farinha de trigo';

    campoNome.appendChild(LabelNome);
    campoNome.appendChild(InputNome);


    // =====================================
    // 6. DATA DE SAÍDA
    // =====================================

    const campoData = document.createElement('div');
    campoData.className = 'campo';

    const LabelData = document.createElement('label');
    LabelData.textContent = 'Data de saída';

    const InputData = document.createElement('input');
    InputData.type = 'date';

    campoData.appendChild(LabelData);
    campoData.appendChild(InputData);


    // =====================================
    // 7. CÓDIGO DO PRODUTO
    // =====================================

    const campoCodigo = document.createElement('div');
    campoCodigo.className = 'campo';

    const LabelCodigo = document.createElement('label');
    LabelCodigo.textContent = 'Código do produto';

    const InputCodigo = document.createElement('input');
    InputCodigo.type = 'text';
    InputCodigo.placeholder = 'Ex: 7891000438411';

    campoCodigo.appendChild(LabelCodigo);
    campoCodigo.appendChild(InputCodigo);


    // =====================================
    // 8. QUANTIDADE
    // =====================================

    const campoQuantidade = document.createElement('div');
    campoQuantidade.className = 'campo';

    const LabelQuantidade = document.createElement('label');
    LabelQuantidade.textContent = 'Quantidade';

    const inputQuantidade = document.createElement('input');
    inputQuantidade.type = 'number';
    inputQuantidade.min = '0';
    inputQuantidade.placeholder = '0';

    campoQuantidade.appendChild(LabelQuantidade);
    campoQuantidade.appendChild(inputQuantidade);


    // =====================================
    // 9. ORGANIZANDO AS LINHAS
    // =====================================

    // Primeira linha: nome e data
    linhaCampos.appendChild(campoNome);
    linhaCampos.appendChild(campoData);

    // Segunda linha: código e quantidade
    linhaCampos2.appendChild(campoCodigo);
    linhaCampos2.appendChild(campoQuantidade);

    // Colocando as linhas na sub-div
    tabelaSUBcampos.appendChild(linhaCampos);
    tabelaSUBcampos.appendChild(linhaCampos2);

    // Colocando a sub-div na tabela principal
    tabelaCampos.appendChild(tabelaSUBcampos);


    // =====================================
    // 10. FUNÇÃO PARA CRIAR AS LISTAS
    // =====================================

    const CriarlistaOpcoes = (opcoes) => {

        const lista = document.createElement('div');
        lista.className = 'listaOpcoes';

        opcoes.forEach((opcao) => {

            const item = document.createElement('button');

            item.type = 'button';
            item.className = 'itens';
            item.textContent = opcao;

            // Selecionar uma opção
            item.addEventListener('click', () => {

                // Retira a seleção das outras opções
                lista.querySelectorAll('.itens').forEach((elemento) => {
                    elemento.classList.remove('selecionado');
                });

                // Marca a opção clicada
                item.classList.add('selecionado');

            });

            lista.appendChild(item);

        });

        return lista;
    };


    // =====================================
    // 11. CATEGORIAS
    // =====================================

    const CampoCategoria = document.createElement('div');
    CampoCategoria.className = 'campoLista';

    const LabelCategoria = document.createElement('label');
    LabelCategoria.textContent = 'Categoria';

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

    const listaCategorias = CriarlistaOpcoes(categorias);

    CampoCategoria.appendChild(LabelCategoria);
    CampoCategoria.appendChild(listaCategorias);


    // =====================================
    // 12. TIPOS DE MEDIDA
    // =====================================

    const CampoMedida = document.createElement('div');
    CampoMedida.className = 'campoLista';

    const LabelMedida = document.createElement('label');
    LabelMedida.textContent = 'Tipo de medida';

    const medidas = [
        'KG',
        'Lata',
        'Litros',
        'Unidade',
        'ML',
        'Caixa',
        'Maço'
    ];

    const listaMedidas = CriarlistaOpcoes(medidas);

    CampoMedida.appendChild(LabelMedida);
    CampoMedida.appendChild(listaMedidas);


    // =====================================
    // 13. ORGANIZANDO AS LISTAS
    // =====================================

    const LinhaListas = document.createElement('div');
    LinhaListas.className = 'linhaListas';

    LinhaListas.appendChild(CampoCategoria);
    LinhaListas.appendChild(CampoMedida);


    // =====================================
    // 14. BOTÃO DE REGISTRO
    // =====================================

    const btnSaidaRegistro = document.createElement('button');

    btnSaidaRegistro.type = 'button';
    btnSaidaRegistro.textContent = 'Registrar Saída';
    btnSaidaRegistro.className = 'btnSaidaRegistro';


    // =====================================
    // 15. MONTAGEM DO POPUP
    // =====================================

    popup.appendChild(header);
    popup.appendChild(tabelaCampos);
    popup.appendChild(LinhaListas);
    popup.appendChild(btnSaidaRegistro);

    overlay.appendChild(popup);
    container.appendChild(overlay);

    // Ativa a transição suave de entrada logo após inserir no DOM
    requestAnimationFrame(() => {
        overlay.classList.add('ativo');
    });


    // =====================================
    // 16. EVENTOS
    // =====================================

    const fecharModal = () => {
        overlay.classList.remove('ativo');
        setTimeout(() => container.remove(), 300);
    };

    // Fechar pelo botão X
    btnFechar.addEventListener('click', fecharModal);

    // Fechar ao clicar fora do popup (no overlay)
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            fecharModal();
        }
    });

    // Disparar alerta ao clicar em Registrar Saída
    btnSaidaRegistro.addEventListener('click', () => {
        const categoria = listaCategorias.querySelector('.selecionado')?.textContent || 'Não selecionada';
        const medida = listaMedidas.querySelector('.selecionado')?.textContent || 'Não selecionada';

        alert(
            `Saída registrada!\n` +
            `Produto: ${InputNome.value}\n` +
            `Quantidade: ${inputQuantidade.value} (${medida})\n` +
            `Categoria: ${categoria}`
        );

        fecharModal();
    });

    return container;
};
