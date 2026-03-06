import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);

  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'hackathon' }, update: {}, create: { name: 'Hackathon', slug: 'hackathon' } }),
    prisma.category.upsert({ where: { slug: 'opportunity' }, update: {}, create: { name: 'Opportunity', slug: 'opportunity' } }),
    prisma.category.upsert({ where: { slug: 'contest' }, update: {}, create: { name: 'Contest', slug: 'contest' } }),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@challenge.local' },
    update: {},
    create: { fullName: 'Admin User', email: 'admin@challenge.local', passwordHash, role: Role.ADMIN },
  });

  const regular = await prisma.user.upsert({
    where: { email: 'user@challenge.local' },
    update: {},
    create: { fullName: 'Regular User', email: 'user@challenge.local', passwordHash, role: Role.USER },
  });

  const entries = [
    {
      title: 'AI Hackathon 2026',
      slug: 'ai-hackathon-2026',
      description: 'Build AI, data and backend products with mentors, prizes and final demo day.',
      organizer: 'Challenge Gateway',
      type: 'HACKATHON',
      locationType: 'ONLINE',
      startDate: new Date('2026-04-10T10:00:00.000Z'),
      endDate: new Date('2026-04-12T18:00:00.000Z'),
      registrationDeadline: new Date('2026-04-08T18:00:00.000Z'),
      officialUrl: 'https://example.com/ai-hackathon',
      status: 'OPEN',
      featured: true,
      categoryId: categories[0].id,
      createdById: admin.id,
      prize: '$10,000',
    },
    {
      title: 'Global Student Opportunity Board',
      slug: 'global-student-opportunity-board',
      description: 'Curated tech opportunities, fellowships and innovation programs for students.',
      organizer: 'Open Campus',
      type: 'OPPORTUNITY',
      locationType: 'HYBRID',
      startDate: new Date('2026-05-01T09:00:00.000Z'),
      endDate: new Date('2026-05-20T18:00:00.000Z'),
      officialUrl: 'https://example.com/opportunity',
      status: 'UPCOMING',
      featured: false,
      categoryId: categories[1].id,
      createdById: admin.id,
      prize: 'Certificate + Network',
    },
    {
      title: 'Cyber Security CTF Contest',
      slug: 'cyber-security-ctf-contest',
      description: 'Solve real-world cyber tasks and rank on the national leaderboard.',
      organizer: 'Cyber Club',
      type: 'CONTEST',
      locationType: 'ONLINE',
      startDate: new Date('2026-06-05T10:00:00.000Z'),
      endDate: new Date('2026-06-07T20:00:00.000Z'),
      officialUrl: 'https://example.com/ctf',
      status: 'UPCOMING',
      featured: true,
      categoryId: categories[2].id,
      createdById: admin.id,
      prize: '$3,000',
    },
  ] as const;

  for (const entry of entries) {
    await prisma.challenge.upsert({ where: { slug: entry.slug }, update: entry, create: entry });
  }

  const challenge = await prisma.challenge.findUnique({ where: { slug: 'ai-hackathon-2026' } });
  if (challenge) {
    await prisma.favorite.upsert({
      where: { userId_challengeId: { userId: regular.id, challengeId: challenge.id } },
      update: {},
      create: { userId: regular.id, challengeId: challenge.id },
    });
    const existingComment = await prisma.comment.findFirst({ where: { userId: regular.id, challengeId: challenge.id } });
    if (!existingComment) {
      await prisma.comment.create({
        data: { userId: regular.id, challengeId: challenge.id, content: 'Looks exciting. Great fit for AI and backend students.' },
      });
    }
  }
}

main().then(() => prisma.$disconnect()).catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
