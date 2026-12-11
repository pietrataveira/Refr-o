import type { DadosAprovacao, DadosSugestao, StatusSugestao, Sugestao } from "../types/sugestao";
import { api } from "./api";

// Todas as sugestões (somente administrador)
export async function listarSugestoes(status?: StatusSugestao): Promise<Sugestao[]> {
    const resposta = await api.get<Sugestao[]>("Sugestoes", { params: status ? { status } : {} });
    return resposta.data;
}

// Sugestões do usuário logado
export async function listarMinhasSugestoes(): Promise<Sugestao[]> {
    const resposta = await api.get<Sugestao[]>("Sugestoes/minhas");
    return resposta.data;
}

export async function enviarSugestao(dados: DadosSugestao): Promise<Sugestao> {
    const resposta = await api.post<Sugestao>("Sugestoes", dados);
    return resposta.data;
}

// Aprova: a API cadastra a música e marca a sugestão como aprovada
export async function aprovarSugestao(id: number, dados: DadosAprovacao): Promise<void> {
    await api.post(`Sugestoes/${id}/aprovar`, dados);
}

export async function recusarSugestao(id: number, resposta: string): Promise<void> {
    await api.post(`Sugestoes/${id}/recusar`, { resposta });
}

export async function excluirSugestao(id: number): Promise<void> {
    await api.delete(`Sugestoes/${id}`);
}
