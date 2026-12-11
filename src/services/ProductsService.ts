import { bancoDados } from "../database/pool";
import { ProdutoInterface } from "../interfaces/Products";

const SELECT_PRODUTOS = `
  select p.id_produto as codigo, p.tx_nome as nome, c.tx_nome as categoria,
         p.tx_marca as marca, p.nr_preco as valor, p.nr_estoque as estoque,
         p.tx_imagem as imagem, p.tx_detalhes as detalhes
    from tb_produto_catalogo p
    left join tb_categoria c on c.id_categoria = p.cd_categoria`;

export class ProdutoService {
  async buscarTodosProdutos() {
    const { rows } = await bancoDados.query(`${SELECT_PRODUTOS} order by p.tx_nome;`);
    return rows;
  }

  async buscarProdutosPorNome(pesquisa: string) {
    const { rows } = await bancoDados.query(
      `${SELECT_PRODUTOS} where p.tx_nome ilike $1 order by p.tx_nome;`,
      [`%${pesquisa}%`],
    );
    return rows;
  }

  async salvar(produto: ProdutoInterface) {
    const categoriaExistente = await bancoDados.query<{ id_categoria: number }>(
      `select id_categoria from tb_categoria where lower(tx_nome) = lower($1) order by id_categoria limit 1;`,
      [produto.categoria],
    );
    const idCategoria = categoriaExistente.rows[0]?.id_categoria ??
      (await bancoDados.query<{ id_categoria: number }>(
        `insert into tb_categoria (tx_nome) values ($1) returning id_categoria;`,
        [produto.categoria],
      )).rows[0].id_categoria;

    const { rows } = await bancoDados.query(
      `insert into tb_produto_catalogo
         (id_produto, tx_nome, tx_marca, nr_preco, nr_estoque, tx_imagem, tx_detalhes, cd_categoria)
       values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       returning id_produto as codigo, tx_nome as nome, tx_marca as marca,
                 nr_preco as valor, nr_estoque as estoque, tx_imagem as imagem,
                 tx_detalhes as detalhes, cd_categoria as "categoriaId";`,
      [produto.id, produto.nome, produto.marca ?? produto.Marca, produto.price,
        produto.estoque ?? 0, produto.imagem ?? produto.img ?? null,
        JSON.stringify(produto.detalhes ?? {}), idCategoria],
    );
    return rows[0];
  }

  async criarProduto(produto: ProdutoInterface) {
    return this.salvar(produto);
  }

  async atualizar(codigo: string, dados: Partial<Omit<ProdutoInterface, "id">>) {
    const campos: string[] = [];
    const valores: unknown[] = [];
    const adicionar = (coluna: string, valor: unknown) => {
      valores.push(valor);
      campos.push(`${coluna} = $${valores.length}`);
    };

    if (dados.nome !== undefined) adicionar("tx_nome", dados.nome);
    if (dados.marca !== undefined || dados.Marca !== undefined) adicionar("tx_marca", dados.marca ?? dados.Marca);
    if (dados.price !== undefined) adicionar("nr_preco", dados.price);
    if (dados.estoque !== undefined) adicionar("nr_estoque", dados.estoque);
    if (dados.imagem !== undefined || dados.img !== undefined) adicionar("tx_imagem", dados.imagem ?? dados.img);
    if (dados.detalhes !== undefined) adicionar("tx_detalhes", JSON.stringify(dados.detalhes));

    if (dados.categoria !== undefined) {
      const categoriaExistente = await bancoDados.query<{ id_categoria: number }>(
        `select id_categoria from tb_categoria where lower(tx_nome) = lower($1) order by id_categoria limit 1;`,
        [dados.categoria],
      );
      const idCategoria = categoriaExistente.rows[0]?.id_categoria ??
        (await bancoDados.query<{ id_categoria: number }>(
          `insert into tb_categoria (tx_nome) values ($1) returning id_categoria;`,
          [dados.categoria],
        )).rows[0].id_categoria;
      adicionar("cd_categoria", idCategoria);
    }
    if (campos.length === 0) return null;

    valores.push(codigo);
    const { rows } = await bancoDados.query(
      `update tb_produto_catalogo set ${campos.join(", ")} where id_produto = $${valores.length}
       returning id_produto as codigo, tx_nome as nome, tx_marca as marca,
                 nr_preco as valor, nr_estoque as estoque, tx_imagem as imagem,
                 tx_detalhes as detalhes, cd_categoria as "categoriaId";`,
      valores,
    );
    return rows[0] ?? null;
  }

  async removerProduto(codigo: string) {
    const resultado = await bancoDados.query(
      "delete from tb_produto_catalogo where id_produto = $1;",
      [codigo],
    );
    return (resultado.rowCount ?? 0) > 0;
  }
}
