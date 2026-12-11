import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Painel.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { Dashboard } from "../../types/dashboard";
import { buscarDashboard } from "../../api/dashboard";
import { mensagemErro } from "../../utils/formatacao";

// Painel administrativo: totais do catálogo e atalhos para o gerenciamento
function Painel() {

    const [dados, setDados] = useState<Dashboard | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        buscarDashboard()
            .then(setDados)
            .catch((falha) => setErro(mensagemErro(falha, "Não foi possível carregar o painel.")));
    }, []);

    const cartoes = dados ? [
        { rotulo: "Músicas", valor: dados.musicas, icone: "fa-music", link: "/musicas" },
        { rotulo: "Artistas", valor: dados.artistas, icone: "fa-microphone", link: "/artistas" },
        { rotulo: "Álbuns", valor: dados.albuns, icone: "fa-compact-disc", link: "/albuns" },
        { rotulo: "Gêneros", valor: dados.generos, icone: "fa-tags", link: "/generos" },
        { rotulo: `Usuários (${dados.usuariosAtivos} ativos)`, valor: dados.usuarios, icone: "fa-users", link: "/usuarios" },
        { rotulo: "Sugestões pendentes", valor: dados.sugestoesPendentes, icone: "fa-inbox", link: "/sugestoes" }
    ] : [];

    return (
        <LayoutPagina titulo="Painel administrativo" subtitulo="Visão geral do catálogo e acesso ao gerenciamento.">
            {erro && <p className="mensagem erro">{erro}</p>}
            {!dados && !erro && <p className="mensagem">Carregando painel...</p>}

            <div className="grade-painel">
                {cartoes.map((cartao) => (
                    <Link to={cartao.link} className="cartao-painel" key={cartao.rotulo}>
                        <i className={`fa-solid ${cartao.icone}`}></i>
                        <strong>{cartao.valor}</strong>
                        <span>{cartao.rotulo}</span>
                    </Link>
                ))}
            </div>

            <section className="secao caixa atalhos">
                <h2>Gerenciar</h2>
                <div className="botoes-formulario esquerda">
                    <Link to="/musicas" className="botao-rosa"><i className="fa-solid fa-plus"></i> Cadastrar música</Link>
                    <Link to="/artistas" className="botao-escuro"><i className="fa-solid fa-microphone"></i> Artistas</Link>
                    <Link to="/albuns" className="botao-escuro"><i className="fa-solid fa-compact-disc"></i> Álbuns</Link>
                    <Link to="/generos" className="botao-escuro"><i className="fa-solid fa-tags"></i> Gêneros</Link>
                    <Link to="/usuarios" className="botao-escuro"><i className="fa-solid fa-users"></i> Usuários</Link>
                    <Link to="/sugestoes" className="botao-escuro"><i className="fa-solid fa-inbox"></i> Sugestões</Link>
                </div>
            </section>
        </LayoutPagina>
    );
}

export default Painel;
