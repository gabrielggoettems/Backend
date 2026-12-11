import { Router } from "express";

import {
  getListarProdutos,
  criarProduto,
  atualizarProduto,
  deletarProduto,
} from "../controllers/ProductsController";
import { middleware, middlewareAdmin } from "../middleware/middleware";

const router = Router();

router.get("/produtos", middleware, getListarProdutos);
router.post("/saveProdutos", middlewareAdmin, criarProduto);
router.put("/produtos/:codigo", middlewareAdmin, atualizarProduto);
router.delete("/produtos", middlewareAdmin, deletarProduto);
router.delete("/produtos/:codigo", middlewareAdmin, deletarProduto);

export default router;
