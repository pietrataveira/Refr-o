import { NavLink } from "react-router-dom";
import logo from "../assets/logo-refrao.svg";
import { obterUsuario } from "../services/sessaoService";

// NavLink marca o link da página atual com a classe "ativo"
const classeLink = ({ isActive }: { isActive: boolean }) => (isActive ? "ativo" : "");

function MenuLateral() {

    const usuario = obterUsuario();
    const ehAdmin = usuario?.perfil === "Administrador";

    return (
        <aside className="menu-lateral">
            <div className="logo-menu">
                <img src={logo} alt="" />
                <span>Refrão<em>!</em></span>
            </div>

            <nav className="menu-navegacao">
                <NavLink to="/home" className={classeLink}>
                    <i className="fa-solid fa-house"></i>
                    <span>Início</span>
                </NavLink>

                <NavLink to="/musicas" className={classeLink}>
                    <i className="fa-solid fa-music"></i>
                    <span>Músicas</span>
                </NavLink>

                <NavLink to="/artistas" className={classeLink}>
                    <i className="fa-solid fa-microphone"></i>
                    <span>Artistas</span>
                </NavLink>

                <NavLink to="/albuns" className={classeLink}>
                    <i className="fa-solid fa-compact-disc"></i>
                    <span>Álbuns</span>
                </NavLink>

                <NavLink to="/sugerir" className={classeLink}>
                    <i className="fa-solid fa-lightbulb"></i>
                    <span>Sugerir música</span>
                </NavLink>

                {/* Links exibidos somente para administradores */}
                {ehAdmin && (
                    <>
                        <p className="titulo-menu">Administração</p>

                        <NavLink to="/painel" className={classeLink}>
                            <i className="fa-solid fa-chart-simple"></i>
                            <span>Painel</span>
                        </NavLink>

                        <NavLink to="/generos" className={classeLink}>
                            <i className="fa-solid fa-tags"></i>
                            <span>Gêneros</span>
                        </NavLink>

                        <NavLink to="/usuarios" className={classeLink}>
                            <i className="fa-solid fa-users"></i>
                            <span>Usuários</span>
                        </NavLink>

                        <NavLink to="/sugestoes" className={classeLink}>
                            <i className="fa-solid fa-inbox"></i>
                            <span>Sugestões</span>
                        </NavLink>
                    </>
                )}
            </nav>
        </aside>
    );
}

export default MenuLateral;
