import { Router } from "express";
import { validar } from "../middlewares/validar.js";
import { paramsIdSchema } from "../schemas/comum.js";
import { habitoSchema } from "../schemas/habito.js";
import {
  listarHabitos,
  buscarHabito,
  criarHabito,
  atualizarHabito,
  excluirHabito,
} from "../handlers/habitos.js";

const router = Router();

router.get("/", listarHabitos);
router.get("/:id", validar(paramsIdSchema, "params"), buscarHabito);
router.post("/", validar(habitoSchema, "body"), criarHabito);
router.put(
  "/:id",
  validar(paramsIdSchema, "params"),
  validar(habitoSchema, "body"),
  atualizarHabito
);
router.delete("/:id", validar(paramsIdSchema, "params"), excluirHabito);

export default router;