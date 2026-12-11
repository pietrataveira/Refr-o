// Formato do usuário devolvido pela API (UsuarioRespostaDTO)
export interface usuario {
    id: number;
    nome: string;
    email: string;
    perfil: "Administrador" | "Usuario";
    dataCadastro: string;
    ativo: boolean;
}
