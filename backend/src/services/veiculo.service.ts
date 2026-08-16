import { veiculoRepository } from '../repositories/veiculo.repository';
import { TipoVeiculo } from '../generated/prisma/client';

export const veiculoService = {
  criar: (placa: string, tipo: TipoVeiculo, clienteId: string, modelo?: string) => {
    return veiculoRepository.criar({ placa: placa.toUpperCase(), tipo, modelo, clienteId });
  },
  listar: () => veiculoRepository.listar(),
  buscarPorId: (id: string) => veiculoRepository.buscarPorId(id),
  atualizar: (id: string, data: Partial<{ placa: string; tipo: TipoVeiculo; modelo: string }>) =>
    veiculoRepository.atualizar(id, data),
  remover: (id: string) => veiculoRepository.remover(id),
};