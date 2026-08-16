import { Router } from 'express';
import { veiculoController } from '../controllers/veiculo.controller';
import { validate } from '../middlewares/validate';
import { criarVeiculoSchema, atualizarVeiculoSchema } from '../schemas/veiculo.schema';

export const veiculoRoutes = Router();

veiculoRoutes.post('/', validate(criarVeiculoSchema), veiculoController.criar);
veiculoRoutes.get('/', veiculoController.listar);
veiculoRoutes.get('/:id', veiculoController.buscarPorId);
veiculoRoutes.put('/:id', validate(atualizarVeiculoSchema), veiculoController.atualizar);
veiculoRoutes.delete('/:id', veiculoController.remover);