export interface Faixa {
    id: number;
    titulo: string;
    duracao: number;
    generoNome: string;
}

export interface Album {
    id: number;
    nome: string;
    dataLancamento: string;
    capaUrl: string | null;
    descricao: string | null;
    artistaId: number;
    artistaNome: string;
    totalMusicas: number;
    musicas: Faixa[];
}

export interface DadosAlbum {
    nome: string;
    artistaId: number;
    dataLancamento: string;
    capaUrl: string | null;
    descricao: string | null;
}
