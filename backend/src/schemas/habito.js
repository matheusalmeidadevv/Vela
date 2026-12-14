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
    tipoBloco: z.enum(["ESSENCIAL", "FIXO", "VARIAVEL"]).default("VARIAVEL"),
    diasSemana: z.string().regex(/^[0-6](,[0-6])*$/, "Selecione os dias da semana").optional(),
    horarioInicio: horarioSchema.optional(),
    horarioFim: horarioSchema.optional(),
    observacao: z.string().trim().optional(),
  })
  .refine((dados) => dados.duracaoMinima <= dados.duracaoNormal, {
    message: "Duração mínima não pode ser maior que a duração normal",
    path: ["duracaoMinima"],
  })
  .refine((dados) => dados.tipoBloco === "VARIAVEL" || Boolean(dados.diasSemana), {
    message: "Selecione pelo menos um dia da semana",
    path: ["diasSemana"],
  })
  .refine((dados) => dados.tipoBloco === "VARIAVEL" || Boolean(dados.horarioInicio), {
    message: "Horário de início é obrigatório",
    path: ["horarioInicio"],
  })
  .refine((dados) => dados.tipoBloco === "VARIAVEL" || Boolean(dados.horarioFim), {
    message: "Horário de fim é obrigatório",
    path: ["horarioFim"],
  })
  .refine(
    (dados) =>
      dados.tipoBloco === "VARIAVEL" ||
      !dados.horarioInicio ||
      !dados.horarioFim ||
      dados.horarioFim > dados.horarioInicio,
    {
      message: "Horário de fim precisa ser posterior ao início",
      path: ["horarioFim"],
    }
  );