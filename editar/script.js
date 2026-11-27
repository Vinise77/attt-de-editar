if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

let produtos = [];
let idEmEdicao = null;
let indiceEmEdicao = null;

const url = 'https://ryikjdbzwkyfmrxbdwak.supabase.co';
const key = 'sb_publishable_nW6t6DO_FkiLE1x8arwUFg_wLKO0hb9';
const banco = supabase.createClient(url, key);

const form = document.getElementById('formProduto');
const DivBtnSaveEdit = document.getElementById('btn-save-edit');
const tabela = document.getElementById('tabelaProdutos');
const campoPesquisa = document.getElementById('campoPesquisa');
const filtroCategoria = document.getElementById('filtroCategoria');

async function carregarProdutos() {
    const { data, error } = await banco
        .from('produtos')
        .select('*')
        .order('id', { ascending: true });

    if (error) {
        alert('Erro ao carregar: ' + error.message);
        return;
    }

    produtos = data.map(function (p) {
        return {
            idSupabase: p.id,
            nome: p.Nome_Produto,
            categoria: p.Categoria_Produto,
            preco: Number(p.Preco_Produto).toFixed(2),
            quantidade: p.Quantidade_Produto,
            fornecedor: p.Fornecedor_Produto,
            validade: p.Validade_Produto
        };
    });

    aplicarFiltros();
}

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const produto = {
        nome: document.getElementById('nome').value,
        categoria: document.getElementById('categoria').value,
        preco: parseFloat(document.getElementById('preco').value).toFixed(2),
        quantidade: parseInt(document.getElementById('quantidade').value) || null,
        fornecedor: document.getElementById('fornecedor').value,
        validade: document.getElementById('validade').value
    };

    const { data, error } = await banco
        .from('produtos')
        .insert([{
            Nome_Produto: produto.nome,
            Categoria_Produto: produto.categoria,
            Preco_Produto: parseFloat(produto.preco),
            Quantidade_Produto: produto.quantidade,
            Fornecedor_Produto: produto.fornecedor,
            Validade_Produto: produto.validade || null
        }])
        .select();

    if (error) {
        alert('Erro ao salvar: ' + error.message);
        return;
    }

    produto.idSupabase = data[0].id;
    produtos.push(produto);

    alert('Dados salvos com sucesso no Supabase!');
    form.reset();
    aplicarFiltros();
});

function editarProduto(index) {
    const item = produtos[index];

    document.getElementById('nome').value = item.nome;
    document.getElementById('categoria').value = item.categoria;
    document.getElementById('preco').value = item.preco;
    document.getElementById('quantidade').value = item.quantidade || '';
    document.getElementById('fornecedor').value = item.fornecedor || '';
    document.getElementById('validade').value = item.validade || '';

    idEmEdicao = item.idSupabase;
    indiceEmEdicao = index;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

DivBtnSaveEdit.addEventListener('click', async function () {
    if (idEmEdicao === null) {
        return alert('Selecione uma linha para editar primeiro!');
    }

    const produtoAtualizado = {
        idSupabase: idEmEdicao,
        nome: document.getElementById('nome').value,
        categoria: document.getElementById('categoria').value,
        preco: parseFloat(document.getElementById('preco').value).toFixed(2),
        quantidade: parseInt(document.getElementById('quantidade').value) || null,
        fornecedor: document.getElementById('fornecedor').value,
        validade: document.getElementById('validade').value
    };

    const { error } = await banco
        .from('produtos')
        .update({
            Nome_Produto: produtoAtualizado.nome,
            Categoria_Produto: produtoAtualizado.categoria,
            Preco_Produto: parseFloat(produtoAtualizado.preco),
            Quantidade_Produto: produtoAtualizado.quantidade,
            Fornecedor_Produto: produtoAtualizado.fornecedor,
            Validade_Produto: produtoAtualizado.validade || null
        })
        .eq('id', idEmEdicao);

    if (error) {
        alert('Erro ao atualizar: ' + error.message);
        return;
    }

    alert('Produto atualizado com sucesso!');

    produtos[indiceEmEdicao] = produtoAtualizado;

    idEmEdicao = null;
    indiceEmEdicao = null;
    form.reset();
    aplicarFiltros();
});

async function excluirProduto(index) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;

    const idParaDeletar = produtos[index].idSupabase;

    const { error } = await banco
        .from('produtos')
        .delete()
        .eq('id', idParaDeletar);

    if (error) {
        alert('Erro ao excluir no banco: ' + error.message);
        return;
    }

    produtos.splice(index, 1);
    aplicarFiltros();
}

function aplicarFiltros() {
    const termo = campoPesquisa.value.toLowerCase().trim();
    const categoria = filtroCategoria.value;

    const filtrados = produtos.filter(function (item) {
        const codigo = String(item.idSupabase || '').toLowerCase();
        const nome = String(item.nome || '').toLowerCase();

        const bateTexto = codigo.includes(termo) || nome.includes(termo);
        const bateCategoria = categoria === '' || item.categoria === categoria;

        return bateTexto && bateCategoria;
    });

    atualizarTabela(filtrados);
}

campoPesquisa.addEventListener('input', aplicarFiltros);
filtroCategoria.addEventListener('change', aplicarFiltros);

function atualizarTabela(lista = produtos) {
    tabela.innerHTML = '';

    lista.forEach(function (item) {
        const indexReal = produtos.indexOf(item);

        const linha = `
            <tr>
                <td>${item.idSupabase || ''}</td>
                <td>${item.nome || ''}</td>
                <td>${item.categoria || ''}</td>
                <td>R$ ${item.preco || '0.00'}</td>
                <td>${item.quantidade || '-'}</td>
                <td>${item.fornecedor || '-'}</td>
                <td>${item.validade || '-'}</td>
                <td>
                    <button type="button" onclick="editarProduto(${indexReal})">Editar</button>
                    <button type="button" onclick="excluirProduto(${indexReal})">Excluir</button>
                </td>
            </tr>
        `;
        tabela.innerHTML += linha;
    });
}

carregarProdutos();