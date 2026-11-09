const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanupOld() {
  const oldIds = [
    'cmuvusqrk00a4131f8fn5gg22',
    'cmuvusrum00fe131ffbwfscdi',
    'cmuvusr1w00bk131f1j2qir50',
    'cmuvusqxq00b0131fqafs8ev1',
    'cmuvusqzf00b8131fvbwg0cor',
    'cmuvuss7g00h2131f02g52fmr'
  ];

  const res = await prisma.product.deleteMany({
    where: {
      id: { in: oldIds }
    }
  });

  console.log(`Cleaned up ${res.count} obsolete duplicate entries.`);
}

cleanupOld().finally(() => prisma.$disconnect());

