import { bancoDados } from "../database/pool";

export interface IRepository<T> {
  buscarTodos(): Promise<T[]>;
  buscarPorId(id: number): Promise<T | null>;
  salvar(dados: Omit<T, "id">): Promise<T>;
  atualizar(id: number, dados: Partial<Omit<T, "id">>): Promise<T | null>;
  deletar(id: number): Promise<boolean>;
}

export abstract class BancoDados<T> implements IRepository<T> {
  protected constructor(
    protected readonly tabela: string,
    private readonly Id: string = `id_${tabela}`,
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

   abstract salvar(dados: Omit<T, "id">): Promise<T>;
  
  
  abstract atualizar(
    id: number,
    dados: Partial<Omit<T, "id">>,
  ): Promise<T | null>;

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
