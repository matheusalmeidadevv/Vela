import { prisma } from "../lib/prisma.js";

export async function listarHabitos(req, res, next) {
  try {
    const habitos = await prisma.habito.findMany({
      include: { missoes: true },
      orderBy: { id: "asc" },
    });
    return res.json(habitos);
  } catch (err) {
    return next(err);
  }
}

export async function buscarHabito(req, res, next) {
  try {
    const { id } = req.validado.params;
    const habito = await prisma.habito.findUniqueOrThrow({
      where: { id },
      include: { missoes: true },
    });
    return res.json(habito);
  } catch (err) {
    return next(err);
  }
}

export async function criarHabito(req, res, next) {
  try {
    const dados = req.validado.body;
    const habito = await prisma.habito.create({
      data: dados,
    });
    return res.status(201).json(habito);
  } catch (err) {
    return next(err);
  }
}

export async function atualizarHabito(req, res, next) {
  try {
    const { id } = req.validado.params;
    const dados = req.validado.body;
    const habito = await prisma.habito.update({
      where: { id },
      data: dados,
    });
    return res.json(habito);
  } catch (err) {
    return next(err);
  }
}

export async function excluirHabito(req, res, next) {
  try {
    const { id } = req.validado.params;
    await prisma.habito.delete({
      where: { id },
    });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}