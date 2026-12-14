/**
 * Representa um hábito pessoal e acompanha sua sequência de execuções.
 */
import { Atividade } from "./atividade.js";
import { Prioridade } from "./prioridade.js";

export class Habito extends Atividade {
    // Quantidade definida para a realização diária do hábito.
    public metaDiaria: number;
    // Quantidade de dias consecutivos já registrados.
    public sequencia: number;
    // Datas em que o hábito foi concluído.

    // Inicializa os dados comuns e valida a meta diária informada.
    constructor(
        id: number,
        titulo: string,
        descricao: string,
        data: Date,
        horario: string,
        prioridade: Prioridade,
        metaDiaria: number,
        sequencia: number = 0
    ) {
        super(id, titulo, descricao, data, horario, prioridade);
        if (!Number.isInteger(metaDiaria) || metaDiaria <= 0) {
            throw new Error("A meta diária deve ser um número inteiro maior que zero.");
        }
        this.metaDiaria = metaDiaria;
        this.sequencia = Math.max(0, sequencia);
    }

    // Incrementa a sequência quando o hábito recebe uma execução.
    public registrarExecucao(): void {
        this.sequencia++;
    }

    public estaDisponivelHoje(): boolean {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const inicio = new Date(this.data);
        inicio.setHours(0, 0, 0, 0);
        return hoje >= inicio;
    }

    public foiConcluidoHoje(): boolean {
        const hoje = new Date();
        return this.historicoConclusoes.some(data =>
            data.getFullYear() === hoje.getFullYear()
            && data.getMonth() === hoje.getMonth()
            && data.getDate() === hoje.getDate()
        );
    }

    public concluirHoje(): void {
        if (!this.estaDisponivelHoje())
            throw new Error("Este hábito ainda não está disponível.");
        if (this.foiConcluidoHoje())
            throw new Error("Este hábito já foi concluído hoje.");
        this.registrarExecucao();
        this.historicoConclusoes.push(new Date());
    }

    public desmarcarHoje(): void {
        const hoje = new Date();
        const concluidoHoje = this.foiConcluidoHoje();
        this.historicoConclusoes = this.historicoConclusoes.filter(data =>
            data.getFullYear() !== hoje.getFullYear()
            || data.getMonth() !== hoje.getMonth()
            || data.getDate() !== hoje.getDate()
        );
        if (concluidoHoje && this.sequencia > 0) this.sequencia--;
    }

    // Apresenta os dados comuns e as informações específicas do hábito.
    public override exibirDetalhes(): string {
        return `${this.detalhesComuns()}\nMeta diária: ${this.metaDiaria}\nSequência: ${this.sequencia} dia(s)\nTipo: Hábito`;
    }
}
