import type { RespostaLogin } from "../types/auth";
import type { usuario } from "../types/usuario";
import { api } from "./api";

export async function fazerLogin(email: string, senha: string): Promise<RespostaLogin> {
    const resposta = await api.post<RespostaLogin>("Auth/login", { email, senha });
    return resposta.data;
}

// Cadastro público: a API sempre cria o usuário com perfil "Usuario"
export async function registrar(nome: string, email: string, senha: string, confirmacaoSenha: string): Promise<usuario> {
    const resposta = await api.post<usuario>("Auth/registrar", { nome, email, senha, confirmacaoSenha });
    return resposta.data;
}

export async function buscarPerfil(): Promise<usuario> {
    const resposta = await api.get<usuario>("Auth/perfil");
    return resposta.data;
}
