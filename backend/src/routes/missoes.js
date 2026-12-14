import { Router } from "express";
import { validar } from "../middlewares/validar.js";
import { paramsIdSchema } from "../schemas/comum.js";
import { criarMissaoSchema, statusMissaoSchema } from "../schemas/missao.js";
import {
  listarMissoes,
  criarMissao,
  atualizarStatusMissao,
  excluirMissao,
} from "../handlers/missoes.js";

const router = Router();

router.get("/", listarMissoes);
router.post("/", validar(criarMissaoSchema, "body"), criarMissao);
router.patch(
  "/:id",
  validar(paramsIdSchema, "params"),
  validar(statusMissaoSchema, "body"),
  atualizarStatusMissao
);
router.delete("/:id", validar(paramsIdSchema, "params"), excluirMissao);

export default router;