import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Album } from "../types/album";
import { CAPA_PADRAO, formatarDataLonga, formatarDuracao, urlImagem } from "../utils/formatacao";

interface Props {
    album: Album;
    acoes?: ReactNode;   // botões de editar/excluir (administrador)
}

// Álbum com capa, artista, data e a relação de músicas
function BlocoAlbum({ album, acoes }: Props) {
    return (
        <article className="bloco-album" id={`album-${album.id}`}>
            <img src={urlImagem(album.capaUrl)} alt={`Capa de ${album.nome}`}
                onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />

            <div>
                <div className="topo-album">
                    <div>
                        <h2>{album.nome}</h2>
                        <Link to={`/artistas/${album.artistaId}`}>{album.artistaNome}</Link>
                    </div>
                    {acoes}
                </div>

                <div className="etiquetas">
                    <span className="etiqueta">{formatarDataLonga(album.dataLancamento)}</span>
                    <span className="etiqueta cinza">{album.totalMusicas} {album.totalMusicas === 1 ? "música" : "músicas"} no catálogo</span>
                </div>

                {album.descricao && <p className="texto-suave">{album.descricao}</p>}

                {album.musicas.length > 0 ? (
                    <ol className="faixas">
                        {album.musicas.map((faixa) => (
                            <li key={faixa.id}>
                                <Link to={`/musicas/${faixa.id}`}>
                                    <i className="fa-solid fa-music"></i>
                                    <span>{faixa.titulo}</span>
                                    <small>{formatarDuracao(faixa.duracao)}</small>
                                </Link>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="texto-fraco">Nenhuma música cadastrada neste álbum.</p>
                )}
            </div>
        </article>
    );
}

export default BlocoAlbum;
