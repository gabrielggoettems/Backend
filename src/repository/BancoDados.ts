import { bancoDados } from "../database/pool";

export interface IRepository<T, K extends keyof T & string> {
  buscarTodos(): Promise<T[]>;
  buscarPorId(id: number): Promise<T | null>;
  salvar(dados: Omit<T, K>): Promise<T>;
  atualizar(id: number, dados: Partial<Omit<T, K>>): Promise<T | null>;
  deletar(id: number): Promise<boolean>;
}
export abstract class BancoDados<T, K extends keyof T & string>
  implements IRepository<T, K>
{

  protected constructor(
    protected readonly tabela: string,
    private readonly Id: K,
    private readonly colunasGravaveis: readonly Exclude<keyof T & string, K>[],
  ) {}

  async buscarTodos(): Promise<T[]> {
    return this.executarSql<T>(`SELECT * FROM ${this.tabela}`);
  }

  async buscarPorId(id: number): Promise<T | null> {
    const resultado = await this.executarSqlUnico<T>(
      `SELECT * FROM ${this.tabela} WHERE ${this.Id} = $1`,
      [id],
    );
    return resultado;
  }

  async salvar(dados: Omit<T, K>): Promise<T> {
    const colunas = this.colunasGravaveis.filter(
      (coluna) => dados[coluna] !== undefined,
    );
    if (colunas.length === 0) {
      throw new Error("Informe os dados para salvar.");
    }

    const parametros = colunas.map((_, indice) => `$${indice + 1}`);
    const registro = await this.executarSqlUnico(
      `INSERT INTO ${this.tabela} (${colunas.join(", ")})
       VALUES (${parametros.join(", ")})
       RETURNING *`,
      colunas.map((coluna) => dados[coluna]),
    );
    if (registro === null) {
      throw new Error("O INSERT não retornou o registro criado.");
    }
    return registro;
  }

  async atualizar(id: number, dados: Partial<Omit<T, K>>): Promise<T | null> {
    const colunas = this.colunasGravaveis.filter(
      (coluna) => dados[coluna] !== undefined,
    );
    if (colunas.length === 0) {
      return this.buscarPorId(id);
    }

    const campos = colunas.map((coluna, indice) => `${coluna} = $${indice + 1}`);
    const valores = colunas.map((coluna) => dados[coluna]);
    return this.executarSqlUnico(
      `UPDATE ${this.tabela}
       SET ${campos.join(", ")}
       WHERE ${this.Id} = $${valores.length + 1}
       RETURNING *`,
      [...valores, id],
    );
  }

  async deletar(id: number): Promise<boolean> {
    const resultado = await bancoDados.query(
      `DELETE FROM ${this.tabela} WHERE ${this.Id} = $1`,
      [id],
    );
    return (resultado.rowCount ?? 0) > 0;
  }

  protected async executarSql<R = T>(
    sql: string,
    params: unknown[] = [],
  ): Promise<R[]> {
    const { rows } = await bancoDados.query(sql, params);
    return rows as R[];
  }

  protected async executarSqlUnico<R = T>(
    sql: string,
    params: unknown[] = [],
  ): Promise<R | null> {
    const rows = await this.executarSql<R>(sql, params);
    return rows[0] ?? null;
  }
}
