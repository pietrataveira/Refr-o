import type { DadosMusica } from "./musica";

export type StatusSugestao = "Pendente" | "Aprovada" | "Recusada";

export interface Sugestao {
    id: number;
    usuarioId: number;
    usuarioNome: string;
    titulo: string;
    artistaNome: string;
    albumNome: string | null;
    observacao: string | null;
    status: StatusSugestao;
    respostaAdmin: string | null;
    musicaId: number | null;
    dataCriacao: string;
    dataResposta: string | null;
}

export interface DadosSugestao {
    titulo: string;
    artistaNome: string;
    albumNome: string | null;
    observacao: string | null;
}

export interface DadosAprovacao {
    musica: DadosMusica;
    resposta: string | null;
}
