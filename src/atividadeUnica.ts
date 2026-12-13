/**
 * Representa uma atividade que possui uma data específica e um prazo.
 */
import { Atividade } from "./atividade.js";
import { Prioridade } from "./prioridade.js";

export class AtividadeUnica extends Atividade {
    // Data limite para a realização da atividade.
    public prazo: Date;

    // Inicializa uma atividade única e encaminha os dados comuns à superclasse.
    constructor(
        id: number,
        titulo: string,
        descricao: string,
        data: Date,
        horario: string,
        prioridade: Prioridade,
        prazo: Date
    ) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.prazo = prazo;
    }

    // Apresenta os dados comuns e as informações específicas da atividade única.
    public override exibirDetalhes(): string {
        return `${this.detalhesComuns()}\nPrazo: ${formatarData(this.prazo)}\nTipo: Atividade única`;
    }
}

// Formata a data do prazo no padrão brasileiro DD/MM/AAAA.
function formatarData(data: Date): string {
    return `${String(data.getDate()).padStart(2, "0")}/${String(data.getMonth() + 1).padStart(2, "0")}/${data.getFullYear()}`;
}