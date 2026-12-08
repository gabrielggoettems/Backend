import { IUsuario } from "../model/iUsuario";
import { BancoDados } from "./BancoDados";

export class UsuarioRepository extends BancoDados<IUsuario, "cd_usuario"> {
  constructor() {
    super("tb_usuario", "cd_usuario", [
      "tx_nome",
      "tx_email",
      "tx_senha",
      "tx_telefone",
      "dt_datanascimento",
      "cd_tipousuario",
    ]);
  }

  async validarNomeUsuario(nome: string): Promise<boolean> {
    const rows = await this.executarSql(
      "select 1 from tb_usuario where tx_nome = $1;",
      [nome],
    );

    return rows.length > 0;
  }
}
