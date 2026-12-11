import type { Album, DadosAlbum } from "../types/album";
import { api } from "./api";

export async function listarAlbuns(artistaId?: number): Promise<Album[]> {
    const resposta = await api.get<Album[]>("Albuns", { params: artistaId ? { artistaId } : {} });
    return resposta.data;
}

export async function buscarAlbumId(id: number): Promise<Album> {
    const resposta = await api.get<Album>(`Albuns/${id}`);
    return resposta.data;
}

export async function cadastrarAlbum(dados: DadosAlbum): Promise<Album> {
    const resposta = await api.post<Album>("Albuns", dados);
    return resposta.data;
}

export async function editarAlbum(id: number, dados: DadosAlbum): Promise<void> {
    await api.put(`Albuns/${id}`, dados);
}

export async function excluirAlbum(id: number): Promise<void> {
    await api.delete(`Albuns/${id}`);
}
