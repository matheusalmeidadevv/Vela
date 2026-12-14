import "dotenv/config";
import express from "express";
import cors from "cors";
import habitosRouter from "./routes/habitos.js";
import missoesRouter from "./routes/missoes.js";
import { tratadorDeErros } from "./middlewares/erros.js";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use("/habitos", habitosRouter);
app.use("/missoes", missoesRouter);

app.use(tratadorDeErros);

const porta = process.env.PORT || 3000;

app.listen(porta, () => {
  console.log(`Servidor Vela a correr em http://localhost:${porta}`);
});