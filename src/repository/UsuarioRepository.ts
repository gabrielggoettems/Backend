import { bancoDados } from "../database/pool";
import { IUsuario } from "../model/iUsuario";

export class UsuarioRepository {
  async validarNomeUsuario(nome: string): Promise<boolean> {
    const { rows } = await bancoDados.query(
      "select 1 from tb_usuario where nome = $1;",
      [nome],
    );

    return rows.length > 0;
  }
  async salvar(dados: IUsuario): Promise<number> {
    const retorno = await bancoDados.query(
      `insert into tb_usuario
       (tx_nome, tx_email, tx_senha, tx_telefone, dt_datanascimento, cd_tipousuario)
      values ($1, $2, $3, $4, $5, $6)
      returning cd_usuario;`,
      [
        dados.tx_nome,
        dados.tx_email,
        dados.tx_senha,
        dados.tx_telefone,
        dados.dt_datanascimento,
        dados.cd_tipousuario,
      ],
    );

    return retorno.rows[0].cd_usuario;
  }

  async atualizar(id: number, dados: Partial<Omit<IUsuario, "id_usuario">>): Promise<boolean> {
    const colunas: Record<string, unknown> = {
      tx_nome: dados.tx_nome,
      tx_email: dados.tx_email,
      tx_senha: dados.tx_senha,
      tx_telefone: dados.tx_telefone,
      dt_datanascimento: dados.dt_datanascimento,
      cd_tipousuario: dados.cd_tipousuario,
    };
    const atualizacoes = Object.entries(colunas).filter(([, valor]) => valor !== undefined);
    if (atualizacoes.length === 0) return false;

    const campos = atualizacoes
      .map(([coluna], indice) => `${coluna} = $${indice + 1}`)
      .join(", ");
    const valores = atualizacoes.map(([, valor]) => valor);
    valores.push(id);
    const resultado = await bancoDados.query(
      `update tb_usuario set ${campos} where cd_usuario = $${valores.length};`,
      valores,
    );

    return (resultado.rowCount ?? 0) > 0;
  }

  async deletar(id: number): Promise<boolean> {
    const resultado = await bancoDados.query(
      "delete from tb_usuario where id_usuario = $1;",
      [id],
    );

    return (resultado.rowCount ?? 0) > 0;
  }
}
