import { bancoDados } from "../database/pool";
import { ProdutoInterface } from "../interfaces/Products";

export class ProdutoService {
  async buscarTodosProdutos() {
    const { rows } = await bancoDados.query(
      `select cd_produto as codigo, tx_nome as nome, tx_categoria as categoria,
              tx_marca as marca, nr_preco as valor, nr_estoque as estoque,
              tx_imagem as imagem, tx_detalhes as detalhes
       from tb_produto_catalogo order by tx_nome;`,
    );
    return rows;
  }

  async buscarProdutosPorNome(pesquisa: string) {
    const { rows } = await bancoDados.query(
      `select cd_produto as codigo, tx_nome as nome, tx_categoria as categoria,
              tx_marca as marca, nr_preco as valor, nr_estoque as estoque,
              tx_imagem as imagem, tx_detalhes as detalhes
       from tb_produto_catalogo where tx_nome ilike $1 order by tx_nome;`,
      [`%${pesquisa}%`],
    );
    return rows;
  }

  async salvar(produto: ProdutoInterface) {
    const { rows } = await bancoDados.query(
      `insert into tb_produto_catalogo
        (cd_produto, tx_nome, tx_categoria, tx_marca, nr_preco, nr_estoque, tx_imagem, tx_detalhes)
       values ($1, $2, $3, $4, $5, $6, $7, $8)
       returning cd_produto as codigo, tx_nome as nome, tx_categoria as categoria,
                 tx_marca as marca, nr_preco as valor, nr_estoque as estoque,
                 tx_imagem as imagem, tx_detalhes as detalhes;`,
      [produto.id, produto.nome, produto.categoria, produto.marca, produto.price,
        produto.estoque ?? 0, produto.imagem ?? null, JSON.stringify(produto.detalhes ?? {})],
    );
    return rows[0];
  }

  async criarProduto(produto: ProdutoInterface) {
    return this.salvar(produto);
  }

  async atualizar(codigo: string, dados: Partial<Omit<ProdutoInterface, "id">>) {
    const colunas: Record<string, unknown> = {
      tx_nome: dados.nome,
      tx_categoria: dados.categoria,
      tx_marca: dados.marca ?? dados.Marca,
      nr_preco: dados.price,
      nr_estoque: dados.estoque,
      tx_imagem: dados.imagem ?? dados.img,
      tx_detalhes: dados.detalhes === undefined ? undefined : JSON.stringify(dados.detalhes),
    };
    const atualizacoes = Object.entries(colunas).filter(([, valor]) => valor !== undefined);
    if (atualizacoes.length === 0) return null;

    const campos = atualizacoes
      .map(([coluna], indice) => `${coluna} = $${indice + 1}`)
      .join(", ");
    const valores = atualizacoes.map(([, valor]) => valor);
    valores.push(codigo);
    const { rows } = await bancoDados.query(
      `update tb_produto_catalogo set ${campos} where cd_produto = $${valores.length}
       returning cd_produto as codigo, tx_nome as nome, tx_categoria as categoria,
                 tx_marca as marca, nr_preco as valor, nr_estoque as estoque,
                 tx_imagem as imagem, tx_detalhes as detalhes;`,
      valores,
    );
    return rows[0] ?? null;
  }

  async removerProduto(codigo: string) {
    const resultado = await bancoDados.query(
      "delete from tb_produto_catalogo where cd_produto = $1;",
      [codigo],
    );
    return (resultado.rowCount ?? 0) > 0;
  }
}
