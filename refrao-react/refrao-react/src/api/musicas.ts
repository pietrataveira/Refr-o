import type { DadosMusica, Musica, RespostaMusicas } from "../types/musica";
import { api } from "./api";

export interface FiltrosMusica {
    busca?: string;      // título ou artista
    titulo?: string;
    artista?: string;
    artistaId?: number;
    albumId?: number;
    generoId?: number;
}

export async function listarMusicas(
    pagina: number = 1,
    tamanhoPagina: number = 100,
    filtros: FiltrosMusica = {}
): Promise<RespostaMusicas> {
    // params: o axios monta a URL, ex.: Musicas?pagina=1&tamanhoPagina=100&busca=dua
    const resposta = await api.get<RespostaMusicas>("Musicas", {
        params: { pagina, tamanhoPagina, ...filtros }
    });
    return resposta.data;
}

export async function buscarMusicaId(id: number): Promise<Musica> {
    const resposta = await api.get<Musica>(`Musicas/${id}`);
    return resposta.data;
}

export async function cadastrarMusica(dados: DadosMusica): Promise<Musica> {
    const resposta = await api.post<Musica>("Musicas", dados);
    return resposta.data;
}

export async function editarMusica(id: number, dados: DadosMusica): Promise<void> {
    await api.put(`Musicas/${id}`, dados);
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musicas/${id}`);
}
