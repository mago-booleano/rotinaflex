/**
 * Modelo abstrato comum a todos os tipos de atividade.
 * Centraliza dados, estados e validações compartilhados pelo projeto.
 */
import { Prioridade } from "./prioridade.js";
import { Status } from "./status.js";
// Associação legível entre cada nível de prioridade e seu texto exibido ao usuário.
const nomesPrioridade = {
    [Prioridade.BAIXA]: "Baixa",
    [Prioridade.MEDIA]: "Média",
    [Prioridade.ALTA]: "Alta",
};
export class Atividade {
    // Identificador único da atividade.
    id;
    // Título curto usado para identificar a atividade.
    titulo;
    // Informações adicionais sobre a atividade.
    descricao;
    // Data base da atividade.
    data;
    // Horário previsto no formato HH:MM.
    horario;
    // Grau de importância da atividade.
    prioridade;
    // Estado interno da atividade, protegido contra atribuições externas diretas.
    statusAtividade;
    // Histórico das conclusões realizadas, inclusive em atividades repetíveis.
    historicoConclusoes = [];
    // Inicializa os dados comuns e valida os valores fornecidos.
    constructor(id, titulo, descricao, data, horario, prioridade = Prioridade.MEDIA) {
        if (!Number.isInteger(id) || id <= 0)
            throw new Error("O identificador deve ser um número inteiro positivo.");
        if (!titulo.trim())
            throw new Error("O título não pode ficar vazio.");
        if (Number.isNaN(data.getTime()))
            throw new Error("A data informada é inválida.");
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario))
            throw new Error("Horário inválido. Use o formato HH:MM.");
        this.id = id;
        this.titulo = titulo.trim();
        this.descricao = descricao.trim();
        this.data = data;
        this.horario = horario;
        this.prioridade = prioridade;
        this.statusAtividade = Status.PENDENTE;
    }
    // Permite consultar o estado atual sem permitir alteração direta.
    get status() { return this.statusAtividade; }
    // Marca a atividade como concluída, quando seu estado permite.
    concluir() {
        if (this.status === Status.CANCELADA) {
            throw new Error("Uma atividade cancelada não pode ser concluída.");
        }
        this.statusAtividade = Status.CONCLUIDA;
        this.historicoConclusoes.push(new Date());
    }
    // Marca a atividade como cancelada, quando seu estado permite.
    cancelar() {
        if (this.status === Status.CONCLUIDA) {
            throw new Error("Uma atividade concluída não pode ser cancelada.");
        }
        this.statusAtividade = Status.CANCELADA;
    }
    // Retorna uma atividade concluída ao estado pendente.
    reabrir() {
        if (this.statusAtividade === Status.CONCLUIDA
            || this.statusAtividade === Status.CANCELADA) {
            this.statusAtividade = Status.PENDENTE;
            const hoje = new Date();
            this.historicoConclusoes = this.historicoConclusoes.filter(data => data.getFullYear() !== hoje.getFullYear()
                || data.getMonth() !== hoje.getMonth()
                || data.getDate() !== hoje.getDate());
        }
    }
    // Monta as informações comuns utilizadas pelas subclasses na apresentação dos dados.
    detalhesComuns() {
        return [
            `ID: ${this.id}`,
            `Título: ${this.titulo}`,
            `Descrição: ${this.descricao || "(sem descrição)"}`,
            `Data: ${formatarData(this.data)}`,
            `Horário: ${this.horario}`,
            `Prioridade: ${nomesPrioridade[this.prioridade]}`,
            `Status: ${this.statusAtividade}`
        ].join("\n");
    }
}
// Converte uma data no formato DD/MM/AAAA em um objeto Date válido.
export function criarData(dataTexto) {
    const correspondencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataTexto.trim());
    if (!correspondencia)
        throw new Error("Data inválida. Use o formato DD/MM/AAAA.");
    const dia = Number(correspondencia[1]);
    const mes = Number(correspondencia[2]) - 1;
    const ano = Number(correspondencia[3]);
    const data = new Date(ano, mes, dia);
    if (data.getFullYear() !== ano ||
        data.getMonth() !== mes ||
        data.getDate() !== dia) {
        throw new Error("Data inválida.");
    }
    return data;
}
// Converte um objeto Date para o formato utilizado pela aplicação.
export function formatarData(data) {
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
}
// Compara ano, mês e dia de duas datas, ignorando o horário.
export function mesmaData(a, b) {
    return a.getFullYear() === b.getFullYear()
        && a.getMonth() === b.getMonth()
        && a.getDate() === b.getDate();
}
//# sourceMappingURL=atividade.js.map