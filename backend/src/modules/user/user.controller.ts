import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UserService, UpdateProfileDto, UserBookmark } from './user.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { UserRecord } from '../auth/auth.service';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getProfile(@CurrentUser() user: AuthenticatedUser): Promise<UserRecord> {
    return this.userService.findById(user.id);
  }

  @Patch('me')
  updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ): Promise<UserRecord> {
    return this.userService.updateProfile(user.id, dto);
  }

  @Get('me/bookmarks')
  getBookmarks(@CurrentUser() user: AuthenticatedUser): Promise<UserBookmark[]> {
    return this.userService.getBookmarks(user.id);
  }

  @Post('me/bookmarks/:toolId')
  addBookmark(
    @CurrentUser() user: AuthenticatedUser,
    @Param('toolId') toolId: string,
  ): Promise<UserBookmark> {
    return this.userService.addBookmark(user.id, toolId);
  }

  @Delete('me/bookmarks/:toolId')
  removeBookmark(
    @CurrentUser() user: AuthenticatedUser,
    @Param('toolId') toolId: string,
  ): Promise<void> {
    return this.userService.removeBookmark(user.id, toolId);
  }

  @Patch('me/bookmarks/:toolId')
  updateBookmarkNotes(
    @CurrentUser() user: AuthenticatedUser,
    @Param('toolId') toolId: string,
    @Body() body: { notes: string },
  ): Promise<void> {
    return this.userService.updateBookmarkNotes(user.id, toolId, body.notes ?? '');
  }

  @Get('me/reviews')
  getReviews(@CurrentUser() user: AuthenticatedUser) {
    return this.userService.getReviews(user.id);
  }
}
