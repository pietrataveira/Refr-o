import { useState, type FormEvent, type ReactNode } from "react";
import type { ArtistaResumo } from "../types/artista";
import type { Album } from "../types/album";
import type { Genero } from "../types/genero";
import type { DadosMusica } from "../types/musica";
import { duracaoParaSegundos, formatarDuracao } from "../utils/formatacao";

// Valores iniciais do formulário (edição ou aprovação de sugestão)
export interface ValoresMusica {
    titulo?: string;
    artistaId?: number | null;
    albumId?: number | null;
    generoId?: number | null;
    duracao?: number | null;
    dataLancamento?: string;
    capaUrl?: string | null;
    descricao?: string | null;
    inicioRefrao?: number | null;
    linkLetra?: string | null;
}

interface Props {
    iniciais?: ValoresMusica;
    artistas: ArtistaResumo[];
    albuns: Album[];
    generos: Genero[];
    textoBotao: string;
    aoSalvar: (dados: DadosMusica) => Promise<void>;
    aoCancelar?: () => void;
    // campos extras abaixo do formulário (ex.: resposta da aprovação de sugestão)
    extras?: ReactNode;
}

// Formulário de cadastro/edição de música, usado na página Músicas e na aprovação de sugestões
function FormularioMusica({ iniciais = {}, artistas, albuns, generos, textoBotao, aoSalvar, aoCancelar, extras }: Props) {

    const [titulo, setTitulo] = useState(iniciais.titulo ?? "");
    const [artistaId, setArtistaId] = useState(iniciais.artistaId ? String(iniciais.artistaId) : "");
    const [albumId, setAlbumId] = useState(iniciais.albumId ? String(iniciais.albumId) : "");
    const [generoId, setGeneroId] = useState(iniciais.generoId ? String(iniciais.generoId) : "");
    const [duracao, setDuracao] = useState(iniciais.duracao ? formatarDuracao(iniciais.duracao) : "");
    const [dataLancamento, setDataLancamento] = useState(iniciais.dataLancamento?.substring(0, 10) ?? "");
    const [capaUrl, setCapaUrl] = useState(iniciais.capaUrl ?? "");
    const [inicioRefrao, setInicioRefrao] = useState(
        iniciais.inicioRefrao !== null && iniciais.inicioRefrao !== undefined ? formatarDuracao(iniciais.inicioRefrao) : "");
    const [linkLetra, setLinkLetra] = useState(iniciais.linkLetra ?? "");
    const [descricao, setDescricao] = useState(iniciais.descricao ?? "");

    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    // O álbum só pode ser do artista escolhido
    const albunsDoArtista = albuns.filter((album) => album.artistaId === Number(artistaId));

    function trocarArtista(valor: string) {
        setArtistaId(valor);
        setAlbumId("");
    }

    // Ao escolher um álbum, sugere a data dele se a data estiver vazia
    function trocarAlbum(valor: string) {
        setAlbumId(valor);
        const album = albuns.find((a) => a.id === Number(valor));
        if (album && !dataLancamento) setDataLancamento(album.dataLancamento.substring(0, 10));
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        const segundos = duracaoParaSegundos(duracao);
        const inicio = inicioRefrao.trim() ? duracaoParaSegundos(inicioRefrao) : null;

        // Validações antes de enviar para a API (a API valida de novo)
        if (!titulo.trim()) return setErro("A música precisa de um título.");
        if (!artistaId) return setErro("Escolha o artista.");
        if (!generoId) return setErro("Escolha o gênero.");
        if (!(segundos > 0 && segundos <= 3600)) return setErro("Duração inválida. Use o formato m:ss (ex.: 3:25).");
        if (!dataLancamento) return setErro("Informe a data de lançamento.");
        if (inicio !== null && !(inicio >= 0 && inicio < segundos)) return setErro("O início do refrão precisa estar no formato m:ss e antes do fim da música.");
        if (linkLetra.trim() && !/^https?:\/\/\S+\.\S+/.test(linkLetra.trim())) return setErro("O link da letra precisa começar com http:// ou https://.");

        setSalvando(true);
        try {
            await aoSalvar({
                titulo: titulo.trim(),
                artistaId: Number(artistaId),
                albumId: albumId ? Number(albumId) : null,
                generoId: Number(generoId),
                duracao: segundos,
                dataLancamento,
                capaUrl: capaUrl.trim() || null,
                descricao: descricao.trim() || null,
                inicioRefrao: inicio,
                linkLetra: linkLetra.trim() || null
            });
        } catch (falha) {
            // a página que usa o formulário mostra a mensagem da API
            setErro(falha instanceof Error ? falha.message : "Não foi possível salvar a música.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <form className="formulario" onSubmit={salvar} noValidate>
            <div className="grade-formulario">
                <div className="campo-formulario inteiro">
                    <label htmlFor="titulo">Título *</label>
                    <input id="titulo" type="text" maxLength={150} placeholder="Digite o título da música"
                        value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="artista">Artista *</label>
                    <select id="artista" value={artistaId} onChange={(e) => trocarArtista(e.target.value)}>
                        <option value="">Selecione...</option>
                        {artistas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                    </select>
                </div>

                <div className="campo-formulario">
                    <label htmlFor="album">Álbum</label>
                    <select id="album" value={albumId} onChange={(e) => trocarAlbum(e.target.value)} disabled={!artistaId}>
                        <option value="">Sem álbum (single)</option>
                        {albunsDoArtista.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                    </select>
                </div>

                <div className="campo-formulario">
                    <label htmlFor="genero">Gênero *</label>
                    <select id="genero" value={generoId} onChange={(e) => setGeneroId(e.target.value)}>
                        <option value="">Selecione...</option>
                        {generos.map((g) => <option key={g.id} value={g.id}>{g.nome}</option>)}
                    </select>
                </div>

                <div className="campo-formulario">
                    <label htmlFor="duracao">Duração (m:ss) *</label>
                    <input id="duracao" type="text" placeholder="3:25"
                        value={duracao} onChange={(e) => setDuracao(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="data">Data de lançamento *</label>
                    <input id="data" type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} />
                </div>

                <div className="campo-formulario">
                    <label htmlFor="inicio">Início do refrão (m:ss)</label>
                    <input id="inicio" type="text" placeholder="0:45"
                        value={inicioRefrao} onChange={(e) => setInicioRefrao(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="letra">Link da letra (site licenciado)</label>
                    <input id="letra" type="url" maxLength={500} placeholder="https://www.letras.mus.br/..."
                        value={linkLetra} onChange={(e) => setLinkLetra(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="capa">Capa (URL, opcional)</label>
                    <input id="capa" type="text" maxLength={500} placeholder="Se ficar vazio, usa a capa do álbum"
                        value={capaUrl} onChange={(e) => setCapaUrl(e.target.value)} />
                </div>

                <div className="campo-formulario inteiro">
                    <label htmlFor="descricao">Descrição</label>
                    <textarea id="descricao" maxLength={1000} rows={3}
                        value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                </div>
            </div>

            {extras}

            {erro && <p className="alerta erro">{erro}</p>}

            <div className="botoes-formulario">
                {aoCancelar && (
                    <button type="button" className="botao-escuro" onClick={aoCancelar}>Cancelar</button>
                )}
                <button type="submit" className="botao-rosa" disabled={salvando}>
                    <i className="fa-solid fa-floppy-disk"></i>
                    {salvando ? "Salvando..." : textoBotao}
                </button>
            </div>
        </form>
    );
}

export default FormularioMusica;
