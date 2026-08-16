import { Router } from 'express';
import { atendimentoController } from '../controllers/atendimento.controller';
import { validate } from '../middlewares/validate';
import { darEntradaSchema, adicionarItemSchema } from '../schemas/atendimento.schema';

export const atendimentoRoutes = Router();

atendimentoRoutes.post('/', validate(darEntradaSchema), atendimentoController.darEntrada);
atendimentoRoutes.get('/', atendimentoController.listar);
atendimentoRoutes.get('/:id', atendimentoController.buscarPorId);
atendimentoRoutes.post('/:id/itens', validate(adicionarItemSchema), atendimentoController.adicionarItem);
atendimentoRoutes.patch('/:id/finalizar', atendimentoController.finalizar);
atendimentoRoutes.patch('/:id/cancelar', atendimentoController.cancelar);