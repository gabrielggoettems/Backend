export interface ProdutoInterface {
    id: string;
    nome: string;
    categoria: string;
    Marca?: string;
    marca?: string;
    price: number;
    estoque?: number;
    imagem?: string | null;
    img?: string | null;
    detalhes: {
        [key: string]: string | number;
    };
}
