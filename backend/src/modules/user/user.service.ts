import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { DB_POOL } from '../../database/database.module';
import { UserRecord } from '../auth/auth.service';

export interface UpdateProfileDto {
  display_name?: string;
  avatar_url?: string;
}

export interface UserBookmark {
  id: string;
  tool_id: string;
  tool_slug: string;
  tool_name: string;
  tool_logo_url: string | null;
  tool_tagline: string | null;
  notes: string | null;
  created_at: Date;
}

@Injectable()
export class UserService {
  constructor(@Inject(DB_POOL) private readonly db: Pool) {}

  async findById(id: string): Promise<UserRecord> {
    const result = await this.db.query<UserRecord>(
      'SELECT id, email, display_name, role, avatar_url, is_active, created_at FROM users WHERE id = $1',
      [id],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found.');
    }

    return result.rows[0];
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<UserRecord> {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (dto.display_name !== undefined) {
      params.push(dto.display_name);
      updates.push(`display_name = $${params.length}`);
    }

    if (dto.avatar_url !== undefined) {
      params.push(dto.avatar_url);
      updates.push(`avatar_url = $${params.length}`);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    params.push(new Date());
    updates.push(`updated_at = $${params.length}`);

    params.push(id);

    const result = await this.db.query<UserRecord>(
      `UPDATE users SET ${updates.join(', ')}
       WHERE id = $${params.length}
       RETURNING id, email, display_name, role, avatar_url, is_active, created_at`,
      params,
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found.');
    }

    return result.rows[0];
  }

  async getBookmarks(userId: string): Promise<UserBookmark[]> {
    const result = await this.db.query<UserBookmark>(
      `SELECT
        b.id, b.tool_id, b.created_at, b.notes,
        t.slug AS tool_slug, t.name AS tool_name,
        t.logo_url AS tool_logo_url, t.tagline AS tool_tagline
       FROM bookmarks b
       JOIN ai_tools t ON b.tool_id = t.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC
       LIMIT 200`,
      [userId],
    );

    return result.rows;
  }

  async addBookmark(userId: string, toolId: string): Promise<UserBookmark> {
    const toolCheck = await this.db.query<{ id: string }>(
      'SELECT id FROM ai_tools WHERE id = $1 AND is_active = true',
      [toolId],
    );

    if (toolCheck.rows.length === 0) {
      throw new NotFoundException('Tool not found.');
    }

    await this.db.query(
      `INSERT INTO bookmarks (user_id, tool_id, created_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id, tool_id) DO NOTHING`,
      [userId, toolId],
    );

    const result = await this.db.query<UserBookmark>(
      `SELECT
        b.id, b.tool_id, b.created_at,
        t.slug AS tool_slug, t.name AS tool_name, t.logo_url AS tool_logo_url
       FROM bookmarks b
       JOIN ai_tools t ON b.tool_id = t.id
       WHERE b.user_id = $1 AND b.tool_id = $2`,
      [userId, toolId],
    );

    return result.rows[0];
  }

  async removeBookmark(userId: string, toolId: string): Promise<void> {
    await this.db.query(
      'DELETE FROM bookmarks WHERE user_id = $1 AND tool_id = $2',
      [userId, toolId],
    );
  }

  async getReviews(userId: string) {
    const result = await this.db.query<{
      id: string;
      rating: number;
      title: string | null;
      body: string | null;
      created_at: Date;
      helpful_count: number;
      tool_name: string;
      tool_slug: string;
      tool_logo_url: string | null;
    }>(
      `SELECT r.id, r.rating, r.title, r.body, r.created_at, r.helpful_count,
              t.name AS tool_name, t.slug AS tool_slug, t.logo_url AS tool_logo_url
       FROM reviews r
       JOIN ai_tools t ON r.tool_id = t.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC
       LIMIT 100`,
      [userId],
    );
    return result.rows;
  }

  async updateBookmarkNotes(userId: string, toolId: string, notes: string): Promise<void> {
    await this.db.query(
      `UPDATE bookmarks SET notes = $1 WHERE user_id = $2 AND tool_id = $3`,
      [notes, userId, toolId],
    );
  }
}
