import type { Request, Response } from 'express';
import { clienteService } from '../services/cliente.service';

export const clienteController = {
  criar: async (req: Request, res: Response) => {
    const { nome, telefone } = req.body;
    const cliente = await clienteService.criar(nome, telefone);
    return res.status(201).json(cliente);
  },

  listar: async (req: Request, res: Response) => {
    const clientes = await clienteService.listar();
    return res.json(clientes);
  },

  buscarPorId: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const cliente = await clienteService.buscarPorId(id);
    if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' });
    return res.json(cliente);
  },

  atualizar: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const cliente = await clienteService.atualizar(id, req.body);
    return res.json(cliente);
  },

  remover: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await clienteService.remover(id);
    return res.status(204).send();
  },
};