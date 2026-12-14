/**
 * Modelo abstrato comum a todos os tipos de atividade.
 * Centraliza dados, estados e validações compartilhados pelo projeto.
 */
import { Prioridade } from "./prioridade.js";
import { Status } from "./status.js";

// Associação legível entre cada nível de prioridade e seu texto exibido ao usuário.
const nomesPrioridade: Record<Prioridade, string> = {
    [Prioridade.BAIXA]: "Baixa",
    [Prioridade.MEDIA]: "Média",
    [Prioridade.ALTA]: "Alta",
};

export abstract class Atividade {
    // Identificador único da atividade.
    public readonly id: number;
    // Título curto usado para identificar a atividade.
    public titulo: string;
    // Informações adicionais sobre a atividade.
    public descricao: string;
    // Data base da atividade.
    public data: Date;
    // Horário previsto no formato HH:MM.
    public horario: string;
    // Grau de importância da atividade.
    public prioridade: Prioridade;
    // Estado interno da atividade, protegido contra atribuições externas diretas.
    private statusAtividade: Status;
    // Histórico das conclusões realizadas, inclusive em atividades repetíveis.
    public historicoConclusoes: Date[] = [];

    // Inicializa os dados comuns e valida os valores fornecidos.
    constructor(
        id: number,
        titulo: string,
        descricao: string,
        data: Date,
        horario: string,
        prioridade: Prioridade = Prioridade.MEDIA
    ) {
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
    public get status(): Status { return this.statusAtividade; }

    // Marca a atividade como concluída, quando seu estado permite.
    public concluir(): void {
        if (this.status === Status.CANCELADA) {
            throw new Error("Uma atividade cancelada não pode ser concluída.");
        }
        this.statusAtividade = Status.CONCLUIDA;
        this.historicoConclusoes.push(new Date());
    }

    // Marca a atividade como cancelada, quando seu estado permite.
    public cancelar(): void {
        if (this.status === Status.CONCLUIDA) {
            throw new Error("Uma atividade concluída não pode ser cancelada.");
        }
        this.statusAtividade = Status.CANCELADA;
    }

    // Retorna uma atividade concluída ao estado pendente.
    public reabrir(): void {
        if (
            this.statusAtividade === Status.CONCLUIDA
            || this.statusAtividade === Status.CANCELADA
        ) {
            this.statusAtividade = Status.PENDENTE;
            const hoje = new Date();
            this.historicoConclusoes = this.historicoConclusoes.filter(data =>
                data.getFullYear() !== hoje.getFullYear()
                || data.getMonth() !== hoje.getMonth()
                || data.getDate() !== hoje.getDate()
            );
        }
    }

    // Cada classe filha deve fornecer sua própria representação detalhada.
    public abstract exibirDetalhes(): string;

    // Monta as informações comuns utilizadas pelas subclasses na apresentação dos dados.
    protected detalhesComuns(): string {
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
export function criarData(dataTexto: string): Date {
    const correspondencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataTexto.trim());
    if (!correspondencia) throw new Error("Data inválida. Use o formato DD/MM/AAAA.");

    const dia = Number(correspondencia[1]);
    const mes = Number(correspondencia[2]) - 1;
    const ano = Number(correspondencia[3]);
    const data = new Date(ano, mes, dia);

    if (
        data.getFullYear() !== ano ||
        data.getMonth() !== mes ||
        data.getDate() !== dia
    ) {
        throw new Error("Data inválida.");
    }
    return data;
}

// Converte um objeto Date para o formato utilizado pela aplicação.
export function formatarData(data: Date): string {
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
}

// Compara ano, mês e dia de duas datas, ignorando o horário.
export function mesmaData(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear()
        && a.getMonth() === b.getMonth()
        && a.getDate() === b.getDate();
}
