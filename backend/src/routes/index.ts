import { Router } from 'express';
import { clienteRoutes } from './cliente.routes';
import { veiculoRoutes } from './veiculo.routes';
import { atendimentoRoutes } from './atendimento.routes';

export const routes = Router();

routes.use('/clientes', clienteRoutes);
routes.use('/veiculos', veiculoRoutes);
routes.use('/atendimentos', atendimentoRoutes);