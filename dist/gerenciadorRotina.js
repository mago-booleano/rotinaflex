/**
 * Gerencia a coleção de atividades cadastradas no sistema.
 * Reúne operações de cadastro, remoção, busca e filtragem.
 */
import { mesmaData } from "./atividade.js";
import { Status } from "./status.js";
export class GerenciadorRotina {
    // Lista armazenada durante a execução da aplicação.
    atividades;
    // Prepara o gerenciador com uma coleção vazia de atividades.
    constructor() {
        this.atividades = [];
    }
    // Adiciona uma atividade, impedindo IDs repetidos.
    adicionarAtividade(atividade) {
        if (this.buscarAtividade(atividade.id)) {
            throw new Error("Já existe uma atividade com esse ID.");
        }
        this.atividades.push(atividade);
    }
    // Remove uma atividade pelo ID e informa se a remoção ocorreu.
    removerAtividade(id) {
        const indice = this.atividades.findIndex(atividade => atividade.id === id);
        if (indice === -1)
            return false;
        this.atividades.splice(indice, 1);
        return true;
    }
    // Retorna uma cópia da lista completa de atividades.
    listarAtividades() {
        return [...this.atividades];
    }
    // Busca e retorna uma atividade pelo identificador.
    buscarAtividade(id) {
        return this.atividades.find(atividade => atividade.id === id);
    }
    // Retorna apenas as atividades que ainda estão pendentes.
    listarPendentes() {
        return this.atividades.filter(atividade => atividade.status === Status.PENDENTE);
    }
    // Retorna as atividades previstas para uma data, exceto as canceladas.
    listarAtividadesDoDia(data) {
        return this.atividades.filter(atividade => atividade.status !== Status.CANCELADA &&
            mesmaData(atividade.data, data));
    }
    // Retorna o histórico de atividades concluídas.
    listarConcluidas() {
        return this.atividades.filter(atividade => atividade.status === Status.CONCLUIDA);
    }
}
//# sourceMappingURL=gerenciadorRotina.js.map