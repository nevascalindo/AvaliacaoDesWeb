async function criar(){
    const id = document.getElementById('id-produto').value
    const produto = document.getElementById('nome-produto').value
    const tipoMovimentacao = document.getElementById('tipo-movimentacao').value
    const quantidade = document.getElementById('quantidade').value
    const responsavel = document.getElementById('responsavel').value

    const response = await fetch(
        'http://localhost:3000/api/v1/produto',
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id, produto, tipoMovimentacao, quantidade, responsavel})
        }
    )
    
    const data = await response.json()
    const mensagem = document.getElementById('mensagem');
    mensagem.innerText = data.message

    if (!document.getElementById('secao-produtos').hidden) {
        await buscarTodos()
    }
}

async function buscarTodos(){
    const response = await fetch('http://localhost:3000/api/v1/produtos')
    const data = await response.json()

    document.getElementById('secao-produtos').hidden = false
    const lista = document.getElementById('lista-produtos')
    lista.innerHTML = ""

    data.produtos.forEach(produto => {
        let entradas = 0
        let saidas = 0
        const responsaveis = []

        produto.movimentacoes.forEach(movimentacao => {
            if (movimentacao.tipoMovimentacao === 'Entrada') {
                entradas += Number(movimentacao.quantidade)
            } else {
                saidas += Number(movimentacao.quantidade)
            }

            if (!responsaveis.find(nome => nome === movimentacao.responsavel)) {
                responsaveis.push(movimentacao.responsavel)
            }
        })

        const li = document.createElement("li")
        li.innerText = produto.produto +
            " | ID: " + produto.id +
            " | Entradas: " + entradas +
            " | Saídas: " + saidas +
            " | Saldo atual: " + (entradas - saidas) +
            " | Responsáveis: " + responsaveis.join(", ")
        lista.appendChild(li)
    })
}

async function alterar(){
    const id = document.getElementById('id-produto').value
    const produto = document.getElementById('nome-produto').value
    const tipoMovimentacao = document.getElementById('tipo-movimentacao').value
    const quantidade = document.getElementById('quantidade').value
    const responsavel = document.getElementById('responsavel').value

    const response = await fetch(
        `http://localhost:3000/api/v1/produto/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ produto, tipoMovimentacao, quantidade, responsavel})
        }
    )
    
    const data = await response.json()
    const mensagem = document.getElementById('mensagem');
    mensagem.innerText = data.message

    if (!document.getElementById('secao-produtos').hidden) {
        await buscarTodos()
    }
}

async function deletar(){
    const id = document.getElementById('id-produto').value

    const response = await fetch(
        `http://localhost:3000/api/v1/produto/${id}`,
        {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
        }
    )
    
    const data = await response.json()
    const mensagem = document.getElementById('mensagem');
    mensagem.innerText = data.message

    if (!document.getElementById('secao-produtos').hidden) {
        await buscarTodos()
    }
}