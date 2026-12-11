import { bancoDados } from "../database/pool";
import { IUser } from "../interfaces/User";

export interface NovoUsuario {
  nome: string;
  email: string;
  senhaHash: string;
  telefone: string;
  dataNascimento: string;
  cdTipoUsuario: number;
}

export async function buscaUsuarioPorNome(
  nome: string,
): Promise<(IUser & { tipo_usuario?: string | null }) | undefined> {
  const { rows } = await bancoDados.query<IUser>(
    `select u.id_usuario as cd_usuario, u.tx_nome, u.tx_senha, t.tx_tipo as tipo_usuario
       from tb_usuario u
       left join tb_tipousuario t on t.id_tipousuario = u.cd_tipousuario
      where u.tx_nome = $1;`,
    [nome],
  );

  return rows[0];
}

export async function buscaCodigoTipoUsuarioComum(): Promise<number | undefined> {
  const { rows } = await bancoDados.query<{ id_tipousuario: number }>(
    `select id_tipousuario
       from tb_tipousuario
      where lower(trim(tx_tipo)) in ('usuario', 'usuário', 'user', 'cliente', 'customer', 'regular')
      order by id_tipousuario
      limit 1;`,
  );

  return rows[0]?.id_tipousuario;
}

export async function buscaUsuarioPorEmail(
  email: string,
): Promise<{ cd_usuario: number } | undefined> {
  const { rows } = await bancoDados.query(
    "select id_usuario as cd_usuario from tb_usuario where tx_email = $1;",
    [email],
  );

  return rows[0];
}

export async function buscaUsuarioPorCodigo(
  codigo: number,
): Promise<{ cd_usuario: number } | undefined> {
  const { rows } = await bancoDados.query(
    "select id_usuario as cd_usuario from tb_usuario where id_usuario = $1;",
    [codigo],
  );

  return rows[0];
}

export async function cadastraUsuario(dados: NovoUsuario): Promise<number> {
  const { rows } = await bancoDados.query(
    `insert into tb_usuario
       (tx_nome, tx_email, tx_senha, tx_telefone, dt_datanascimento, cd_tipousuario)
     values ($1, $2, $3, $4, $5, $6)
     returning id_usuario as cd_usuario;`,
    [
      dados.nome,
      dados.email,
      dados.senhaHash,
      dados.telefone,
      dados.dataNascimento,
      dados.cdTipoUsuario,
    ],
  );

  return rows[0].cd_usuario;
}
