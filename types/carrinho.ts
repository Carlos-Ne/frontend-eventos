export type ItemDoCarrinho = {
  id: number; // id da linha (itemCarrinhoId)
  item_id: number;
  quantidade: number;
  selecionado: boolean;
  item: {
    evento_id: number;
    nome: string;
    preco: number;
    categoria: string;
    qualidade: string;
    quantidade_disponivel: number;
    status: string;
    imagem_url: string | null;
  };
};

export type Carrinho = {
  token: string;
  evento_id: number | null;
  total_selecionado: number;
  quantidade_selecionada: number;
  avisos: string[];
  itens: ItemDoCarrinho[];
};
