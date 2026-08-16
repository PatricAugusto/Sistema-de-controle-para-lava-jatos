import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  return res.json({ status: 'ok', service: 'lava-jato-api' });
});

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`🚗 Servidor rodando na porta ${PORT}`);
});