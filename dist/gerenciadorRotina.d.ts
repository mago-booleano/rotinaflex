/**
 * Gerencia a coleção de atividades cadastradas no sistema.
 * Reúne operações de cadastro, remoção, busca e filtragem.
 */
import { Atividade } from "./atividade.js";
export declare class GerenciadorRotina {
    atividades: Atividade[];
    constructor();
    adicionarAtividade(atividade: Atividade): void;
    removerAtividade(id: number): boolean;
    listarAtividades(): Atividade[];
    buscarAtividade(id: number): Atividade | undefined;
    listarPendentes(): Atividade[];
    listarAtividadesDoDia(data: Date): Atividade[];
    listarConcluidas(): Atividade[];
}
//# sourceMappingURL=gerenciadorRotina.d.ts.map