/**
 * Representa uma atividade que se repete conforme uma frequência definida.
 */
import { Atividade } from "./atividade.js";
export class AtividadeRecorrente extends Atividade {
    // Frequência de repetição: diária, semanal, mensal ou em dias personalizados.
    frequencia;
    // Última data em que a atividade deve ocorrer.
    dataFinal;
    // Inicializa os dados comuns e específicos da atividade recorrente.
    constructor(id, titulo, descricao, data, horario, prioridade, frequencia, dataFinal) {
        super(id, titulo, descricao, data, horario, prioridade);
        this.frequencia = frequencia;
        this.dataFinal = dataFinal;
    }
    // Calcula a próxima ocorrência sem ultrapassar a data final.
    calcularProximaData() {
        const proxima = new Date(this.data);
        const frequencia = this.frequencia.toLowerCase();
        if (frequencia === "diaria" || frequencia === "diário" || frequencia === "diaria") {
            proxima.setDate(proxima.getDate() + 1);
        }
        else if (frequencia === "semanal") {
            proxima.setDate(proxima.getDate() + 7);
        }
        else if (frequencia === "mensal") {
            proxima.setMonth(proxima.getMonth() + 1);
        }
        else {
            const dias = Number(frequencia.match(/\d+/)?.[0]);
            proxima.setDate(proxima.getDate() + (dias > 0 ? dias : 7));
        }
        if (proxima > this.dataFinal)
            return new Date(this.dataFinal);
        return proxima;
    }
    estaDisponivelHoje() {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const inicio = new Date(this.data);
        inicio.setHours(0, 0, 0, 0);
        const fim = new Date(this.dataFinal);
        fim.setHours(0, 0, 0, 0);
        if (hoje < inicio || hoje > fim)
            return false;
        const diferencaDias = Math.round((hoje.getTime() - inicio.getTime()) / 86400000);
        if (this.frequencia.toLowerCase() === "diaria")
            return true;
        if (this.frequencia.toLowerCase() === "semanal")
            return diferencaDias % 7 === 0;
        if (this.frequencia.toLowerCase() === "mensal")
            return hoje.getDate() === inicio.getDate();
        return true;
    }
    foiConcluidaHoje() {
        const hoje = new Date();
        return this.historicoConclusoes.some(data => data.getFullYear() === hoje.getFullYear()
            && data.getMonth() === hoje.getMonth()
            && data.getDate() === hoje.getDate());
    }
    concluirHoje() {
        if (!this.estaDisponivelHoje())
            throw new Error("Esta atividade recorrente não está prevista para hoje.");
        if (this.foiConcluidaHoje())
            throw new Error("Esta atividade recorrente já foi concluída hoje.");
        this.historicoConclusoes.push(new Date());
    }
    desmarcarHoje() {
        const hoje = new Date();
        this.historicoConclusoes = this.historicoConclusoes.filter(data => data.getFullYear() !== hoje.getFullYear()
            || data.getMonth() !== hoje.getMonth()
            || data.getDate() !== hoje.getDate());
    }
    // Apresenta os dados comuns e as informações específicas da recorrência.
    exibirDetalhes() {
        return `${this.detalhesComuns()}\nFrequência: ${this.frequencia}\nData final: ${formatarData(this.dataFinal)}\nPróxima data: ${formatarData(this.calcularProximaData())}\nTipo: Atividade recorrente`;
    }
}
// Formata datas desta classe no padrão brasileiro DD/MM/AAAA.
function formatarData(data) {
    return `${String(data.getDate()).padStart(2, "0")}/${String(data.getMonth() + 1).padStart(2, "0")}/${data.getFullYear()}`;
}
//# sourceMappingURL=atividadeRecorrente.js.map