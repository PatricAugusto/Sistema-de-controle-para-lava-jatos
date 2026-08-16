import { prisma } from '../config/prisma';

export const clienteRepository = {
  criar: (data: { nome: string; telefone?: string }) => {
    return prisma.cliente.create({ data });
  },

  listar: () => {
    return prisma.cliente.findMany({
      include: { veiculos: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  buscarPorId: (id: string) => {
    return prisma.cliente.findUnique({
      where: { id },
      include: { veiculos: true },
    });
  },

  atualizar: (id: string, data: { nome?: string; telefone?: string }) => {
    return prisma.cliente.update({ where: { id }, data });
  },

  remover: (id: string) => {
    return prisma.cliente.delete({ where: { id } });
  },
};