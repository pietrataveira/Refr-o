import type { Album } from "./album";
import type { Musica } from "./musica";

export interface ArtistaResumo {
    id: number;
    nome: string;
    biografia: string | null;
    nacionalidade: string;
    imagemUrl: string | null;
    totalAlbuns: number;
    totalMusicas: number;
}

export interface ArtistaDetalhe {
    id: number;
    nome: string;
    biografia: string | null;
    nacionalidade: string;
    imagemUrl: string | null;
    albuns: Album[];
    musicas: Musica[];
}

export interface DadosArtista {
    nome: string;
    nacionalidade: string;
    biografia: string | null;
    imagemUrl: string | null;
}
