import type { usuario } from "../types/usuario";
import { api } from "./api";

export interface DadosNovoUsuario {
    nome: string;
    email: string;
    senha: string;
    perfil: usuario["perfil"];
}

export interface DadosEdicaoUsuario {
    nome: string;
    email: string;
    senhaAtual?: string | null;   // obrigatória quando o próprio usuário troca a senha
    novaSenha?: string | null;
    perfil?: usuario["perfil"];    // somente administrador
    ativo?: boolean;               // somente administrador
}

export async function listarUsuarios(): Promise<usuario[]> {
    const resposta = await api.get<usuario[]>("Usuarios");
    return resposta.data;
}

export async function buscarUsuarioPorId(id: number): Promise<usuario> {
    const resposta = await api.get<usuario>(`Usuarios/${id}`);
    return resposta.data;
}

export async function cadastrarUsuario(dados: DadosNovoUsuario): Promise<usuario> {
    const resposta = await api.post<usuario>("Usuarios", dados);
    return resposta.data;
}

export async function editarUsuario(id: number, dados: DadosEdicaoUsuario): Promise<void> {
    await api.put(`Usuarios/${id}`, dados);
}

// Na API do Refrão! o DELETE desativa a conta (o registro continua no banco)
export async function desativarUsuario(id: number): Promise<void> {
    await api.delete(`Usuarios/${id}`);
}
