import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async listMine(userId: string) {
    return this.prisma.favorite.findMany({
      where: { userId },
      include: {
        challenge: {
          include: { category: true, _count: { select: { favorites: true, comments: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async add(userId: string, challengeId: string) {
    const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge) throw new NotFoundException('Challenge not found');
    return this.prisma.favorite.upsert({
      where: { userId_challengeId: { userId, challengeId } },
      update: {},
      create: { userId, challengeId },
    });
  }

  async remove(userId: string, challengeId: string) {
    return this.prisma.favorite.delete({ where: { userId_challengeId: { userId, challengeId } } });
  }
}
