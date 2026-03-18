import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'typesense';
import { SearchResponse } from 'typesense/lib/Typesense/Documents';

const COLLECTION_NAME = 'tools';

interface ToolDocument {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category_name: string;
  pricing_model: string;
  platforms: string[];
  tags: string[];
  features: string[];
  integrations: string[];
  company_name: string;
  avg_rating: number;
  popularity_score: number;
  ranking_score: number;
  is_verified: boolean;
  api_available: boolean;
  created_at: number;
}

interface SearchFilters {
  category?: string;
  pricing?: string;
  platform?: string;
  tags?: string;
}

@Injectable()
export class TypesenseService implements OnModuleInit {
  private readonly logger = new Logger(TypesenseService.name);
  private client: Client;

  constructor(private readonly configService: ConfigService) {
    this.client = new Client({
      nodes: [
        {
          host: this.configService.get<string>('TYPESENSE_HOST', 'localhost'),
          port: this.configService.get<number>('TYPESENSE_PORT', 8108),
          protocol: this.configService.get<string>('TYPESENSE_PROTOCOL', 'http'),
        },
      ],
      apiKey: this.configService.get<string>('TYPESENSE_API_KEY', 'xyz'),
      connectionTimeoutSeconds: 5,
      retryIntervalSeconds: 0.1,
      healthcheckIntervalSeconds: 15,
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.initializeCollection();
    } catch (err) {
      this.logger.error('Typesense initialization failed — search will fall back to PostgreSQL', err);
    }
  }

  async initializeCollection(): Promise<void> {
    try {
      await this.client.collections(COLLECTION_NAME).retrieve();
      this.logger.log(`Typesense collection '${COLLECTION_NAME}' already exists`);
    } catch (err: any) {
      if (err?.httpStatus === 404 || err?.message?.includes('Not Found')) {
        await this.client.collections().create({
          name: COLLECTION_NAME,
          fields: [
            { name: 'name', type: 'string', infix: true },
            { name: 'slug', type: 'string', index: true },
            { name: 'tagline', type: 'string', optional: true },
            { name: 'description', type: 'string' },
            { name: 'category_name', type: 'string', facet: true },
            { name: 'pricing_model', type: 'string', facet: true },
            { name: 'platforms', type: 'string[]', facet: true, optional: true },
            { name: 'tags', type: 'string[]', facet: true, optional: true },
            { name: 'features', type: 'string[]', optional: true },
            { name: 'integrations', type: 'string[]', optional: true },
            { name: 'company_name', type: 'string', optional: true },
            { name: 'avg_rating', type: 'float', optional: true },
            { name: 'popularity_score', type: 'float', optional: true },
            { name: 'ranking_score', type: 'float' },
            { name: 'is_verified', type: 'bool', facet: true, optional: true },
            { name: 'api_available', type: 'bool', facet: true, optional: true },
            { name: 'created_at', type: 'int64', optional: true },
          ],
          default_sorting_field: 'ranking_score',
        });
        this.logger.log(`Typesense collection '${COLLECTION_NAME}' created`);
      } else {
        throw err;
      }
    }
  }

  async indexTool(tool: Partial<ToolDocument> & { id: string }): Promise<void> {
    try {
      await this.client
        .collections(COLLECTION_NAME)
        .documents()
        .upsert(tool as ToolDocument);
    } catch (err) {
      this.logger.error(`Failed to index tool ${tool.id} in Typesense`, err);
    }
  }

  async deleteTool(slug: string): Promise<void> {
    try {
      await this.client
        .collections(COLLECTION_NAME)
        .documents()
        .delete({ filter_by: `slug:=${slug}` });
    } catch (err) {
      this.logger.error(`Failed to delete tool '${slug}' from Typesense`, err);
    }
  }

  async search(
    query: string,
    filters: SearchFilters = {},
    sort = 'ranking_score:desc',
    limit = 20,
  ): Promise<SearchResponse<ToolDocument>> {
    try {
      const filterParts: string[] = [];
      if (filters.category) filterParts.push(`category_name:=${filters.category}`);
      if (filters.pricing)  filterParts.push(`pricing_model:=${filters.pricing}`);
      if (filters.platform) filterParts.push(`platforms:=${filters.platform}`);
      if (filters.tags)     filterParts.push(`tags:=${filters.tags}`);

      return await this.client
        .collections<ToolDocument>(COLLECTION_NAME)
        .documents()
        .search({
          q: query || '*',
          query_by: 'name,tagline,description,tags,features,category_name',
          query_by_weights: '5,4,3,2,1,1',
          filter_by: filterParts.join(' && ') || undefined,
          sort_by: sort,
          per_page: Math.min(limit, 100),
          facet_by: 'category_name,pricing_model,platforms',
          highlight_full_fields: 'name,tagline,description',
          snippet_threshold: 30,
        } as any);
    } catch (err) {
      this.logger.error('Typesense search failed', err);
      return { hits: [], found: 0, search_time_ms: 0 } as any;
    }
  }

  async autocomplete(q: string): Promise<string[]> {
    if (!q || q.length < 2) return [];

    try {
      const [nameResults, tagResults] = await Promise.all([
        this.client
          .collections<ToolDocument>(COLLECTION_NAME)
          .documents()
          .search({
            q,
            query_by: 'name,tagline',
            per_page: 6,
            sort_by: 'ranking_score:desc',
            prefix: true,
          } as any),
        this.client
          .collections<ToolDocument>(COLLECTION_NAME)
          .documents()
          .search({
            q,
            query_by: 'tags',
            per_page: 4,
            sort_by: 'ranking_score:desc',
            prefix: true,
          } as any),
      ]);

      const suggestions = new Set<string>();

      for (const hit of nameResults.hits ?? []) {
        const doc = hit.document as ToolDocument;
        if (doc.name) suggestions.add(doc.name);
      }

      for (const hit of tagResults.hits ?? []) {
        const doc = hit.document as ToolDocument;
        if (doc.tags) {
          for (const tag of doc.tags) {
            if (tag.toLowerCase().startsWith(q.toLowerCase())) {
              suggestions.add(tag);
            }
          }
        }
      }

      return Array.from(suggestions).slice(0, 8);
    } catch (err) {
      this.logger.error('Typesense autocomplete failed', err);
      return [];
    }
  }
}
