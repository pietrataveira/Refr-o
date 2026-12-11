import { isAxiosError } from "axios";

// Converte segundos em m:ss (ex.: 200 -> "3:20")
export function formatarDuracao(segundos: number) {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return `${minutos}:${String(resto).padStart(2, "0")}`;
}

// Converte "m:ss" (ou só segundos) em número de segundos. Retorna NaN se for inválido.
export function duracaoParaSegundos(texto: string) {
    const valor = texto.trim();
    const partes = valor.split(":");

    if (partes.length === 2 && /^\d+$/.test(partes[0]) && /^\d{1,2}$/.test(partes[1])) {
        const segundos = Number(partes[1]);
        return segundos < 60 ? Number(partes[0]) * 60 + segundos : NaN;
    }

    return /^\d+$/.test(valor) ? Number(valor) : NaN;
}

// Converte a data do formato AAAA-MM-DD para DD/MM/AAAA
export function formatarData(data: string) {
    const partes = data.substring(0, 10).split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

const meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// Ex.: "2021-05-21" -> "21 de maio de 2021"
export function formatarDataLonga(data: string) {
    const [ano, mes, dia] = data.substring(0, 10).split("-").map(Number);
    return `${dia} de ${meses[mes - 1]} de ${ano}`;
}

export const CAPA_PADRAO = "/img/capas/padrao.svg";
export const ARTISTA_PADRAO = "/img/artistas/padrao.svg";

// O banco guarda caminhos como "img/capas/sour.svg" (pasta public do React) ou URLs completas
export function urlImagem(caminho: string | null | undefined, padrao = CAPA_PADRAO) {
    if (!caminho) return padrao;
    if (/^https?:\/\//i.test(caminho)) return caminho;
    return caminho.startsWith("/") ? caminho : `/${caminho}`;
}

// Lê a mensagem de erro que a API devolve (texto simples ou validação do ASP.NET)
export function mensagemErro(erro: unknown, padrao = "Não foi possível concluir a operação.") {
    if (isAxiosError(erro)) {
        if (!erro.response) return "Não foi possível conectar à API. Verifique se ela está rodando.";

        const dados = erro.response.data;

        if (typeof dados === "string" && dados.trim()) return dados;

        if (dados && typeof dados === "object") {
            const corpo = dados as { errors?: Record<string, string[]>; title?: string; detail?: string };
            if (corpo.errors) return Object.values(corpo.errors).flat().join(" ");
            if (corpo.detail) return corpo.detail;
            if (corpo.title) return corpo.title;
        }

        if (erro.response.status === 401) return "Sua sessão expirou. Entre novamente.";
        if (erro.response.status === 403) return "Você não tem permissão para esta ação.";
        if (erro.response.status === 404) return "Registro não encontrado.";
    }

    return padrao;
}
