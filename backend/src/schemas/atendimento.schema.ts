import { z } from 'zod';

export const darEntradaSchema = z.object({
  veiculoId: z.string().uuid('veiculoId inválido'),
});

export const adicionarItemSchema = z.object({
  itemServicoId: z.string().uuid('itemServicoId inválido'),
  quantidade: z.number().int().positive().default(1),
});