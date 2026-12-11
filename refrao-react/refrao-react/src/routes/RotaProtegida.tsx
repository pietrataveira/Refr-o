import { Navigate, Outlet } from "react-router-dom";
import { obterUsuario, sessaoValida } from "../services/sessaoService";
import type { usuario } from "../types/usuario";

interface Props {
    perfilPermitido?: usuario["perfil"];
}

// Componente responsável por proteger rotas que exigem autenticação
function RotaProtegida({ perfilPermitido }: Props) {

    // Sem sessão válida (token + data de expiração), volta para o login
    if (!sessaoValida()) {
        return <Navigate to="/" replace />;
    }

    const usuario = obterUsuario();

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    // Rota exclusiva de um perfil (ex.: Administrador): os demais voltam para a home
    // A API também bloqueia com 403, aqui é só para não mostrar a tela
    if (perfilPermitido && usuario.perfil !== perfilPermitido) {
        return <Navigate to="/home" replace />;
    }

    // Outlet: exibe a página filha quando o acesso é permitido
    return <Outlet />;
}

export default RotaProtegida;
