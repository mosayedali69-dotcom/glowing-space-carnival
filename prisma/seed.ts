import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create Users for different roles
  const adminUser = await prisma.user.upsert({
    where: { pin: '9999' },
    update: {},
    create: {
      pin: '9999',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('✓ Admin user created/found:', adminUser.id);

  const teacherUser = await prisma.user.upsert({
    where: { pin: '1234' },
    update: {},
    create: {
      pin: '1234',
      role: 'TEACHER',
      isActive: true,
    },
  });
  console.log('✓ Teacher user created/found:', teacherUser.id);

  const parentUser = await prisma.user.upsert({
    where: { pin: '0000' },
    update: {},
    create: {
      pin: '0000',
      role: 'PARENT',
      isActive: true,
    },
  });
  console.log('✓ Parent user created/found:', parentUser.id);

  // Create Teacher record
  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      name: 'معلمة أم محمد',
      userId: teacherUser.id,
      isActive: true,
    },
  });
  console.log('✓ Teacher record created/found:', teacher.id);

  // Create Parent record
  const parent = await prisma.parent.upsert({
    where: { userId: parentUser.id },
    update: {},
    create: {
      name: 'أم محمد',
      email: 'parent@example.com',
      phone: '01001234567',
      userId: parentUser.id,
      isActive: true,
    },
  });
  console.log('✓ Parent record created/found:', parent.id);

  // Create Children
  const childrenNames = ['Layla', 'Omar', 'Nour'];
  const createdChildren = [];

  for (const name of childrenNames) {
    const child = await prisma.child.upsert({
      where: { id: `${name.toLowerCase()}_id` },
      update: {},
      create: {
        id: `${name.toLowerCase()}_id`,
        name,
        isActive: true,
      },
    });
    createdChildren.push(child);
    console.log(`✓ Child created/found: ${name}`);
  }

  // Link parent to children
  for (const child of createdChildren) {
    await prisma.parent.update({
      where: { id: parent.id },
      data: {
        children: {
          connect: { id: child.id },
        },
      },
    });
  }
  console.log('✓ Parent linked to all children');

  console.log('\n✅ Seed completed successfully!');
  console.log('Credentials:');
  console.log('  - Admin PIN: 9999');
  console.log('  - Teacher PIN: 1234');
  console.log('  - Parent PIN: 0000');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
