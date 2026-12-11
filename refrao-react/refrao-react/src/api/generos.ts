import type { Genero } from "../types/genero";
import { api } from "./api";

export async function listarGeneros(): Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Generos");
    return resposta.data;
}

export async function cadastrarGenero(nome: string, descricao: string | null): Promise<Genero> {
    const resposta = await api.post<Genero>("Generos", { nome, descricao });
    return resposta.data;
}

export async function editarGenero(id: number, nome: string, descricao: string | null): Promise<void> {
    await api.put(`Generos/${id}`, { nome, descricao });
}

export async function excluirGenero(id: number): Promise<void> {
    await api.delete(`Generos/${id}`);
}
