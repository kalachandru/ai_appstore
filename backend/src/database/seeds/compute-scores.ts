import { Pool } from 'pg';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/ai_platform';

const pool = new Pool({ connectionString: DATABASE_URL });

interface ToolRow {
  id: string;
  name: string;
  avg_rating: number;
  features: string[] | string;
  integrations: string[] | string;
}

function parseJsonField(value: string[] | string): string[] {
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value as string);
  } catch {
    return [];
  }
}

function computeRankingScore(tool: ToolRow): {
  popularity_score: number;
  quality_rating: number;
  feature_score: number;
  freshness_score: number;
  integration_score: number;
  ranking_score: number;
} {
  const features = parseJsonField(tool.features);
  const integrations = parseJsonField(tool.integrations);

  // Seeded tools have no engagement yet — start at 50
  const popularity_score = 50.0;

  // quality_rating: avg_rating / 5.0 * 100
  const quality_rating = (tool.avg_rating / 5.0) * 100;

  // feature_score: each feature worth 12 points, capped at 100
  const feature_score = Math.min(features.length * 12, 100);

  // freshness_score: seeded tools are considered recent
  const freshness_score = 80.0;

  // integration_score: each integration worth 15 points, capped at 100
  const integration_score = Math.min(integrations.length * 15, 100);

  // context_score: default baseline
  const context_score = 65.0;

  // Weighted ranking score
  const ranking_score =
    popularity_score * 0.25 +
    quality_rating * 0.25 +
    feature_score * 0.18 +
    freshness_score * 0.12 +
    integration_score * 0.10 +
    context_score * 0.10;

  return {
    popularity_score,
    quality_rating,
    feature_score,
    freshness_score,
    integration_score,
    ranking_score,
  };
}

async function main(): Promise<void> {
  console.log('Computing initial ranking scores for all tools...');
  console.log(`Connecting to: ${DATABASE_URL.replace(/:[^:@]+@/, ':****@')}`);

  const client = await pool.connect();

  try {
    const result = await client.query<ToolRow>(
      'SELECT id, name, avg_rating, features, integrations FROM ai_tools',
    );

    if (result.rows.length === 0) {
      console.log('No tools found. Run the seed script first.');
      return;
    }

    console.log(`Found ${result.rows.length} tools. Computing scores...\n`);

    await client.query('BEGIN');

    for (const tool of result.rows) {
      const scores = computeRankingScore(tool);

      await client.query(
        `UPDATE ai_tools SET ranking_score = $1 WHERE id = $2`,
        [Math.round(scores.ranking_score * 100) / 100, tool.id],
      );

      console.log(`  ${tool.name.padEnd(30)} | ` +
        `popularity: ${scores.popularity_score.toFixed(1).padStart(5)} | ` +
        `quality: ${scores.quality_rating.toFixed(1).padStart(5)} | ` +
        `features: ${scores.feature_score.toFixed(1).padStart(5)} | ` +
        `freshness: ${scores.freshness_score.toFixed(1).padStart(5)} | ` +
        `integrations: ${scores.integration_score.toFixed(1).padStart(5)} | ` +
        `FINAL: ${scores.ranking_score.toFixed(2).padStart(6)}`
      );
    }

    await client.query('COMMIT');

    console.log(`\nScores updated successfully for ${result.rows.length} tools.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Score computation failed, transaction rolled back:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
    console.log('Database connection closed.');
  }
}

main().catch((err) => {
  console.error('Fatal error during score computation:', err);
  process.exit(1);
});
