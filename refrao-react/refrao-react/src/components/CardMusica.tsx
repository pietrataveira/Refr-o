import { Link } from "react-router-dom";
import type { Musica } from "../types/musica";
import { CAPA_PADRAO, formatarDuracao, urlImagem } from "../utils/formatacao";

interface Props {
    musica: Musica;
}

function CardMusica({ musica }: Props) {
    return (
        <article className="card-musica">
            <Link to={`/musicas/${musica.id}`}>
                <div className="capa">
                    <img
                        src={urlImagem(musica.capaUrl || musica.albumCapaUrl)}
                        alt={`Capa de ${musica.albumNome ?? musica.titulo}`}
                        onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }}
                    />
                    <span className="play"><i className="fa-solid fa-play"></i></span>
                </div>

                <h3>{musica.titulo}</h3>
                <p className="artista">{musica.artistaNome}</p>
                <p className="album">{musica.albumNome ?? "Single"}</p>

                <div className="rodape-card">
                    <span className="etiqueta">{musica.generoNome}</span>
                    <span>{formatarDuracao(musica.duracao)}</span>
                </div>
            </Link>
        </article>
    );
}

export default CardMusica;
