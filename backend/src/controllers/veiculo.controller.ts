import type { Request, Response } from 'express';
import { veiculoService } from '../services/veiculo.service';

export const veiculoController = {
  criar: async (req: Request, res: Response) => {
    const { placa, tipo, modelo, clienteId } = req.body;
    const veiculo = await veiculoService.criar(placa, tipo, clienteId, modelo);
    return res.status(201).json(veiculo);
  },

  listar: async (req: Request, res: Response) => {
    const veiculos = await veiculoService.listar();
    return res.json(veiculos);
  },

  buscarPorId: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const veiculo = await veiculoService.buscarPorId(id);
    if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado' });
    return res.json(veiculo);
  },

  atualizar: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const veiculo = await veiculoService.atualizar(id, req.body);
    return res.json(veiculo);
  },

  remover: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await veiculoService.remover(id);
    return res.status(204).send();
  },
};