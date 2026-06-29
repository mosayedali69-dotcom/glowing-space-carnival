const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const children = ['Layla', 'Omar', 'Nour'];

  for (const name of children) {
    const existing = await prisma.child.findFirst({ where: { name } });
    if (!existing) {
      await prisma.child.create({ data: { name } });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
