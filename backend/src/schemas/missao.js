import { z } from "zod";
import { idSchema } from "./comum.js";

export const criarMissaoSchema = z.object({
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use o formato AAAA-MM-DD"),
  habitoId: idSchema,
  observacao: z.string().trim().optional(),
});

export const statusMissaoSchema = z.object({
  status: z.enum(["PENDENTE", "CONCLUIDA", "PULADA"]),
});