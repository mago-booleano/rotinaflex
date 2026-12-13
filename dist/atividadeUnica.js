/**
 * Representa uma atividade que possui uma data específica e um prazo.
 */
import { Atividade } from "./atividade.js";
export class AtividadeUnica extends Atividade {
    // Data limite para a realização da atividade.
    prazo;
    // Inicializa uma atividade única e encaminha os dados comuns à superclasse.
    constructor(id, titulo, descricao, data, horario, prioridade, prazo) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.prazo = prazo;
    }
    // Apresenta os dados comuns e as informações específicas da atividade única.
    exibirDetalhes() {
        return `${this.detalhesComuns()}\nPrazo: ${formatarData(this.prazo)}\nTipo: Atividade única`;
    }
}
// Formata a data do prazo no padrão brasileiro DD/MM/AAAA.
function formatarData(data) {
    return `${String(data.getDate()).padStart(2, "0")}/${String(data.getMonth() + 1).padStart(2, "0")}/${data.getFullYear()}`;
}
//# sourceMappingURL=atividadeUnica.js.map