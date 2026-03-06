import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(challengeId: string, userId: string, dto: CreateCommentDto) {
    const challenge = await this.prisma.challenge.findUnique({ where: { id: challengeId } });
    if (!challenge) throw new NotFoundException('Challenge not found');

    return this.prisma.comment.create({
      data: { challengeId, userId, content: dto.content },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
      },
    });
  }

  async remove(id: string, userId: string, role: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.userId !== userId && role !== 'ADMIN') throw new NotFoundException('Comment not found');
    return this.prisma.comment.delete({ where: { id } });
  }
}
