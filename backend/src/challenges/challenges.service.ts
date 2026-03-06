import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/slugify';
import { CreateChallengeDto } from './dto/create-challenge.dto';
import { QueryChallengeDto } from './dto/query-challenge.dto';
import { UpdateChallengeDto } from './dto/update-challenge.dto';

@Injectable()
export class ChallengesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateChallengeDto, userId: string) {
    return this.prisma.challenge.create({
      data: {
        ...dto,
        slug: `${slugify(dto.title)}-${Date.now()}`,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        registrationDeadline: dto.registrationDeadline ? new Date(dto.registrationDeadline) : undefined,
        createdById: userId,
      },
      include: {
        category: true,
        _count: { select: { favorites: true, comments: true } },
      },
    });
  }

  async findAll(query: QueryChallengeDto, currentUserId?: string) {
    const {
      search,
      categoryId,
      locationType,
      status,
      type,
      featured,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 9,
    } = query;
    const skip = (page - 1) * limit;

    const allowedSortBy = new Set(['createdAt', 'startDate', 'endDate', 'title']);
    const where: Record<string, unknown> = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { organizer: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(locationType ? { locationType } : {}),
      ...(status ? { status } : {}),
      ...(type ? { type } : {}),
      ...(featured === true ? { featured: true } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.challenge.findMany({
        where,
        include: {
          category: true,
          _count: { select: { favorites: true, comments: true } },
          favorites: currentUserId ? { where: { userId: currentUserId }, select: { id: true } } : false,
        },
        orderBy: { [allowedSortBy.has(sortBy) ? sortBy : 'createdAt']: order },
        skip,
        take: limit,
      }),
      this.prisma.challenge.count({ where }),
    ]);

    return {
      data: data.map((item) => ({ ...item, isFavorite: Array.isArray(item.favorites) ? item.favorites.length > 0 : false })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, currentUserId?: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { id },
      include: {
        category: true,
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { id: true, fullName: true, email: true },
            },
          },
        },
        _count: { select: { favorites: true, comments: true } },
        favorites: currentUserId ? { where: { userId: currentUserId }, select: { id: true } } : false,
      },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    return { ...challenge, isFavorite: Array.isArray(challenge.favorites) ? challenge.favorites.length > 0 : false };
  }

  async update(id: string, dto: UpdateChallengeDto) {
    await this.findOne(id);
    return this.prisma.challenge.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.title ? { slug: `${slugify(dto.title)}-${Date.now()}` } : {}),
        ...(dto.startDate ? { startDate: new Date(dto.startDate) } : {}),
        ...(dto.endDate ? { endDate: new Date(dto.endDate) } : {}),
        ...(dto.registrationDeadline ? { registrationDeadline: new Date(dto.registrationDeadline) } : {}),
      },
      include: { category: true, _count: { select: { favorites: true, comments: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.challenge.delete({ where: { id } });
  }
}
