import type { Request, Response } from 'express';
import { atendimentoService } from '../services/atendimento.service';
import { StatusAtendimento } from '../generated/prisma/client';

export const atendimentoController = {
  darEntrada: async (req: Request, res: Response) => {
    const { veiculoId } = req.body;
    const atendimento = await atendimentoService.darEntrada(veiculoId);
    return res.status(201).json(atendimento);
  },

  listar: async (req: Request, res: Response) => {
    const status = req.query.status as StatusAtendimento | undefined;
    const atendimentos = await atendimentoService.listar(status);
    return res.json(atendimentos);
  },

  buscarPorId: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const atendimento = await atendimentoService.buscarPorId(id);
    if (!atendimento) return res.status(404).json({ error: 'Atendimento não encontrado' });
    return res.json(atendimento);
  },

  adicionarItem: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { itemServicoId, quantidade } = req.body;
    const item = await atendimentoService.adicionarItem(id, itemServicoId, quantidade);
    return res.status(201).json(item);
  },

  finalizar: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    try {
      const atendimento = await atendimentoService.finalizar(id);
      return res.json(atendimento);
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  },

  cancelar: async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const atendimento = await atendimentoService.cancelar(id);
    return res.json(atendimento);
  },
};