import { clienteRepository } from '../repositories/cliente.repository';

export const clienteService = {
  criar: (nome: string, telefone?: string) => {
    return clienteRepository.criar(telefone === undefined ? { nome } : { nome, telefone });
  },
  listar: () => clienteRepository.listar(),
  buscarPorId: (id: string) => clienteRepository.buscarPorId(id),
  atualizar: (id: string, data: { nome?: string; telefone?: string }) =>
    clienteRepository.atualizar(id, data),
  remover: (id: string) => clienteRepository.remover(id),
};