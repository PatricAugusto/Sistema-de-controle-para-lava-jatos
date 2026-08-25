import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { routes } from './routes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  return res.json({ status: 'ok', service: 'lava-jato-api' });
});

app.use('/api', routes);

const PORT = process.env.PORT || 3333;

export { app };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚗 Servidor rodando na porta ${PORT}`);
  });
}