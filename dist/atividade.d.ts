/**
 * Modelo abstrato comum a todos os tipos de atividade.
 * Centraliza dados, estados e validações compartilhados pelo projeto.
 */
import { Prioridade } from "./prioridade.js";
import { Status } from "./status.js";
export declare abstract class Atividade {
    readonly id: number;
    titulo: string;
    descricao: string;
    data: Date;
    horario: string;
    prioridade: Prioridade;
    private statusAtividade;
    historicoConclusoes: Date[];
    constructor(id: number, titulo: string, descricao: string, data: Date, horario: string, prioridade?: Prioridade);
    get status(): Status;
    concluir(): void;
    cancelar(): void;
    reabrir(): void;
    abstract exibirDetalhes(): string;
    protected detalhesComuns(): string;
}
export declare function criarData(dataTexto: string): Date;
export declare function formatarData(data: Date): string;
export declare function mesmaData(a: Date, b: Date): boolean;
//# sourceMappingURL=atividade.d.ts.map