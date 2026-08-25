import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from './server';
import { prisma } from './config/prisma';

const serviceName = `Teste automatizado ${Date.now()}`;
let serviceId: string;
let clientId: string;
let vehicleId: string;
let attendanceId: string;
let cancelledAttendanceId: string;

describe('API do lava-jato', () => {
  beforeAll(async () => {
    const service = await prisma.itemServico.create({
      data: {
        nome: serviceName,
        categoria: 'LAVAGEM',
        valorUnitario: 35,
      },
    });
    serviceId = service.id;
  });

  afterAll(async () => {
    const attendanceIds = [attendanceId, cancelledAttendanceId].filter(Boolean);

    if (attendanceIds.length > 0) {
      await prisma.atendimentoItem.deleteMany({
        where: { atendimentoId: { in: attendanceIds } },
      });
      await prisma.atendimento.deleteMany({ where: { id: { in: attendanceIds } } });
    }

    if (vehicleId) {
      await prisma.veiculo.delete({ where: { id: vehicleId } });
    }

    if (clientId) {
      await prisma.cliente.delete({ where: { id: clientId } });
    }

    if (serviceId) {
      await prisma.itemServico.delete({ where: { id: serviceId } });
    }

    await prisma.$disconnect();
  });

  it('responde ao health check', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'lava-jato-api' });
  });

  it('rejeita dados inválidos antes de acessar o banco', async () => {
    const response = await request(app).post('/api/clientes').send({ nome: 'A' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Dados inválidos');
  });

  it('executa o fluxo completo de cliente até finalizar atendimento', async () => {
    const createClient = await request(app).post('/api/clientes').send({
      nome: 'Cliente de Integração',
      telefone: '11999999999',
    });

    expect(createClient.status).toBe(201);
    expect(createClient.body.nome).toBe('Cliente de Integração');
    clientId = createClient.body.id;

    const listClients = await request(app).get('/api/clientes');
    expect(listClients.status).toBe(200);
    expect(listClients.body.some((client: { id: string }) => client.id === clientId)).toBe(true);

    const updateClient = await request(app).put(`/api/clientes/${clientId}`).send({
      telefone: '11888888888',
    });
    expect(updateClient.status).toBe(200);
    expect(updateClient.body.telefone).toBe('11888888888');

    const createVehicle = await request(app).post('/api/veiculos').send({
      placa: 'abc1234',
      tipo: 'CARRO',
      modelo: 'Modelo de Teste',
      clienteId: clientId,
    });

    expect(createVehicle.status).toBe(201);
    expect(createVehicle.body.placa).toBe('ABC1234');
    vehicleId = createVehicle.body.id;

    const getVehicle = await request(app).get(`/api/veiculos/${vehicleId}`);
    expect(getVehicle.status).toBe(200);
    expect(getVehicle.body.clienteId).toBe(clientId);

    const updateVehicle = await request(app).put(`/api/veiculos/${vehicleId}`).send({
      modelo: 'Modelo Atualizado',
    });
    expect(updateVehicle.status).toBe(200);
    expect(updateVehicle.body.modelo).toBe('Modelo Atualizado');

    const createAttendance = await request(app).post('/api/atendimentos').send({ veiculoId: vehicleId });
    expect(createAttendance.status).toBe(201);
    expect(createAttendance.body.status).toBe('EM_ANDAMENTO');
    attendanceId = createAttendance.body.id;

    const addService = await request(app)
      .post(`/api/atendimentos/${attendanceId}/itens`)
      .send({ itemServicoId: serviceId, quantidade: 2 });
    expect(addService.status).toBe(201);
    expect(addService.body.quantidade).toBe(2);
    expect(Number(addService.body.valorCobrado)).toBe(70);

    const getAttendance = await request(app).get(`/api/atendimentos/${attendanceId}`);
    expect(getAttendance.status).toBe(200);
    expect(getAttendance.body.itens).toHaveLength(1);

    const finaliseAttendance = await request(app).patch(`/api/atendimentos/${attendanceId}/finalizar`);
    expect(finaliseAttendance.status).toBe(200);
    expect(finaliseAttendance.body.status).toBe('FINALIZADO');
    expect(Number(finaliseAttendance.body.valorTotal)).toBe(70);

    const finaliseAgain = await request(app).patch(`/api/atendimentos/${attendanceId}/finalizar`);
    expect(finaliseAgain.status).toBe(400);
    expect(finaliseAgain.body.error).toContain('já foi finalizado');

    const listFinalised = await request(app).get('/api/atendimentos?status=FINALIZADO');
    expect(listFinalised.status).toBe(200);
    expect(listFinalised.body.some((attendance: { id: string }) => attendance.id === attendanceId)).toBe(true);
  });

  it('cancela um atendimento em andamento', async () => {
    const createAttendance = await request(app).post('/api/atendimentos').send({ veiculoId: vehicleId });
    expect(createAttendance.status).toBe(201);
    cancelledAttendanceId = createAttendance.body.id;

    const cancelAttendance = await request(app).patch(
      `/api/atendimentos/${cancelledAttendanceId}/cancelar`,
    );

    expect(cancelAttendance.status).toBe(200);
    expect(cancelAttendance.body.status).toBe('CANCELADO');
  });
});
