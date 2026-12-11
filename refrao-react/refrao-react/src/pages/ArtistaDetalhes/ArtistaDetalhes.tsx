import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./ArtistaDetalhes.css";

import LayoutPagina from "../../components/LayoutPagina";
import CardMusica from "../../components/CardMusica";
import BlocoAlbum from "../../components/BlocoAlbum";
import type { ArtistaDetalhe } from "../../types/artista";
import { buscarArtistaId } from "../../api/artistas";
import { ARTISTA_PADRAO, mensagemErro, urlImagem } from "../../utils/formatacao";

function ArtistaDetalhes() {

    const { id } = useParams();
    const [artista, setArtista] = useState<ArtistaDetalhe | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        const idArtista = Number(id);

        async function carregarArtista() {
            setCarregando(true);
            setErro("");
            try {
                setArtista(await buscarArtistaId(idArtista));
            } catch (falha) {
                console.error("Erro ao carregar artista:", falha);
                setErro(mensagemErro(falha, "Não foi possível carregar o artista."));
            } finally {
                setCarregando(false);
            }
        }

        if (Number.isInteger(idArtista) && idArtista > 0) {
            carregarArtista();
        } else {
            setErro("Artista inválido.");
            setCarregando(false);
        }
    }, [id]);

    return (
        <LayoutPagina titulo="Artista" subtitulo="Biografia, álbuns e músicas cadastradas.">

            {carregando && <p className="mensagem">Carregando artista...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            {!carregando && artista && (
                <>
                    <section className="perfil-artista">
                        <img src={urlImagem(artista.imagemUrl, ARTISTA_PADRAO)} alt={artista.nome}
                            onError={(e) => { e.currentTarget.src = ARTISTA_PADRAO; }} />
                        <div>
                            <h1>{artista.nome}</h1>
                            <span className="etiqueta rosa">{artista.nacionalidade}</span>
                            <p>{artista.biografia ?? "Sem biografia cadastrada."}</p>
                            <span className="etiqueta cinza">{artista.albuns.length} álbuns • {artista.musicas.length} músicas</span>
                        </div>
                    </section>

                    <section className="secao">
                        <div className="titulo-secao"><h2>Músicas cadastradas</h2></div>
                        {artista.musicas.length === 0 && <p className="mensagem">Nenhuma música deste artista ainda.</p>}
                        <div className="grade-musicas">
                            {artista.musicas.map((musica) => <CardMusica key={musica.id} musica={musica} />)}
                        </div>
                    </section>

                    <section className="secao">
                        <div className="titulo-secao"><h2>Álbuns</h2></div>
                        {artista.albuns.length === 0 && <p className="mensagem">Nenhum álbum deste artista ainda.</p>}
                        <div className="lista-albuns">
                            {artista.albuns.map((album) => <BlocoAlbum key={album.id} album={album} />)}
                        </div>
                    </section>
                </>
            )}
        </LayoutPagina>
    );
}

export default ArtistaDetalhes;
