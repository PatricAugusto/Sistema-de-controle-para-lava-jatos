import { z } from 'zod';

export const criarVeiculoSchema = z.object({
  placa: z.string().min(6, 'Placa inválida'),
  tipo: z.enum(['CARRO', 'MOTO']),
  modelo: z.string().optional(),
  clienteId: z.string().uuid('clienteId inválido'),
});

export const atualizarVeiculoSchema = criarVeiculoSchema.partial().omit({ clienteId: true });