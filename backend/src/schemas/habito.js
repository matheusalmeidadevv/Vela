import { z } from "zod";
import { horarioSchema } from "./comum.js";

export const habitoSchema = z
  .object({
    nome: z.string().trim().min(1, "Nome é obrigatório").max(100, "Máximo de 100 caracteres"),
    motivo: z.string().trim().optional(),
    prioridade: z.enum(["ALTA", "MEDIA", "BAIXA"]),
    duracaoNormal: z.coerce.number().int().positive(),
    duracaoMinima: z.coerce.number().int().positive(),
    horarioPreferido: horarioSchema,
    tipoMeta: z.enum(["VEZES", "TEMPO"]),
    valorMeta: z.coerce.number().int().positive(),
  })
  .refine((dados) => dados.duracaoMinima <= dados.duracaoNormal, {
    message: "Duração mínima não pode ser maior que a duração normal",
    path: ["duracaoMinima"],
  });