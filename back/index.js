import express from 'express';
import db from './repository/index.js';
import cors from 'cors';

const app = express();
const port = 3000;
app.use(express.json())
app.use(cors())

function estoqueValido(movimentacoes) {
    let saldo = 0;

    for (const movimentacao of movimentacoes) {
        if (movimentacao.tipoMovimentacao === 'Entrada') {
            saldo += Number(movimentacao.quantidade);
        } else if (movimentacao.tipoMovimentacao === 'Saida') {
            saldo -= Number(movimentacao.quantidade);
        } else {
            return false;
        }

        if (saldo < 0) {
            return false;
        }
    }
    return true;
}

// C
app.post('/api/v1/produto', (req, res) => {
    const { id, produto, tipoMovimentacao, quantidade, responsavel } = req.body
    const quantidadeNumerica = Number(quantidade);

    if (!id || !produto || !tipoMovimentacao || !quantidade || !responsavel ||
        (tipoMovimentacao !== 'Entrada' && tipoMovimentacao !== 'Saida') ||
        !isFinite(quantidadeNumerica) || quantidadeNumerica <= 0){
        res.send({ message: "Cadastro não efetuado."})
        return
    }

    if (db.find(p => p.id == id)){
        res.status(400).send({ message: "Já existe um produto com esse ID."})
        return
    }

    const novoProduto = {
        id,
        produto,
        movimentacoes: [{ tipoMovimentacao, quantidade: quantidadeNumerica, responsavel }]
    };

    if (!estoqueValido(novoProduto.movimentacoes)) {
        return res.status(400).send({ message: 'Estoque insuficiente para essa saída.' });
    }

    db.push(novoProduto)
    res.send({ message: "Produto cadastrado com sucesso!"})
});

// R
app.get('/api/v1/produtos', (req, res) => {
    res.send({ produtos: db})
});
  
// U
app.put('/api/v1/produto/:id', (req, res) => {
    const produtoEstoque = db.find(p => p.id == req.params.id);
    const { produto: nomeProduto, tipoMovimentacao, quantidade, responsavel } = req.body;
    const quantidadeNumerica = Number(quantidade);

    if (!produtoEstoque) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }

    if (!tipoMovimentacao || !quantidade || !responsavel ||
        (tipoMovimentacao !== 'Entrada' && tipoMovimentacao !== 'Saida') ||
        !isFinite(quantidadeNumerica) || quantidadeNumerica <= 0) {
        return res.status(400).send({ message: 'Informe um tipo válido, uma quantidade maior que zero e o responsável.' });
    }

    const novaMovimentacao = { tipoMovimentacao, quantidade: quantidadeNumerica, responsavel };
    const movimentacoesTeste = produtoEstoque.movimentacoes.slice();
    movimentacoesTeste.push(novaMovimentacao);

    if (!estoqueValido(movimentacoesTeste)) {
        return res.status(400).send({ message: 'Estoque insuficiente para essa saída.' });
    }

    produtoEstoque.movimentacoes.push(novaMovimentacao);
    if (nomeProduto) produtoEstoque.produto = nomeProduto;

    res.send({ message: "Estoque atualizado com sucesso!"})
});

// D
app.delete('/api/v1/produto/:id', (req, res) => {
    const { id } = req.params;
    const index = db.findIndex(p => p.id == id);

    if (index === -1) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }

    let saldo = 0;
    db[index].movimentacoes.forEach(movimentacao => {
        if (movimentacao.tipoMovimentacao === 'Entrada') {
            saldo += Number(movimentacao.quantidade);
        } else {
            saldo -= Number(movimentacao.quantidade);
        }
    });

    if (saldo > 0) {
        return res.status(400).send({ message: 'Zere o estoque antes de excluir o produto.' });
    }

    db.splice(index, 1);

    res.send({ message: 'Produto deletado com sucesso!' });
});

app.listen(port, () => {
console.log(`Servidor rodando em http://localhost:${port}`);
});