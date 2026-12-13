/**
 * Representa um hábito pessoal e acompanha sua sequência de execuções.
 */
import { Atividade } from "./atividade.js";
import { Prioridade } from "./prioridade.js";
export declare class Habito extends Atividade {
    metaDiaria: number;
    sequencia: number;
    constructor(id: number, titulo: string, descricao: string, data: Date, horario: string, prioridade: Prioridade, metaDiaria: number, sequencia?: number);
    registrarExecucao(): void;
    estaDisponivelHoje(): boolean;
    foiConcluidoHoje(): boolean;
    concluirHoje(): void;
    desmarcarHoje(): void;
    exibirDetalhes(): string;
}
//# sourceMappingURL=habito.d.ts.map