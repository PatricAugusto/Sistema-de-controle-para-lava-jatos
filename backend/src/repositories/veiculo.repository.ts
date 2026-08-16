import { prisma } from '../config/prisma';
import { TipoVeiculo } from '../generated/prisma/client';

export const veiculoRepository = {
  criar: (data: { placa: string; tipo: TipoVeiculo; modelo?: string; clienteId: string }) => {
    return prisma.veiculo.create({ data });
  },

  listar: () => {
    return prisma.veiculo.findMany({
      include: { cliente: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  buscarPorId: (id: string) => {
    return prisma.veiculo.findUnique({
      where: { id },
      include: { cliente: true },
    });
  },

  atualizar: (id: string, data: Partial<{ placa: string; tipo: TipoVeiculo; modelo: string }>) => {
    return prisma.veiculo.update({ where: { id }, data });
  },

  remover: (id: string) => {
    return prisma.veiculo.delete({ where: { id } });
  },
};