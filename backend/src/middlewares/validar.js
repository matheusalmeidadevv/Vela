export function validar(schema, origem = "body") {
  return (req, res, next) => {
    const resultado = schema.safeParse(req[origem]);

    if (!resultado.success) {
      const detalhes = resultado.error.issues.map((issue) => ({
        campo: issue.path.join("."),
        mensagem: issue.message,
      }));

      return res.status(400).json({
        erro: "Dados inválidos",
        detalhes,
      });
    }

    req.validado ??= {};
    req.validado[origem] = resultado.data;

    return next();
  };
}