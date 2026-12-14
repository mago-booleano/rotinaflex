const nomesPrioridade = ["Baixa", "Média", "Alta"];

class Atividade {
    constructor(id, titulo, descricao, data, horario, prioridade) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.data = data;
        this.horario = horario;
        this.prioridade = prioridade;
        this.status = "Pendente";
        this.concluidaEm = null;
        this.historicoConclusoes = [];
        this.idSerie = id;
        this.idOcorrenciaAnterior = null;
        this.idProximaOcorrencia = null;
    }

    concluir() {
        if (this.status === "Cancelada") {
            throw new Error("Uma atividade cancelada não pode ser concluída.");
        }
        this.status = "Concluída";
        this.concluidaEm = new Date();
        this.historicoConclusoes.push(this.concluidaEm);
    }

    foiConcluidaHoje() {
        const hoje = new Date();
        return this.historicoConclusoes.some(data =>
            mesmaDia(data, hoje)
        );
    }

    reabrirHoje() {
        this.historicoConclusoes = this.historicoConclusoes.filter(data =>
            !mesmaDia(data, new Date())
        );
    }

    cancelar() {
        if (this.status === "Concluída") {
            throw new Error("Uma atividade concluída não pode ser cancelada.");
        }
        this.status = "Cancelada";
    }

    reabrir() {
        if (this.status === "Concluída") {
            this.status = "Pendente";
            this.concluidaEm = null;
            this.reabrirHoje();
        } else if (this.status === "Cancelada") {
            this.status = "Pendente";
        }
    }

    exibirDetalhes() {
        return `ID: ${this.id}
Título: ${this.titulo}
Descrição: ${this.descricao}
Data: ${formatarData(this.data)}
Horário: ${this.horario}
Prioridade: ${nomesPrioridade[this.prioridade]}
Status: ${this.status}`;
    }
}

class AtividadeUnica extends Atividade {
    constructor(id, titulo, descricao, data, horario, prioridade, prazo) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.prazo = prazo;
    }

    exibirDetalhes() {
        return `${super.exibirDetalhes()}
Prazo: ${formatarData(this.prazo)}
Tipo: Atividade única`;
    }
}

class AtividadeRecorrente extends Atividade {
    constructor(id, titulo, descricao, data, horario, prioridade, frequencia, dataFinal) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.frequencia = frequencia;
        this.dataFinal = dataFinal;
    }

    estaDisponivelHoje() {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const inicio = new Date(this.data);
        inicio.setHours(0, 0, 0, 0);
        const fim = new Date(this.dataFinal);
        fim.setHours(0, 0, 0, 0);
        if (hoje < inicio || hoje > fim) return false;

        const diferencaDias = Math.round((hoje - inicio) / 86400000);
        if (this.frequencia === "diaria") return true;
        if (this.frequencia === "semanal") return diferencaDias % 7 === 0;
        if (this.frequencia === "mensal") {
            return hoje.getDate() === inicio.getDate();
        }
        return true;
    }

    concluir() {
        if (this.status === "Cancelada") {
            throw new Error("Uma atividade cancelada não pode ser concluída.");
        }
        if (!this.estaDisponivelHoje() && !dataEstaNoFuturo(this.data, this.dataFinal)) {
            throw new Error("Esta atividade recorrente não está prevista para hoje.");
        }
        if (this.foiConcluidaHoje()) {
            throw new Error("Esta atividade recorrente já foi concluída hoje.");
        }
        this.concluidaEm = new Date();
        this.historicoConclusoes.push(this.concluidaEm);
    }

    reabrirHoje() {
        super.reabrirHoje();
        if (this.status === "Concluída" || this.status === "Cancelada") {
            this.status = "Pendente";
        }
        this.concluidaEm = null;
    }

    calcularProximaData() {
        const proximaData = new Date(this.data);

        if (this.frequencia === "diaria") {
            proximaData.setDate(proximaData.getDate() + 1);
        } else if (this.frequencia === "semanal") {
            proximaData.setDate(proximaData.getDate() + 7);
        } else {
            proximaData.setMonth(proximaData.getMonth() + 1);
        }

        if (proximaData > this.dataFinal) return undefined;
        return proximaData;
    }

    exibirDetalhes() {
        const proximaData = this.calcularProximaData();
        const textoProximaData = proximaData
            ? formatarData(proximaData)
            : "Não há próximas repetições";

        return `${super.exibirDetalhes()}
Frequência: ${this.frequencia}
Repetir até: ${formatarData(this.dataFinal)}
Próxima data: ${textoProximaData}
Tipo: Atividade recorrente`;
    }
}

class Habito extends Atividade {
    constructor(id, titulo, descricao, data, horario, prioridade, metaDiaria) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.metaDiaria = metaDiaria;
        this.sequencia = 0;
    }

    estaDisponivelHoje() {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const inicio = new Date(this.data);
        inicio.setHours(0, 0, 0, 0);
        return hoje >= inicio;
    }

    concluir() {
        if (this.status === "Cancelada") {
            throw new Error("Um hábito cancelado não pode ser concluído.");
        }
        if (!this.estaDisponivelHoje() && !dataEstaNoFuturo(this.data)) {
            throw new Error("Este hábito ainda não está disponível.");
        }
        if (this.foiConcluidaHoje()) {
            throw new Error("Este hábito já foi concluído hoje.");
        }
        this.registrarExecucao();
        this.concluidaEm = new Date();
        this.historicoConclusoes.push(this.concluidaEm);
    }

    reabrirHoje() {
        const concluidaHoje = this.foiConcluidaHoje();
        super.reabrirHoje();
        if (concluidaHoje && this.sequencia > 0) this.sequencia--;
        if (this.status === "Concluída" || this.status === "Cancelada") {
            this.status = "Pendente";
        }
        this.concluidaEm = null;
    }

    registrarExecucao() {
        this.sequencia++;
    }

    exibirDetalhes() {
        return `${super.exibirDetalhes()}
Meta diária: ${this.metaDiaria}
Sequência: ${this.sequencia} execução(ões)
Tipo: Hábito`;
    }
}

class GerenciadorRotina {
    constructor() {
        this.atividades = [];
    }

    adicionarAtividade(atividade) {
        this.atividades.push(atividade);
    }

    buscarAtividade(id) {
        return this.atividades.find(atividade => atividade.id === id);
    }

    removerAtividade(id) {
        const indice = this.atividades.findIndex(atividade => atividade.id === id);
        if (indice === -1) return false;
        this.atividades.splice(indice, 1);
        return true;
    }
}

function formatarData(data) {
    return data.toLocaleDateString("pt-BR");
}

function mesmaDia(a, b) {
    return a.getFullYear() === b.getFullYear()
        && a.getMonth() === b.getMonth()
        && a.getDate() === b.getDate();
}

function escapar(texto) {
    return texto
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("'", "&#39;");
}

const formulario = document.getElementById("formulario");
const tituloFormulario = document.getElementById("titulo-formulario");
const cancelarEdicao = document.getElementById("cancelar-edicao");
const tipo = document.getElementById("tipo");
const camposUnica = document.getElementById("campos-unica");
const camposRecorrente = document.getElementById("campos-recorrente");
const camposHabito = document.getElementById("campos-habito");
const prazoInput = document.getElementById("prazo");
const frequenciaInput = document.getElementById("frequencia");
const dataFinalInput = document.getElementById("data-final");
const metaInput = document.getElementById("meta");
const lista = document.getElementById("lista");
const busca = document.getElementById("busca");
const filtro = document.getElementById("filtro");
const abasCategorias = {
    habitos: document.getElementById("aba-habitos"),
    unicas: document.getElementById("aba-unicas"),
    recorrentes: document.getElementById("aba-recorrentes"),
};
const contadoresCategorias = {
    habitos: document.getElementById("contagem-habitos"),
    unicas: document.getElementById("contagem-unicas"),
    recorrentes: document.getElementById("contagem-recorrentes"),
};
const predicadosCategoria = {
    habitos: atividade => atividade instanceof Habito,
    unicas: atividade => atividade instanceof AtividadeUnica,
    recorrentes: atividade => atividade instanceof AtividadeRecorrente,
};
let categoriaSelecionada = "habitos";
const mensagem = document.getElementById("mensagem");
const scoreGeral = document.getElementById("score-geral");
const scoreHabitos = document.getElementById("score-habitos");
const ritmoSemanal = document.getElementById("ritmo-semanal");
const mediaSemanal = document.getElementById("media-semanal");
const graficoTipos = document.getElementById("grafico-tipos");
const graficoRitmo = document.getElementById("grafico-ritmo");

const gerenciador = new GerenciadorRotina();
let proximoId = 1;
let atividadeEmEdicao = null;
const chaveArmazenamento = "rotinaFlexAtividades";

function salvarAtividades() {
    localStorage.setItem(chaveArmazenamento, JSON.stringify(gerenciador.atividades));
}

function carregarAtividades() {
    const dados = JSON.parse(localStorage.getItem(chaveArmazenamento) || "[]");

    dados.forEach(item => {
        let atividade;
        const data = item.data instanceof Date
            ? item.data
            : new Date(item.data);
        const prioridade = Number(item.prioridade);

        if (item.prazo) {
            atividade = new AtividadeUnica(
                item.id, item.titulo, item.descricao, data, item.horario,
                prioridade, new Date(item.prazo),
            );
        } else if (item.dataFinal) {
            atividade = new AtividadeRecorrente(
                item.id, item.titulo, item.descricao, data, item.horario,
                prioridade, item.frequencia, new Date(item.dataFinal),
            );
        } else if (item.metaDiaria) {
            atividade = new Habito(
                item.id, item.titulo, item.descricao, data, item.horario,
                prioridade, item.metaDiaria,
            );
            atividade.sequencia = Number(item.sequencia) || 0;
        }

        if (atividade) {
            atividade.status = item.status;
            atividade.historicoConclusoes = (item.historicoConclusoes || [])
                .map(valor => new Date(valor));
            atividade.concluidaEm = item.concluidaEm
                ? new Date(item.concluidaEm)
                : null;
            atividade.idSerie = item.idSerie ?? item.id;
            atividade.idOcorrenciaAnterior = item.idOcorrenciaAnterior ?? null;
            atividade.idProximaOcorrencia = item.idProximaOcorrencia ?? null;
            gerenciador.adicionarAtividade(atividade);
            proximoId = Math.max(proximoId, item.id + 1);
        }
    });
}

function criarProximaOcorrencia(atividade) {
    let data;
    if (atividade instanceof Habito) {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        data = new Date(atividade.data);
        data.setHours(0, 0, 0, 0);
        if (data < hoje) data = hoje;
        data.setDate(data.getDate() + 1);
    } else if (atividade instanceof AtividadeRecorrente) {
        data = atividade.calcularProximaData();
        if (!data) return;
    } else {
        return;
    }

    const existente = gerenciador.atividades.find(item =>
        item.idSerie === atividade.idSerie && mesmaDia(item.data, data)
    );
    if (existente) {
        atividade.idProximaOcorrencia = existente.id;
        return;
    }

    const proxima = atividade instanceof Habito
        ? new Habito(
            proximoId, atividade.titulo, atividade.descricao, data,
            atividade.horario, atividade.prioridade, atividade.metaDiaria,
        )
        : new AtividadeRecorrente(
            proximoId, atividade.titulo, atividade.descricao, data,
            atividade.horario, atividade.prioridade, atividade.frequencia,
            atividade.dataFinal,
        );

    proxima.idSerie = atividade.idSerie;
    proxima.idOcorrenciaAnterior = atividade.id;
    if (proxima instanceof Habito) proxima.sequencia = atividade.sequencia;
    atividade.idProximaOcorrencia = proxima.id;
    gerenciador.adicionarAtividade(proxima);
    proximoId++;
}

function dataEstaNoFuturo(data, limite) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dataOcorrencia = new Date(data);
    dataOcorrencia.setHours(0, 0, 0, 0);
    if (dataOcorrencia <= hoje) return false;
    if (!limite) return true;

    const dataLimite = new Date(limite);
    dataLimite.setHours(0, 0, 0, 0);
    return dataOcorrencia <= dataLimite;
}

function atividadeDisponivelParaConclusao(atividade) {
    if (atividade instanceof AtividadeRecorrente) {
        return atividade.estaDisponivelHoje()
            || dataEstaNoFuturo(atividade.data, atividade.dataFinal);
    }
    if (atividade instanceof Habito) {
        return atividade.estaDisponivelHoje() || dataEstaNoFuturo(atividade.data);
    }
    return true;
}

function removerProximaOcorrencia(atividade) {
    const proxima = gerenciador.buscarAtividade(atividade.idProximaOcorrencia);
    if (
        proxima
        && proxima.idOcorrenciaAnterior === atividade.id
        && proxima.status === "Pendente"
    ) {
        gerenciador.removerAtividade(proxima.id);
    }
    atividade.idProximaOcorrencia = null;
}

function atividadeContaNoProgresso(atividade) {
    if (atividade.status === "Cancelada") return false;
    if (atividade instanceof AtividadeUnica) return true;
    return atividade.status === "Concluída"
        ? atividade.foiConcluidaHoje()
        : atividade.estaDisponivelHoje();
}

function atualizarAbasCategorias() {
    for (const [categoria, aba] of Object.entries(abasCategorias)) {
        const quantidadePendente = gerenciador.atividades.filter(atividade =>
            predicadosCategoria[categoria](atividade)
            && atividade.status === "Pendente"
            && !atividade.foiConcluidaHoje()
        ).length;
        contadoresCategorias[categoria].textContent = String(quantidadePendente);
        aba.setAttribute("aria-selected", String(categoria === categoriaSelecionada));
    }
    lista.setAttribute("aria-labelledby", `aba-${categoriaSelecionada}`);
}

function percentual(concluidas, total) {
    return total === 0 ? 0 : Math.round((concluidas / total) * 100);
}

function definirIndicador(elemento, barraId, valor) {
    elemento.textContent = `${valor}%`;
    const trilho = elemento.parentElement.querySelector(".trilho");
    trilho.setAttribute("aria-valuenow", String(valor));
    document.getElementById(barraId).style.width = `${valor}%`;
}

function renderizarGraficoBarras(destino, itens, rotuloValor) {
    if (itens.length === 0) {
        destino.innerHTML = "<p class=\"vazio\">Cadastre atividades para visualizar o progresso.</p>";
        return;
    }

    destino.innerHTML = itens.map(item => `
        <div class="linha-grafico" ${item.tipo ? `data-tipo="${item.tipo}"` : ""} ${item.dia ? "data-dia" : ""}>
            <span>${item.rotulo}</span>
            <div class="barra-fundo" role="img" aria-label="${item.rotulo}: ${item.percentual}%">
                <div class="barra-valor" style="width: ${item.percentual}%"></div>
            </div>
            <span class="valor-grafico">${rotuloValor(item)}</span>
        </div>`).join("");
}

function renderizarProgresso() {
    const atividades = gerenciador.atividades;
    const ativas = atividades.filter(atividadeContaNoProgresso);
    const concluidasHoje = ativas.filter(atividade =>
        atividade instanceof AtividadeUnica
            ? atividade.status === "Concluída"
            : atividade.foiConcluidaHoje()
    );
    const habitos = atividades.filter(atividade =>
        atividade instanceof Habito && atividadeContaNoProgresso(atividade)
    );
    const habitosConcluidos = habitos.filter(habito =>
        habito.status !== "Cancelada" && habito.foiConcluidaHoje()
    );

    definirIndicador(scoreGeral, "barra-score-geral", percentual(concluidasHoje.length, ativas.length));
    const habitosAtivos = habitos;
    definirIndicador(scoreHabitos, "barra-score-habitos", percentual(habitosConcluidos.length, habitosAtivos.length));

    const tipos = [
        { rotulo: "Atividade única", tipo: AtividadeUnica },
        { rotulo: "Recorrente", tipo: AtividadeRecorrente },
        { rotulo: "Hábito", tipo: Habito },
    ].map(({ rotulo, tipo }) => {
        const grupo = atividades.filter(atividade =>
            atividade instanceof tipo && atividadeContaNoProgresso(atividade)
        );
        const feitas = grupo.filter(atividade =>
            atividade instanceof AtividadeUnica
                ? atividade.status === "Concluída"
                : atividade.foiConcluidaHoje()
        ).length;
        return {
            rotulo,
            tipo: rotulo,
            percentual: percentual(feitas, grupo.length),
            feitas,
            total: grupo.length,
        };
    }).filter(item => item.total > 0);

    renderizarGraficoBarras(graficoTipos, tipos, item => `${item.feitas}/${item.total} · ${item.percentual}%`);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dias = Array.from({ length: 7 }, (_, indice) => {
        const data = new Date(hoje);
        data.setDate(hoje.getDate() - (6 - indice));
        const chave = `${data.getFullYear()}-${data.getMonth()}-${data.getDate()}`;
        const total = atividades.reduce((quantidade, atividade) => {
            return quantidade + atividade.historicoConclusoes.filter(data =>
                `${data.getFullYear()}-${data.getMonth()}-${data.getDate()}` === chave
            ).length;
        }, 0);
        const rotulo = data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
        return { rotulo: rotulo.charAt(0).toUpperCase() + rotulo.slice(1), total, dia: true };
    });

    const maiorVolume = Math.max(...dias.map(dia => dia.total), 1);
    const ritmo = dias.map(dia => ({
        ...dia,
        percentual: Math.round((dia.total / maiorVolume) * 100),
    }));
    const totalSemana = dias.reduce((soma, dia) => soma + dia.total, 0);
    ritmoSemanal.textContent = String(totalSemana);
    mediaSemanal.textContent = `${(totalSemana / 7).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} por dia, em média`;
    renderizarGraficoBarras(graficoRitmo, ritmo, item => String(item.total));
}

function atualizarCampos() {
    camposUnica.hidden = tipo.value !== "unica";
    camposRecorrente.hidden = tipo.value !== "recorrente";
    camposHabito.hidden = tipo.value !== "habito";

    prazoInput.required = tipo.value === "unica";
    frequenciaInput.required = tipo.value === "recorrente";
    dataFinalInput.required = tipo.value === "recorrente";
    metaInput.required = tipo.value === "habito";
}

function criarData(valor) {
    const data = new Date(`${valor}T00:00:00`);
    if (Number.isNaN(data.getTime())) {
        throw new Error("Informe uma data válida.");
    }
    return data;
}

function criarAtividade() {
    const titulo = document.getElementById("titulo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const data = criarData(document.getElementById("data").value);
    const horario = document.getElementById("horario").value;
    const prioridade = Number(document.getElementById("prioridade").value);

    if (!titulo || !descricao) {
        throw new Error("Preencha o título e a descrição.");
    }

    if (tipo.value === "unica") {
        return new AtividadeUnica(
            proximoId, titulo, descricao, data, horario, prioridade,
            criarData(prazoInput.value),
        );
    }

    if (tipo.value === "recorrente") {
        const dataFinal = criarData(dataFinalInput.value);
        if (dataFinal < data) {
            throw new Error("A data final não pode ser anterior à data inicial.");
        }

        return new AtividadeRecorrente(
            proximoId, titulo, descricao, data, horario, prioridade,
            frequenciaInput.value, dataFinal,
        );
    }

    const metaDiaria = Number(metaInput.value);
    if (!Number.isInteger(metaDiaria) || metaDiaria <= 0) {
        throw new Error("A meta diária deve ser um número inteiro maior que zero.");
    }

    return new Habito(proximoId, titulo, descricao, data, horario, prioridade, metaDiaria);
}

function mostrarMensagem(texto, tipoMensagem) {
    mensagem.textContent = texto;
    mensagem.className = tipoMensagem;
}

function dataParaInput(data) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function iniciarEdicao(atividade) {
    atividadeEmEdicao = atividade;

    if (atividade instanceof AtividadeUnica) tipo.value = "unica";
    else if (atividade instanceof AtividadeRecorrente) tipo.value = "recorrente";
    else tipo.value = "habito";

    tipo.disabled = true;
    document.getElementById("titulo").value = atividade.titulo;
    document.getElementById("descricao").value = atividade.descricao;
    document.getElementById("data").value = dataParaInput(atividade.data);
    document.getElementById("horario").value = atividade.horario;
    document.getElementById("prioridade").value = String(atividade.prioridade);

    if (atividade instanceof AtividadeUnica) {
        prazoInput.value = dataParaInput(atividade.prazo);
    } else if (atividade instanceof AtividadeRecorrente) {
        frequenciaInput.value = atividade.frequencia;
        dataFinalInput.value = dataParaInput(atividade.dataFinal);
    } else if (atividade instanceof Habito) {
        metaInput.value = String(atividade.metaDiaria);
    }

    tituloFormulario.textContent = "Editar atividade";
    formulario.querySelector('button[type="submit"]').textContent = "Salvar alterações";
    cancelarEdicao.hidden = false;
    atualizarCampos();
    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("titulo").focus();
}

function encerrarEdicao() {
    atividadeEmEdicao = null;
    tipo.disabled = false;
    formulario.reset();
    tituloFormulario.textContent = "Cadastrar atividade";
    formulario.querySelector('button[type="submit"]').textContent = "Cadastrar";
    cancelarEdicao.hidden = true;
    atualizarCampos();
}

function atualizarAtividadeEditada(atividade) {
    const titulo = document.getElementById("titulo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();

    if (!titulo || !descricao) {
        throw new Error("Preencha o título e a descrição.");
    }

    atividade.titulo = titulo;
    atividade.descricao = descricao;
    atividade.data = criarData(document.getElementById("data").value);
    atividade.horario = document.getElementById("horario").value;
    atividade.prioridade = Number(document.getElementById("prioridade").value);

    if (atividade instanceof AtividadeUnica) {
        atividade.prazo = criarData(prazoInput.value);
    } else if (atividade instanceof AtividadeRecorrente) {
        const dataFinal = criarData(dataFinalInput.value);
        if (dataFinal < atividade.data) {
            throw new Error("A data final não pode ser anterior à data inicial.");
        }
        atividade.frequencia = frequenciaInput.value;
        atividade.dataFinal = dataFinal;
    } else if (atividade instanceof Habito) {
        const metaDiaria = Number(metaInput.value);
        if (!Number.isInteger(metaDiaria) || metaDiaria <= 0) {
            throw new Error("A meta diária deve ser um número inteiro maior que zero.");
        }
        atividade.metaDiaria = metaDiaria;
    }
}

function renderizarAtividades() {
    atualizarAbasCategorias();
    renderizarProgresso();
    const termo = busca.value.toLowerCase();
    const statusSelecionado = filtro.value;
    let atividades = gerenciador.atividades.filter(predicadosCategoria[categoriaSelecionada]);

    if (statusSelecionado === "pendentes") {
        atividades = atividades.filter(atividade =>
            atividade.status === "Pendente"
            && !(atividade instanceof AtividadeUnica && atividade.status !== "Pendente")
            && !atividade.foiConcluidaHoje()
        );
    } else if (statusSelecionado === "concluidas") {
        atividades = atividades.filter(atividade =>
            atividade.status === "Concluída"
            || (!(atividade instanceof AtividadeUnica) && atividade.foiConcluidaHoje())
        );
    } else if (statusSelecionado === "canceladas") {
        atividades = atividades.filter(atividade => atividade.status === "Cancelada");
    }

    atividades = atividades.filter(atividade =>
        atividade.titulo.toLowerCase().includes(termo)
        || atividade.descricao.toLowerCase().includes(termo),
    );

    if (atividades.length === 0) {
        lista.innerHTML = "<p class=\"vazio\">Nenhuma atividade encontrada.</p>";
        return;
    }

    lista.innerHTML = atividades.map(atividade => {
        let tipoAtividade = "Hábito";
        if (atividade instanceof AtividadeUnica) tipoAtividade = "Atividade única";
        if (atividade instanceof AtividadeRecorrente) tipoAtividade = "Atividade recorrente";

        const repetivel = !(atividade instanceof AtividadeUnica);
        const concluidaHoje = repetivel && atividade.foiConcluidaHoje();
        const statusExibido = concluidaHoje
            ? "Concluída hoje"
            : atividade.status;
        const statusClasse = concluidaHoje || atividade.status === "Concluída"
            ? "concluida"
            : atividade.status === "Cancelada" ? "cancelada" : "";
        const disponivel = atividadeDisponivelParaConclusao(atividade);
        const podeConcluir = atividade.status === "Pendente"
            && disponivel
            && (!concluidaHoje);
        const rotuloConclusao = repetivel && dataEstaNoFuturo(atividade.data)
            ? "Concluir antecipadamente"
            : repetivel ? "Concluir hoje" : "Concluir";
        const podeReabrir = atividade.status === "Cancelada"
            || concluidaHoje
            || atividade.status === "Concluída";
        const rotuloReabrir = atividade.status === "Cancelada"
            ? "Reabrir"
            : repetivel ? "Desmarcar hoje" : "Reabrir";
        const detalhes = escapar(atividade.exibirDetalhes()).replaceAll("\n", "<br>");

        return `
            <article class="atividade">
                <h3>${escapar(atividade.titulo)}</h3>
                <p>${escapar(atividade.descricao)}</p>
                <div class="dados-atividade">
                    <span class="etiqueta">${tipoAtividade}</span>
                    <span class="etiqueta ${statusClasse}">${statusExibido}</span>
                    <span>Data: ${formatarData(atividade.data)}</span>
                    <span>Horário: ${escapar(atividade.horario)}</span>
                    <span>Prioridade: ${nomesPrioridade[atividade.prioridade]}</span>
                </div>
                <details>
                    <summary>Ver detalhes</summary>
                    <p>${detalhes}</p>
                </details>
                <div class="acoes">
                    <button data-acao="editar" data-id="${atividade.id}">Editar</button>
                    <button data-acao="concluir" data-id="${atividade.id}" ${podeConcluir ? "" : "disabled"}>${rotuloConclusao}</button>
                    <button class="cancelar" data-acao="cancelar" data-id="${atividade.id}" ${atividade.status !== "Pendente" ? "disabled" : ""}>Cancelar</button>
                    <button data-acao="reabrir" data-id="${atividade.id}" ${podeReabrir ? "" : "disabled"}>${rotuloReabrir}</button>
                    <button class="remover" data-acao="remover" data-id="${atividade.id}">Remover</button>
                </div>
            </article>`;
    }).join("");
}

tipo.addEventListener("change", atualizarCampos);
Object.entries(abasCategorias).forEach(([categoria, aba]) => {
    aba.addEventListener("click", () => {
        categoriaSelecionada = categoria;
        renderizarAtividades();
    });
});
busca.addEventListener("input", renderizarAtividades);
filtro.addEventListener("change", renderizarAtividades);

formulario.addEventListener("submit", evento => {
    evento.preventDefault();

    try {
        if (atividadeEmEdicao) {
            atualizarAtividadeEditada(atividadeEmEdicao);
            salvarAtividades();
            encerrarEdicao();
            renderizarAtividades();
            mostrarMensagem("Atividade atualizada.", "sucesso");
            return;
        }

        const atividade = criarAtividade();
        gerenciador.adicionarAtividade(atividade);
        proximoId++;
        salvarAtividades();
        formulario.reset();
        atualizarCampos();
        renderizarAtividades();
        mostrarMensagem("Atividade cadastrada.", "sucesso");
    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
});

cancelarEdicao.addEventListener("click", () => {
    encerrarEdicao();
    mostrarMensagem("Edição cancelada.", "sucesso");
});

lista.addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;

    const atividade = gerenciador.buscarAtividade(Number(botao.dataset.id));
    if (!atividade) return;

    try {
        if (botao.dataset.acao === "editar") {
            iniciarEdicao(atividade);
            return;
        } else if (botao.dataset.acao === "concluir") {
            atividade.concluir();
            if (atividade instanceof Habito || atividade instanceof AtividadeRecorrente) {
                atividade.status = "Concluída";
                criarProximaOcorrencia(atividade);
            }
        } else if (botao.dataset.acao === "cancelar") {
            atividade.cancelar();
        } else if (botao.dataset.acao === "reabrir") {
            if (atividade.status === "Cancelada") {
                atividade.reabrir();
            } else if (atividade instanceof Habito || atividade instanceof AtividadeRecorrente) {
                atividade.reabrirHoje();
                removerProximaOcorrencia(atividade);
            } else {
                atividade.reabrir();
            }
        } else if (botao.dataset.acao === "remover") {
            gerenciador.removerAtividade(atividade.id);
        }
        salvarAtividades();
        renderizarAtividades();
    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
});

carregarAtividades();
atualizarCampos();
renderizarAtividades();
