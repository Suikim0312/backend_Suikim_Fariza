import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FavoritesService } from './favorites.service';

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get('me')
  listMine(@Req() req: Request & { user: any }) {
    return this.favoritesService.listMine(req.user.userId);
  }

  @Post(':challengeId')
  add(@Param('challengeId') challengeId: string, @Req() req: Request & { user: any }) {
    return this.favoritesService.add(req.user.userId, challengeId);
  }

  @Delete(':challengeId')
  remove(@Param('challengeId') challengeId: string, @Req() req: Request & { user: any }) {
    return this.favoritesService.remove(req.user.userId, challengeId);
  }
}
