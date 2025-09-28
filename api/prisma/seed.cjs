const { PrismaClient, Role } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const catBebidas = await prisma.category.upsert({
    where: { name: 'Bebidas' },
    update: {},
    create: { name: 'Bebidas' },
  });
  const catPorcoes = await prisma.category.upsert({
    where: { name: 'Porções' },
    update: {},
    create: { name: 'Porções' },
  });

  await prisma.product.createMany({
    data: [
      { name: 'Refrigerante Lata', price: 7.0, categoryId: catBebidas.id, active: true },
      { name: 'Cerveja Long Neck', price: 12.0, categoryId: catBebidas.id, active: true },
      { name: 'Água Mineral', price: 5.0, categoryId: catBebidas.id, active: true },
      { name: 'Batata Frita', price: 24.9, categoryId: catPorcoes.id, active: true },
      { name: 'Frango a Passarinho', price: 39.9, categoryId: catPorcoes.id, active: true },
    ],
    skipDuplicates: true,
  });

  await prisma.table.createMany({
    data: [
      { number: 1, slug: 'mesa-1' },
      { number: 2, slug: 'mesa-2' },
      { number: 3, slug: 'mesa-3' },
    ],
    skipDuplicates: true,
  });

  await prisma.user.upsert({
    where: { email: 'admin@bar.local' },
    update: {},
    create: { name: 'Admin', email: 'admin@bar.local', password: 'changeme', role: Role.ADMIN },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    // eslint-disable-next-line no-console
    console.log('Seed concluído com sucesso.');
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
