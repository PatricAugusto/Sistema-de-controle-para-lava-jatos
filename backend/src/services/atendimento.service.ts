import { atendimentoRepository } from '../repositories/atendimento.repository';
import { StatusAtendimento } from '../generated/prisma/client';
import { prisma } from '../config/prisma';

export const atendimentoService = {
  darEntrada: (veiculoId: string) => {
    return atendimentoRepository.criar(veiculoId);
  },

  listar: (status?: StatusAtendimento) => atendimentoRepository.listar(status),

  buscarPorId: (id: string) => atendimentoRepository.buscarPorId(id),

  adicionarItem: async (atendimentoId: string, itemServicoId: string, quantidade: number) => {
    const item = await prisma.itemServico.findUniqueOrThrow({ where: { id: itemServicoId } });
    const valorCobrado = Number(item.valorUnitario) * quantidade;

    return atendimentoRepository.adicionarItem(atendimentoId, itemServicoId, quantidade, valorCobrado);
  },

  finalizar: async (id: string) => {
    const atendimento = await atendimentoRepository.buscarPorId(id);

    if (!atendimento) {
      throw new Error('Atendimento não encontrado');
    }

    if (atendimento.status !== StatusAtendimento.EM_ANDAMENTO) {
      throw new Error('Atendimento já foi finalizado ou cancelado');
    }

    const valorTotal = atendimento.itens.reduce(
      (total, item) => total + Number(item.valorCobrado),
      0
    );

    return atendimentoRepository.finalizar(id, valorTotal);
  },

  cancelar: (id: string) => atendimentoRepository.cancelar(id),
};