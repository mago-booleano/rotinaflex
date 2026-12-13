/**
 * Representa uma atividade que possui uma data específica e um prazo.
 */
import { Atividade } from "./atividade.js";
import { Prioridade } from "./prioridade.js";
export declare class AtividadeUnica extends Atividade {
    prazo: Date;
    constructor(id: number, titulo: string, descricao: string, data: Date, horario: string, prioridade: Prioridade, prazo: Date);
    exibirDetalhes(): string;
}
//# sourceMappingURL=atividadeUnica.d.ts.map