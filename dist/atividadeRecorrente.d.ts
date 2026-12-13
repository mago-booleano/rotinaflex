/**
 * Representa uma atividade que se repete conforme uma frequência definida.
 */
import { Atividade } from "./atividade.js";
import { Prioridade } from "./prioridade.js";
export declare class AtividadeRecorrente extends Atividade {
    frequencia: string;
    dataFinal: Date;
    constructor(id: number, titulo: string, descricao: string, data: Date, horario: string, prioridade: Prioridade, frequencia: string, dataFinal: Date);
    calcularProximaData(): Date;
    estaDisponivelHoje(): boolean;
    foiConcluidaHoje(): boolean;
    concluirHoje(): void;
    desmarcarHoje(): void;
    exibirDetalhes(): string;
}
//# sourceMappingURL=atividadeRecorrente.d.ts.map