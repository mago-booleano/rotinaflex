/**
 * Gerencia a coleção de atividades cadastradas no sistema.
 * Reúne operações de cadastro, remoção, busca e filtragem.
 */
import { Atividade, mesmaData } from "./atividade.js";
import { Status } from "./status.js";

export class GerenciadorRotina {
    // Lista armazenada durante a execução da aplicação.
    public atividades: Atividade[];

    // Prepara o gerenciador com uma coleção vazia de atividades.
    constructor() {
        this.atividades = [];
    }

    // Adiciona uma atividade, impedindo IDs repetidos.
    public adicionarAtividade(atividade: Atividade): void {
        if (this.buscarAtividade(atividade.id)) {
            throw new Error("Já existe uma atividade com esse ID.");
        }
        this.atividades.push(atividade);
    }

    // Remove uma atividade pelo ID e informa se a remoção ocorreu.
    public removerAtividade(id: number): boolean {
        const indice = this.atividades.findIndex(atividade => atividade.id === id);
        if (indice === -1) return false;
        this.atividades.splice(indice, 1);
        return true;
    }

    // Retorna uma cópia da lista completa de atividades.
    public listarAtividades(): Atividade[] {
        return [...this.atividades];
    }

    // Busca e retorna uma atividade pelo identificador.
    public buscarAtividade(id: number): Atividade | undefined {
        return this.atividades.find(atividade => atividade.id === id);
    }

    // Retorna apenas as atividades que ainda estão pendentes.
    public listarPendentes(): Atividade[] {
        return this.atividades.filter(atividade => atividade.status === Status.PENDENTE);
    }

    // Retorna as atividades previstas para uma data, exceto as canceladas.
    public listarAtividadesDoDia(data: Date): Atividade[] {
        return this.atividades.filter(atividade =>
            atividade.status !== Status.CANCELADA &&
            mesmaData(atividade.data, data)
        );
    }

    // Retorna o histórico de atividades concluídas.
    public listarConcluidas(): Atividade[] {
        return this.atividades.filter(atividade =>
            atividade.status === Status.CONCLUIDA
        );
    }
}