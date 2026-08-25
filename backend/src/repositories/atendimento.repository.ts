import { prisma } from '../config/prisma';
import { StatusAtendimento } from '../generated/prisma/client';

export const atendimentoRepository = {
  criar: (veiculoId: string) => {
    return prisma.atendimento.create({
      data: { veiculoId, status: StatusAtendimento.EM_ANDAMENTO },
    });
  },

  listar: (status?: StatusAtendimento) => {
    return prisma.atendimento.findMany({
      ...(status ? { where: { status } } : {}),
      include: {
        veiculo: { include: { cliente: true } },
        itens: { include: { itemServico: true } },
      },
      orderBy: { horaEntrada: 'desc' },
    });
  },

  buscarPorId: (id: string) => {
    return prisma.atendimento.findUnique({
      where: { id },
      include: {
        veiculo: { include: { cliente: true } },
        itens: { include: { itemServico: true } },
      },
    });
  },

  adicionarItem: (atendimentoId: string, itemServicoId: string, quantidade: number, valorCobrado: number) => {
    return prisma.atendimentoItem.create({
      data: { atendimentoId, itemServicoId, quantidade, valorCobrado },
    });
  },

  finalizar: (id: string, valorTotal: number) => {
    return prisma.atendimento.update({
      where: { id },
      data: {
        status: StatusAtendimento.FINALIZADO,
        horaSaida: new Date(),
        valorTotal,
      },
    });
  },

  cancelar: (id: string) => {
    return prisma.atendimento.update({
      where: { id },
      data: { status: StatusAtendimento.CANCELADO, horaSaida: new Date() },
    });
  },
};