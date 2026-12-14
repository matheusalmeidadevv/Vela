import { prisma } from "../lib/prisma.js";

export async function listarMissoes(req, res, next) {
  try {
    const filtroData = typeof req.query.data === "string" && req.query.data.trim()
      ? { data: req.query.data.trim() }
      : {};

    const missoes = await prisma.missao.findMany({
      where: filtroData,
      include: { habito: true },
      orderBy: { id: "asc" },
    });
    return res.json(missoes);
  } catch (err) {
    return next(err);
  }
}

export async function criarMissao(req, res, next) {
  try {
    const dados = req.validado.body;
    const missao = await prisma.missao.create({
      data: dados,
      include: { habito: true },
    });
    return res.status(201).json(missao);
  } catch (err) {
    return next(err);
  }
}

export async function atualizarStatusMissao(req, res, next) {
  try {
    const { id } = req.validado.params;
    const { status } = req.validado.body;
    const missao = await prisma.missao.update({
      where: { id },
      data: { status },
      include: { habito: true },
    });
    return res.json(missao);
  } catch (err) {
    return next(err);
  }
}

export async function excluirMissao(req, res, next) {
  try {
    const { id } = req.validado.params;
    await prisma.missao.delete({
      where: { id },
    });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}