const apiUrl =
    window.location.protocol === 'https:' || window.location.port === '3000'
        ? '/projetos'
        : 'http://localhost:3000/projetos';

const LIMITE_ORCAMENTO = 5000;
const LIMITE_DESCRICAO = 140;

const formProjeto = document.getElementById('formProjeto');
const tituloForm = document.getElementById('tituloForm');
const projetoIdInput = document.getElementById('projetoId');
const codigoInput = document.getElementById('codigo');
const tituloInput = document.getElementById('titulo');
const descricaoInput = document.getElementById('descricao');
const orcamentoInput = document.getElementById('orcamento');
const chaveAcessoInput = document.getElementById('chaveAcesso');
const btnRevelarChave = document.getElementById('btnRevelarChave');
const barraForca = document.getElementById('barraForca');
const textoForca = document.getElementById('textoForca');
const contadorDescricao = document.getElementById('contadorDescricao');
const mensagemForm = document.getElementById('mensagemForm');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelarEdicao = document.getElementById('btnCancelarEdicao');

const tabelaProjetos = document.getElementById('tabelaProjetos');
const totalRegistros = document.getElementById('totalRegistros');
const totalAlocadoEl = document.getElementById('totalAlocado');
const saldoDisponivelEl = document.getElementById('saldoDisponivel');
const tarjaAlerta = document.getElementById('tarjaAlerta');

const btnTema = document.getElementById('btnTema');
const visorPomodoro = document.getElementById('visorPomodoro');
const statusPomodoro = document.getElementById('statusPomodoro');
const contadorCiclosEl = document.getElementById('contadorCiclos');
const btnIniciar = document.getElementById('btnIniciar');
const btnPausar = document.getElementById('btnPausar');
const btnReiniciar = document.getElementById('btnReiniciar');
const botoesPreset = document.querySelectorAll('.btn-preset');

const dialogConfirmacao = document.getElementById('dialogConfirmacao');
const textoConfirmacao = document.getElementById('textoConfirmacao');
const btnCancelarExclusao = document.getElementById('btnCancelarExclusao');
const btnConfirmarExclusao = document.getElementById('btnConfirmarExclusao');

let listaProjetos = [];
let orcamentoEmEdicao = 0;
let antiSpamAtivo = false;
let idParaExcluir = null;
let modoEscuro = false;

let tempoBase = 1500;
let segundosRestantes = 1500;
let intervaloPomodoro = null;
let ciclosConcluidos = 0;

function mostrarMensagem(texto, tipo) {
    mensagemForm.textContent = texto;
    mensagemForm.className = 'mensagem-feedback';
    if (texto && tipo) {
        mensagemForm.classList.add(tipo);
    }
}

function atualizarDescricao() {
    const tamanho = descricaoInput.value.length;
    const restantes = LIMITE_DESCRICAO - tamanho;
    const descricaoValida = descricaoInput.value.trim().length >= 1 && tamanho <= LIMITE_DESCRICAO;

    if (restantes >= 0) {
        contadorDescricao.textContent = `${restantes} caracteres restantes`;
        contadorDescricao.classList.remove('invalido');
    } else {
        contadorDescricao.textContent = `Excedeu o limite em ${Math.abs(restantes)} caracteres`;
        contadorDescricao.classList.add('invalido');
    }

    btnSalvar.disabled = antiSpamAtivo || !descricaoValida;
}

function atualizarForcaChave() {
    const tamanho = chaveAcessoInput.value.length;
    barraForca.classList.remove('fraca', 'media', 'forte');

    if (tamanho >= 12) {
        barraForca.classList.add('forte');
        textoForca.textContent = 'Força: forte';
    } else if (tamanho >= 8) {
        barraForca.classList.add('media');
        textoForca.textContent = 'Força: média';
    } else if (tamanho >= 4) {
        barraForca.classList.add('fraca');
        textoForca.textContent = 'Força: fraca';
    } else {
        textoForca.textContent = tamanho === 0 ? 'Força: não informada' : 'Força: muito curta';
    }
}

function atualizarOrcamento(projetos) {
    let totalAlocado = 0;

    projetos.forEach((projeto) => {
        totalAlocado += parseFloat(projeto.orcamento) || 0;
    });

    const saldoDisponivel = LIMITE_ORCAMENTO - totalAlocado;
    totalAlocadoEl.textContent = `R$ ${totalAlocado.toFixed(2)}`;
    saldoDisponivelEl.textContent = `R$ ${saldoDisponivel.toFixed(2)}`;

    if (totalAlocado >= LIMITE_ORCAMENTO * 0.8) {
        tarjaAlerta.classList.add('visivel');
    } else {
        tarjaAlerta.classList.remove('visivel');
    }
}

async function carregarProjetos() {
    try {
        const response = await fetch(apiUrl);
        const projetos = await response.json();

        listaProjetos = Array.isArray(projetos) ? projetos : [];
        tabelaProjetos.innerHTML = '';
        totalRegistros.textContent = `${listaProjetos.length} ${listaProjetos.length === 1 ? 'projeto' : 'projetos'}`;

        if (listaProjetos.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.className = 'estado-tabela';
            td.textContent = 'Nenhum projeto cadastrado até o momento.';
            tr.appendChild(td);
            tabelaProjetos.appendChild(tr);
            atualizarOrcamento(listaProjetos);
            return;
        }

        listaProjetos.forEach((projeto) => {
            const tr = document.createElement('tr');

            const tdCodigo = document.createElement('td');
            tdCodigo.className = 'mono';
            tdCodigo.textContent = projeto.codigo;

            const tdTitulo = document.createElement('td');
            tdTitulo.textContent = projeto.titulo;

            const tdDescricao = document.createElement('td');
            tdDescricao.textContent = projeto.descricao;

            const tdOrcamento = document.createElement('td');
            tdOrcamento.className = 'col-numero mono';
            tdOrcamento.textContent = `R$ ${Number(projeto.orcamento).toFixed(2)}`;

            const tdAcoes = document.createElement('td');
            tdAcoes.className = 'col-acoes';

            const grupoAcoes = document.createElement('div');
            grupoAcoes.className = 'grupo-acoes-linha';

            const btnEditar = document.createElement('button');
            btnEditar.type = 'button';
            btnEditar.className = 'btn-tabela btn-editar';
            btnEditar.textContent = 'Editar';
            btnEditar.addEventListener('click', () => editarProjeto(projeto));

            const btnExcluir = document.createElement('button');
            btnExcluir.type = 'button';
            btnExcluir.className = 'btn-tabela excluir btn-excluir';
            btnExcluir.textContent = 'Excluir';
            btnExcluir.addEventListener('click', () => abrirConfirmacaoExclusao(projeto));

            grupoAcoes.appendChild(btnEditar);
            grupoAcoes.appendChild(btnExcluir);
            tdAcoes.appendChild(grupoAcoes);

            tr.appendChild(tdCodigo);
            tr.appendChild(tdTitulo);
            tr.appendChild(tdDescricao);
            tr.appendChild(tdOrcamento);
            tr.appendChild(tdAcoes);

            tabelaProjetos.appendChild(tr);
        });

        atualizarOrcamento(listaProjetos);
    } catch (error) {
        mostrarMensagem('Erro ao carregar projetos da API.', 'erro');
    }
}

function limparFormulario() {
    formProjeto.reset();
    projetoIdInput.value = '';
    orcamentoEmEdicao = 0;
    tituloForm.textContent = 'Cadastrar Projeto';
    btnCancelarEdicao.classList.add('oculto');
    if (!antiSpamAtivo) {
        btnSalvar.textContent = 'Salvar Projeto';
    }
    atualizarDescricao();
    atualizarForcaChave();
}

function iniciarAntiSpam() {
    antiSpamAtivo = true;
    btnSalvar.disabled = true;
    btnSalvar.textContent = 'Aguarde 3s...';

    setTimeout(() => {
        antiSpamAtivo = false;
        btnSalvar.textContent = projetoIdInput.value ? 'Atualizar Projeto' : 'Salvar Projeto';
        atualizarDescricao();
    }, 3000);
}

formProjeto.addEventListener('submit', async (event) => {
    event.preventDefault();
    mostrarMensagem('', '');

    if (antiSpamAtivo) return;

    const id = projetoIdInput.value;
    const codigo = codigoInput.value.trim();
    const titulo = tituloInput.value.trim();
    const descricao = descricaoInput.value.trim();
    const chave_acesso = chaveAcessoInput.value;
    const orcamento = parseFloat(orcamentoInput.value);

    if (!codigo || !titulo || !chave_acesso) {
        mostrarMensagem('Preencha código, título e chave de acesso.', 'erro');
        return;
    }

    if (descricao.length < 1 || descricao.length > LIMITE_DESCRICAO) {
        mostrarMensagem('A descrição deve ter entre 1 e 140 caracteres.', 'erro');
        return;
    }

    if (isNaN(orcamento) || orcamento <= 0) {
        mostrarMensagem('Informe um orçamento maior que zero.', 'erro');
        return;
    }

    let totalAtual = 0;
    listaProjetos.forEach((item) => {
        totalAtual += parseFloat(item.orcamento) || 0;
    });

    const saldoDisponivel = LIMITE_ORCAMENTO - totalAtual + (id ? orcamentoEmEdicao : 0);
    if (orcamento > saldoDisponivel) {
        mostrarMensagem(`Orçamento ultrapassa o saldo disponível (R$ ${saldoDisponivel.toFixed(2)}).`, 'erro');
        return;
    }

    const projeto = { codigo, titulo, descricao, orcamento, chave_acesso };
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${apiUrl}/${id}` : apiUrl;

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projeto),
        });

        const data = await response.json();

        if (!response.ok) {
            mostrarMensagem(data.erro || 'Não foi possível salvar o projeto.', 'erro');
            return;
        }

        limparFormulario();
        await carregarProjetos();
        iniciarAntiSpam();
        mostrarMensagem(id ? 'Projeto atualizado com sucesso.' : 'Projeto cadastrado com sucesso.', 'sucesso');
    } catch (error) {
        mostrarMensagem('Erro ao enviar dados para o servidor.', 'erro');
    }
});

function editarProjeto(projeto) {
    projetoIdInput.value = projeto.id;
    codigoInput.value = projeto.codigo;
    tituloInput.value = projeto.titulo;
    descricaoInput.value = projeto.descricao;
    orcamentoInput.value = Number(projeto.orcamento).toFixed(2);
    chaveAcessoInput.value = projeto.chave_acesso;
    orcamentoEmEdicao = parseFloat(projeto.orcamento) || 0;

    tituloForm.textContent = `Editar Projeto (${projeto.codigo})`;
    if (!antiSpamAtivo) {
        btnSalvar.textContent = 'Atualizar Projeto';
    }
    btnCancelarEdicao.classList.remove('oculto');
    atualizarDescricao();
    atualizarForcaChave();
    mostrarMensagem('', '');
}

btnCancelarEdicao.addEventListener('click', () => {
    limparFormulario();
    mostrarMensagem('', '');
});

function abrirConfirmacaoExclusao(projeto) {
    idParaExcluir = projeto.id;
    textoConfirmacao.textContent = `Tem certeza que deseja excluir o projeto "${projeto.codigo} — ${projeto.titulo}"?`;
    dialogConfirmacao.showModal();
}

btnCancelarExclusao.addEventListener('click', () => {
    idParaExcluir = null;
    dialogConfirmacao.close();
});

btnConfirmarExclusao.addEventListener('click', async () => {
    if (!idParaExcluir) return;

    const id = idParaExcluir;
    idParaExcluir = null;
    dialogConfirmacao.close();

    try {
        await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
        if (Number(projetoIdInput.value) === Number(id)) {
            limparFormulario();
        }
        await carregarProjetos();
        mostrarMensagem('Projeto excluído com sucesso.', 'sucesso');
    } catch (error) {
        mostrarMensagem('Erro ao excluir o projeto.', 'erro');
    }
});

descricaoInput.addEventListener('input', atualizarDescricao);
chaveAcessoInput.addEventListener('input', atualizarForcaChave);

btnRevelarChave.addEventListener('mousedown', () => {
    chaveAcessoInput.type = 'text';
});
btnRevelarChave.addEventListener('mouseup', () => {
    chaveAcessoInput.type = 'password';
});
btnRevelarChave.addEventListener('mouseleave', () => {
    chaveAcessoInput.type = 'password';
});

btnTema.addEventListener('click', () => {
    document.body.classList.toggle('modo-escuro');
    modoEscuro = document.body.classList.contains('modo-escuro');
    btnTema.textContent = modoEscuro ? 'Voltar ao Claro' : 'Ativar Escuro';
});

function atualizarVisorPomodoro() {
    const minutos = Math.floor(segundosRestantes / 60);
    const segundos = segundosRestantes % 60;
    const mm = minutos < 10 ? `0${minutos}` : `${minutos}`;
    const ss = segundos < 10 ? `0${segundos}` : `${segundos}`;
    visorPomodoro.textContent = `${mm}:${ss}`;
}

botoesPreset.forEach((botao) => {
    botao.addEventListener('click', () => {
        clearInterval(intervaloPomodoro);
        intervaloPomodoro = null;

        tempoBase = Number(botao.dataset.segundos);
        segundosRestantes = tempoBase;

        botoesPreset.forEach((b) => b.classList.remove('ativo'));
        botao.classList.add('ativo');

        atualizarVisorPomodoro();
        statusPomodoro.textContent = 'Pronto para iniciar';
    });
});

btnIniciar.addEventListener('click', () => {
    if (intervaloPomodoro !== null) return;

    if (segundosRestantes <= 0) {
        segundosRestantes = tempoBase;
        atualizarVisorPomodoro();
    }

    statusPomodoro.textContent = 'Foco em andamento...';
    intervaloPomodoro = setInterval(() => {
        segundosRestantes -= 1;
        atualizarVisorPomodoro();

        if (segundosRestantes <= 0) {
            clearInterval(intervaloPomodoro);
            intervaloPomodoro = null;
            ciclosConcluidos += 1;
            contadorCiclosEl.textContent = ciclosConcluidos;
            statusPomodoro.textContent = 'Ciclo concluído! Faça uma pausa.';
        }
    }, 1000);
});

btnPausar.addEventListener('click', () => {
    if (intervaloPomodoro !== null) {
        clearInterval(intervaloPomodoro);
        intervaloPomodoro = null;
        statusPomodoro.textContent = 'Cronômetro pausado';
    }
});

btnReiniciar.addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    segundosRestantes = tempoBase;
    atualizarVisorPomodoro();
    statusPomodoro.textContent = 'Pronto para iniciar';
});

document.addEventListener('DOMContentLoaded', () => {
    atualizarDescricao();
    atualizarForcaChave();
    atualizarVisorPomodoro();
    carregarProjetos();
});