import { z } from 'zod';

export const criarClienteSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto'),
  telefone: z.string().optional(),
});

export const atualizarClienteSchema = criarClienteSchema.partial();