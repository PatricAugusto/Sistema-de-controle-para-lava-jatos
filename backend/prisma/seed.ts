import 'dotenv/config';
import { PrismaClient, CategoriaItem } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const itens = [
    { nome: 'Lavagem Simples - Carro', categoria: CategoriaItem.LAVAGEM, valorUnitario: 35.0 },
    { nome: 'Lavagem Simples - Moto', categoria: CategoriaItem.LAVAGEM, valorUnitario: 20.0 },
    { nome: 'Lavagem Completa - Carro', categoria: CategoriaItem.LAVAGEM, valorUnitario: 60.0 },
    { nome: 'Cera Automotiva', categoria: CategoriaItem.CERA, valorUnitario: 25.0 },
    { nome: 'Aspiração Interna', categoria: CategoriaItem.ASPIRACAO, valorUnitario: 15.0 },
    { nome: 'Polimento Farol', categoria: CategoriaItem.POLIMENTO, valorUnitario: 40.0 },
    { nome: 'Higienização de Estofados', categoria: CategoriaItem.OUTROS, valorUnitario: 80.0 },
  ];

  for (const item of itens) {
    await prisma.itemServico.create({ data: item });
  }
}

main()
  .then(() => console.log('✅ Seed executado com sucesso'))
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());