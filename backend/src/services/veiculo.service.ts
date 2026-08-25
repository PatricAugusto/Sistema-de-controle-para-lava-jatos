import { veiculoRepository } from '../repositories/veiculo.repository';
import { TipoVeiculo } from '../generated/prisma/client';

export const veiculoService = {
  criar: (placa: string, tipo: TipoVeiculo, clienteId: string, modelo?: string) => {
    const data = modelo === undefined
      ? { placa: placa.toUpperCase(), tipo, clienteId }
      : { placa: placa.toUpperCase(), tipo, modelo, clienteId };
    return veiculoRepository.criar(data);
  },
  listar: () => veiculoRepository.listar(),
  buscarPorId: (id: string) => veiculoRepository.buscarPorId(id),
  atualizar: (id: string, data: Partial<{ placa: string; tipo: TipoVeiculo; modelo: string }>) =>
    veiculoRepository.atualizar(id, data),
  remover: (id: string) => veiculoRepository.remover(id),
};