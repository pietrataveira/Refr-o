import type { Comentario } from "../types/comentario";
import { api } from "./api";

export async function listarComentarios(musicaId: number): Promise<Comentario[]> {
    const resposta = await api.get<Comentario[]>("Comentarios", { params: { musicaId } });
    return resposta.data;
}

export async function comentar(musicaId: number, texto: string): Promise<Comentario> {
    const resposta = await api.post<Comentario>("Comentarios", { musicaId, texto });
    return resposta.data;
}

export async function editarComentario(id: number, texto: string): Promise<void> {
    await api.put(`Comentarios/${id}`, { texto });
}

export async function excluirComentario(id: number): Promise<void> {
    await api.delete(`Comentarios/${id}`);
}
