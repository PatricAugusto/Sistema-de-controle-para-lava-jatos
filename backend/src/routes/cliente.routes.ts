import { Router } from 'express';
import { clienteController } from '../controllers/cliente.controller';
import { validate } from '../middlewares/validate';
import { criarClienteSchema, atualizarClienteSchema } from '../schemas/cliente.schema';

export const clienteRoutes = Router();

clienteRoutes.post('/', validate(criarClienteSchema), clienteController.criar);
clienteRoutes.get('/', clienteController.listar);
clienteRoutes.get('/:id', clienteController.buscarPorId);
clienteRoutes.put('/:id', validate(atualizarClienteSchema), clienteController.atualizar);
clienteRoutes.delete('/:id', clienteController.remover);