import type { ArtistaDetalhe, ArtistaResumo, DadosArtista } from "../types/artista";
import { api } from "./api";

export async function listarArtistas(busca: string = ""): Promise<ArtistaResumo[]> {
    const resposta = await api.get<ArtistaResumo[]>("Artistas", { params: busca ? { busca } : {} });
    return resposta.data;
}

export async function buscarArtistaId(id: number): Promise<ArtistaDetalhe> {
    const resposta = await api.get<ArtistaDetalhe>(`Artistas/${id}`);
    return resposta.data;
}

export async function cadastrarArtista(dados: DadosArtista): Promise<ArtistaDetalhe> {
    const resposta = await api.post<ArtistaDetalhe>("Artistas", dados);
    return resposta.data;
}

export async function editarArtista(id: number, dados: DadosArtista): Promise<void> {
    await api.put(`Artistas/${id}`, dados);
}

export async function excluirArtista(id: number): Promise<void> {
    await api.delete(`Artistas/${id}`);
}
