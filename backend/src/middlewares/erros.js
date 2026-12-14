export function tratadorDeErros(err, req, res, next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido" });
  }

  if (err?.code === "P2025") {
    return res.status(404).json({ erro: "Registro não encontrado" });
  }

  if (err?.code === "P2003") {
    return res.status(400).json({
      erro: "Referência inválida (o hábito não existe)",
    });
  }

  console.error(err);
  return res.status(500).json({ erro: "Erro interno" });
}