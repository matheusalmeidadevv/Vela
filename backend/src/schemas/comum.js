import { z } from "zod";

export const idSchema = z.coerce.number().int().positive();

export const paramsIdSchema = z.object({
  id: idSchema,
});

export const horarioSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:MM");