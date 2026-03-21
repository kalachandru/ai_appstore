import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { AdminService, UpdateToolDto, UpdateCategoryDto, UpdateWorkflowDto } from './admin.service';
import { ScoringService } from '../catalog/scoring/scoring.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles, UserRole } from '../../common/decorators/roles.decorator';
import { CreateToolDto } from './dto/create-tool.dto';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { CreateKeywordDto } from './dto/create-keyword.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly scoringService: ScoringService,
  ) {}

  // ── Tools ──────────────────────────────────────────────────────────────────

  @Post('tools')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  createTool(@Body() dto: CreateToolDto) {
    return this.adminService.createTool(dto);
  }

  @Patch('tools/:id')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  updateTool(
    @Param('id') id: string,
    @Body() dto: UpdateToolDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    return this.adminService.updateTool(id, dto, req.user.id);
  }

  @Delete('tools/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  deleteTool(@Param('id') id: string) {
    return this.adminService.deleteTool(id);
  }

  @Post('tools/:id/verify')
  @Roles(UserRole.ADMIN)
  verifyTool(@Param('id') id: string) {
    return this.adminService.verifyTool(id);
  }

  // ── Categories ─────────────────────────────────────────────────────────────

  @Post('categories')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN)
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.adminService.createCategory(dto);
  }

  @Patch('categories/:id')
  @Roles(UserRole.ADMIN)
  updateCategory(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.adminService.updateCategory(id, dto);
  }

  // ── Workflows ──────────────────────────────────────────────────────────────

  @Get('workflows')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  listWorkflows() {
    return this.adminService.listWorkflows();
  }

  @Post('workflows')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  createWorkflow(@Body() dto: CreateWorkflowDto) {
    return this.adminService.createWorkflow(dto);
  }

  @Patch('workflows/:id')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  updateWorkflow(
    @Param('id') id: string,
    @Body() dto: UpdateWorkflowDto,
  ) {
    return this.adminService.updateWorkflow(id, dto);
  }

  // ── Keywords ───────────────────────────────────────────────────────────────

  @Get('keywords')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  listKeywords() {
    return this.adminService.listKeywords();
  }

  @Post('keywords')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  createKeyword(@Body() dto: CreateKeywordDto) {
    return this.adminService.createKeyword(dto);
  }

  // ── Analytics ──────────────────────────────────────────────────────────────

  @Get('analytics/overview')
  @Roles(UserRole.ADMIN)
  getOverview() {
    return this.adminService.getAnalyticsOverview();
  }

  @Get('analytics/unmatched')
  @Roles(UserRole.ADMIN)
  getUnmatched() {
    return this.adminService.getUnmatched();
  }

  // ── Moderation ─────────────────────────────────────────────────────────────

  @Get('moderation/reviews')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  getPendingReviews() {
    return this.adminService.getPendingReviews();
  }

  @Get('moderation/reports')
  @Roles(UserRole.ADMIN, UserRole.EDITOR)
  getOpenReports() {
    return this.adminService.getOpenReports();
  }

  // ── Scoring ────────────────────────────────────────────────────────────────

  @Post('recalculate-scores')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  recalculateScores() {
    return this.scoringService.recalculateAll();
  }
}
