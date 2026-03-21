import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://mohan-13582@localhost:5432/ai_platform';

const useSSL = !!(process.env.RAILWAY_ENVIRONMENT || process.env.NODE_ENV === 'production');
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

async function runMigrationIfNeeded(client: any): Promise<void> {
  const tableCheck = await client.query(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = 'categories'
    );
  `);

  if (!tableCheck.rows[0].exists) {
    console.log('Tables not found. Running migration 001...');
    const migrationPath = path.join(
      __dirname,
      '../migrations/001_initial.sql',
    );
    if (fs.existsSync(migrationPath)) {
      const sql = fs.readFileSync(migrationPath, 'utf8');
      await client.query(sql);
      console.log('Migration 001 completed.');
    } else {
      console.warn(
        `Migration file not found at ${migrationPath}. Skipping.`,
      );
    }
  } else {
    console.log('Tables already exist. Skipping migration 001.');
  }

  // Always run additive migrations (they use IF NOT EXISTS / ADD COLUMN IF NOT EXISTS)
  const migration002 = path.join(__dirname, '../migrations/002_password_reset.sql');
  if (fs.existsSync(migration002)) {
    const sql = fs.readFileSync(migration002, 'utf8');
    await client.query(sql);
    console.log('Migration 002 applied.');
  }

  // Migration 003: Performance indexes (IF NOT EXISTS — always safe to run)
  const migration003 = path.join(__dirname, '../migrations/003_performance_indexes.sql');
  if (fs.existsSync(migration003)) {
    const sql = fs.readFileSync(migration003, 'utf8');
    await client.query(sql);
    console.log('Migration 003 applied.');
  }
}

async function seedCategories(client: any): Promise<void> {
  console.log('Seeding categories...');
  const categories = [
    { name: 'Design', slug: 'design', icon_url: '🎨', description: 'AI tools for visual design, graphics, and creative work' },
    { name: 'Writing & Content', slug: 'writing-content', icon_url: '✍️', description: 'AI tools for content creation, copywriting, and editing' },
    { name: 'Development & Code', slug: 'development-code', icon_url: '💻', description: 'AI tools for software development, coding, and automation' },
    { name: 'Marketing & SEO', slug: 'marketing-seo', icon_url: '📈', description: 'AI tools for digital marketing, SEO, and growth' },
    { name: 'Video & Audio', slug: 'video-audio', icon_url: '🎬', description: 'AI tools for video creation, editing, and audio production' },
    { name: 'Productivity & Workflow', slug: 'productivity-workflow', icon_url: '⚡', description: 'AI tools for productivity, task management, and workflow automation' },
    { name: 'Data & Analytics', slug: 'data-analytics', icon_url: '📊', description: 'AI tools for data analysis, visualization, and business intelligence' },
    { name: 'Customer Support', slug: 'customer-support', icon_url: '💬', description: 'AI tools for customer service, support, and engagement' },
    { name: 'Sales & CRM', slug: 'sales-crm', icon_url: '🤝', description: 'AI tools for sales automation, CRM, and lead management' },
    { name: 'Research & Education', slug: 'research-education', icon_url: '🔬', description: 'AI tools for research, learning, and knowledge management' },
  ];

  for (const cat of categories) {
    await client.query(
      `INSERT INTO categories (name, slug, icon_url, description)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (slug) DO NOTHING`,
      [cat.name, cat.slug, cat.icon_url, cat.description],
    );
  }
  console.log(`  Inserted ${categories.length} categories.`);
}

async function seedTags(client: any): Promise<void> {
  console.log('Seeding tool tags...');
  const tags = [
    'easy-to-use',
    'no-code',
    'advanced',
    'pro',
    'beginner-friendly',
    'api-first',
    'open-source',
    'mobile-friendly',
    'collaboration',
    'templates',
    'automation',
    'ai-powered',
    'real-time',
    'integrations',
    'free-tier',
  ];

  for (const tag of tags) {
    await client.query(
      `INSERT INTO tool_tags (name, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO NOTHING`,
      [tag, tag],
    );
  }
  console.log(`  Inserted ${tags.length} tags.`);
}

async function seedTools(client: any): Promise<void> {
  console.log('Seeding AI tools...');

  const categoryRows = await client.query('SELECT id, slug FROM categories');
  const categoryMap: Record<string, string> = {};
  for (const row of categoryRows.rows) {
    categoryMap[row.slug] = row.id;
  }

  const tools = [
    {
      name: 'Figma',
      slug: 'figma',
      tagline: 'The collaborative design tool',
      description:
        'Figma is the leading collaborative design tool for building meaningful products. Seamlessly design, prototype, develop, and collect feedback in a single platform.',
      website_url: 'https://www.figma.com',
      category_slug: 'design',
      pricing_model: 'freemium',
      platforms: ['web', 'mac', 'windows'],
      features: ['Vector editing', 'Prototyping', 'Components', 'Auto-layout', 'Dev handoff'],
      integrations: ['Slack', 'Jira', 'GitHub'],
      api_available: true,
      avg_rating: 4.8,
      ranking_score: 92,
      is_verified: true,
    },
    {
      name: 'Canva',
      slug: 'canva',
      tagline: 'Design anything, publish anywhere',
      description:
        'Canva is an online design and publishing tool with a mission to empower everyone in the world to design anything and publish anywhere.',
      website_url: 'https://www.canva.com',
      category_slug: 'design',
      pricing_model: 'freemium',
      platforms: ['web', 'ios', 'android'],
      features: ['Templates', 'Image editing', 'Brand kit', 'Presentations', 'Social media'],
      integrations: [],
      api_available: false,
      avg_rating: 4.7,
      ranking_score: 88,
      is_verified: true,
    },
    {
      name: 'Adobe Firefly',
      slug: 'adobe-firefly',
      tagline: 'Generative AI made for creators',
      description:
        'Adobe Firefly is a family of creative generative AI models that bring powerful generative AI tools into your creative workflow.',
      website_url: 'https://firefly.adobe.com',
      category_slug: 'design',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Text to image', 'Generative fill', 'Style transfer', 'Font generation'],
      integrations: [],
      api_available: false,
      avg_rating: 4.5,
      ranking_score: 82,
      is_verified: true,
    },
    {
      name: 'Midjourney',
      slug: 'midjourney',
      tagline: 'AI art generation via Discord',
      description:
        'Midjourney is an independent research lab exploring new mediums of thought and expanding the imaginative powers of the human species through AI image generation.',
      website_url: 'https://www.midjourney.com',
      category_slug: 'design',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Text to image', 'Style presets', 'High resolution', 'Image variations'],
      integrations: [],
      api_available: false,
      avg_rating: 4.6,
      ranking_score: 85,
      is_verified: true,
    },
    {
      name: 'DALL-E 3',
      slug: 'dall-e-3',
      tagline: "OpenAI's image generation model",
      description:
        'DALL-E 3 is OpenAI\'s latest image generation model that can create realistic images and art from a description in natural language.',
      website_url: 'https://openai.com/dall-e-3',
      category_slug: 'design',
      pricing_model: 'freemium',
      platforms: ['web', 'api'],
      features: ['Text to image', 'Image editing', 'Variations', 'API access'],
      integrations: [],
      api_available: true,
      avg_rating: 4.4,
      ranking_score: 80,
      is_verified: true,
    },
    {
      name: 'ChatGPT',
      slug: 'chatgpt',
      tagline: 'AI assistant for any task',
      description:
        'ChatGPT is an AI chatbot developed by OpenAI that uses the GPT family of large language models to generate human-like text responses and assist with a wide range of tasks.',
      website_url: 'https://chat.openai.com',
      category_slug: 'writing-content',
      pricing_model: 'freemium',
      platforms: ['web', 'ios', 'android'],
      features: ['Text generation', 'Code writing', 'Summarization', 'Translation', 'Q&A'],
      integrations: ['Slack', 'Zapier'],
      api_available: true,
      avg_rating: 4.8,
      ranking_score: 95,
      is_verified: true,
    },
    {
      name: 'Claude',
      slug: 'claude',
      tagline: 'AI assistant by Anthropic',
      description:
        'Claude is an AI assistant made by Anthropic, designed to be helpful, harmless, and honest. It excels at long-form writing, analysis, coding, and research tasks.',
      website_url: 'https://claude.ai',
      category_slug: 'writing-content',
      pricing_model: 'freemium',
      platforms: ['web', 'api'],
      features: ['Long-form writing', 'Analysis', 'Coding', 'Research', 'Document processing'],
      integrations: [],
      api_available: true,
      avg_rating: 4.7,
      ranking_score: 90,
      is_verified: true,
    },
    {
      name: 'Jasper',
      slug: 'jasper',
      tagline: 'AI content platform for teams',
      description:
        'Jasper is an AI content platform that helps marketing teams create on-brand content faster with powerful AI writing tools and templates.',
      website_url: 'https://www.jasper.ai',
      category_slug: 'writing-content',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Blog posts', 'Ad copy', 'Email sequences', 'SEO optimization', 'Brand voice'],
      integrations: [],
      api_available: false,
      avg_rating: 4.4,
      ranking_score: 78,
      is_verified: true,
    },
    {
      name: 'Copy.ai',
      slug: 'copy-ai',
      tagline: 'AI-powered copywriting tool',
      description:
        'Copy.ai is an AI-powered copywriting tool that generates high-quality marketing copy, blog content, social media posts, and more in seconds.',
      website_url: 'https://www.copy.ai',
      category_slug: 'writing-content',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['Sales copy', 'Blog content', 'Social media', 'Email writing', 'Templates'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 74,
      is_verified: true,
    },
    {
      name: 'Grammarly',
      slug: 'grammarly',
      tagline: 'Writing assistant for everywhere',
      description:
        'Grammarly is an AI-powered writing assistant that helps you write mistake-free in Gmail, Facebook, Twitter, LinkedIn, and nearly anywhere else you write on the web.',
      website_url: 'https://www.grammarly.com',
      category_slug: 'writing-content',
      pricing_model: 'freemium',
      platforms: ['web', 'mac', 'windows', 'ios', 'android'],
      features: ['Grammar check', 'Style suggestions', 'Tone detection', 'Plagiarism check'],
      integrations: [],
      api_available: false,
      avg_rating: 4.6,
      ranking_score: 86,
      is_verified: true,
    },
    {
      name: 'GitHub Copilot',
      slug: 'github-copilot',
      tagline: 'Your AI pair programmer',
      description:
        'GitHub Copilot is an AI coding assistant that helps you write code faster and with less work. It draws context from comments and code to suggest individual lines and whole functions.',
      website_url: 'https://github.com/features/copilot',
      category_slug: 'development-code',
      pricing_model: 'paid',
      platforms: ['web', 'mac', 'windows', 'linux'],
      features: ['Code completion', 'Code generation', 'Debugging', 'Test writing', 'Multi-language'],
      integrations: [],
      api_available: false,
      avg_rating: 4.6,
      ranking_score: 88,
      is_verified: true,
    },
    {
      name: 'Cursor',
      slug: 'cursor',
      tagline: 'The AI-first code editor',
      description:
        'Cursor is an AI-first code editor built on VS Code. It features AI-powered code completion, chat with your codebase, and intelligent bug fixing.',
      website_url: 'https://cursor.sh',
      category_slug: 'development-code',
      pricing_model: 'freemium',
      platforms: ['mac', 'windows', 'linux'],
      features: ['AI code editor', 'Chat with codebase', 'Auto-complete', 'Bug fixing', 'Refactoring'],
      integrations: [],
      api_available: false,
      avg_rating: 4.7,
      ranking_score: 86,
      is_verified: true,
    },
    {
      name: 'Replit',
      slug: 'replit',
      tagline: 'Build software collaboratively in the browser',
      description:
        'Replit is a collaborative browser-based IDE that supports 50+ programming languages. It features AI coding assistance, deployment, and real-time collaboration.',
      website_url: 'https://replit.com',
      category_slug: 'development-code',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['Online IDE', 'AI coding', 'Deployment', 'Collaboration', '50+ languages'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 75,
      is_verified: true,
    },
    {
      name: 'Tabnine',
      slug: 'tabnine',
      tagline: 'AI code completions for developers',
      description:
        'Tabnine is an AI code completion assistant that helps developers write code faster with whole-line and full-function code completions in their preferred IDE.',
      website_url: 'https://www.tabnine.com',
      category_slug: 'development-code',
      pricing_model: 'freemium',
      platforms: ['mac', 'windows', 'linux'],
      features: ['Code completion', 'IDE plugins', 'Privacy mode', 'Team learning'],
      integrations: [],
      api_available: false,
      avg_rating: 4.2,
      ranking_score: 72,
      is_verified: true,
    },
    {
      name: 'Semrush',
      slug: 'semrush',
      tagline: 'All-in-one digital marketing platform',
      description:
        'Semrush is an all-in-one digital marketing platform that helps businesses grow online with SEO, PPC, content, and competitive research tools.',
      website_url: 'https://www.semrush.com',
      category_slug: 'marketing-seo',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Keyword research', 'Competitor analysis', 'Backlink audit', 'Content optimization', 'Rank tracking'],
      integrations: [],
      api_available: false,
      avg_rating: 4.5,
      ranking_score: 84,
      is_verified: true,
    },
    {
      name: 'Surfer SEO',
      slug: 'surfer-seo',
      tagline: 'Data-driven SEO content optimization',
      description:
        'Surfer SEO is a cloud-based on-page optimization tool that helps you create and optimize content to rank higher in search engines using data-driven insights.',
      website_url: 'https://surferseo.com',
      category_slug: 'marketing-seo',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Content editor', 'SERP analysis', 'Keyword research', 'Content planner', 'NLP optimization'],
      integrations: [],
      api_available: false,
      avg_rating: 4.4,
      ranking_score: 78,
      is_verified: true,
    },
    {
      name: 'HubSpot',
      slug: 'hubspot',
      tagline: 'The all-in-one CRM platform',
      description:
        'HubSpot is an all-in-one CRM platform that offers marketing, sales, and customer service software to help businesses grow better.',
      website_url: 'https://www.hubspot.com',
      category_slug: 'marketing-seo',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['Email marketing', 'CRM', 'Landing pages', 'Analytics', 'Automation'],
      integrations: [],
      api_available: true,
      avg_rating: 4.4,
      ranking_score: 82,
      is_verified: true,
    },
    {
      name: 'Runway',
      slug: 'runway',
      tagline: 'AI creative tools for video',
      description:
        'Runway is an applied AI research company building the next generation of creativity tools. It offers AI-powered video generation, editing, and visual effects.',
      website_url: 'https://runwayml.com',
      category_slug: 'video-audio',
      pricing_model: 'paid',
      platforms: ['web'],
      features: ['Text to video', 'Video editing', 'Green screen', 'Motion tracking', 'Audio tools'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 76,
      is_verified: true,
    },
    {
      name: 'ElevenLabs',
      slug: 'elevenlabs',
      tagline: 'The most realistic AI voice platform',
      description:
        'ElevenLabs is an AI voice technology company that creates the most realistic and versatile AI voices for content creators, publishers, and enterprises.',
      website_url: 'https://elevenlabs.io',
      category_slug: 'video-audio',
      pricing_model: 'freemium',
      platforms: ['web', 'api'],
      features: ['Voice cloning', 'Text to speech', 'Dubbing', 'Voice library', 'API'],
      integrations: [],
      api_available: true,
      avg_rating: 4.6,
      ranking_score: 83,
      is_verified: true,
    },
    {
      name: 'Descript',
      slug: 'descript',
      tagline: 'Edit video like a doc',
      description:
        'Descript is a collaborative audio/video editor that works like a doc. Edit your transcript to edit your media, with AI-powered features for podcasting and video production.',
      website_url: 'https://www.descript.com',
      category_slug: 'video-audio',
      pricing_model: 'freemium',
      platforms: ['mac', 'windows'],
      features: ['Video editing', 'Transcription', 'Podcast editing', 'Screen recording', 'Overdub'],
      integrations: [],
      api_available: false,
      avg_rating: 4.4,
      ranking_score: 77,
      is_verified: true,
    },
    {
      name: 'Notion AI',
      slug: 'notion-ai',
      tagline: 'AI workspace for your notes and docs',
      description:
        'Notion AI is built into Notion\'s all-in-one workspace to help you write better, think bigger, and augment your work with AI-powered assistance.',
      website_url: 'https://www.notion.so/product/ai',
      category_slug: 'productivity-workflow',
      pricing_model: 'freemium',
      platforms: ['web', 'mac', 'windows', 'ios', 'android'],
      features: ['AI writing', 'Summarize', 'Action items', 'Q&A', 'Templates'],
      integrations: [],
      api_available: false,
      avg_rating: 4.5,
      ranking_score: 84,
      is_verified: true,
    },
    {
      name: 'Zapier',
      slug: 'zapier',
      tagline: 'Automate your work across 6000+ apps',
      description:
        'Zapier is an online automation tool that connects your apps and services. You can connect two or more apps to automate repetitive tasks without coding or relying on developers.',
      website_url: 'https://zapier.com',
      category_slug: 'productivity-workflow',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['App integrations', 'Workflow automation', 'Multi-step zaps', 'AI actions', 'Filters'],
      integrations: [],
      api_available: true,
      avg_rating: 4.5,
      ranking_score: 82,
      is_verified: true,
    },
    {
      name: 'Make (Integromat)',
      slug: 'make-integromat',
      tagline: 'Visual automation platform',
      description:
        'Make (formerly Integromat) is a powerful visual platform that lets you design, build, and automate anything from tasks and workflows to apps and systems.',
      website_url: 'https://www.make.com',
      category_slug: 'productivity-workflow',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['Visual workflows', 'API integration', 'Data transformation', 'Scheduling', 'Error handling'],
      integrations: [],
      api_available: false,
      avg_rating: 4.4,
      ranking_score: 79,
      is_verified: true,
    },
    {
      name: 'Tableau',
      slug: 'tableau',
      tagline: "The world's leading analytics platform",
      description:
        'Tableau is the world\'s leading analytics platform that helps people see and understand data. It offers powerful data visualization and business intelligence capabilities.',
      website_url: 'https://www.tableau.com',
      category_slug: 'data-analytics',
      pricing_model: 'paid',
      platforms: ['web', 'mac', 'windows'],
      features: ['Data visualization', 'Dashboards', 'Real-time analytics', 'Statistical analysis', 'Collaboration'],
      integrations: [],
      api_available: false,
      avg_rating: 4.4,
      ranking_score: 78,
      is_verified: true,
    },
    {
      name: 'Power BI',
      slug: 'power-bi',
      tagline: 'Transform data into actionable insights',
      description:
        'Microsoft Power BI is a business analytics service that delivers insights to enable fast, informed decisions. It provides interactive visualizations and business intelligence capabilities.',
      website_url: 'https://powerbi.microsoft.com',
      category_slug: 'data-analytics',
      pricing_model: 'freemium',
      platforms: ['web', 'mac', 'windows'],
      features: ['Business intelligence', 'Interactive reports', 'Real-time dashboards', 'AI insights', 'Excel integration'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 76,
      is_verified: true,
    },
    {
      name: 'Intercom',
      slug: 'intercom',
      tagline: 'Customer messaging and support platform',
      description:
        'Intercom is a customer messaging platform that helps businesses build better customer relationships through personalized, messenger-based experiences.',
      website_url: 'https://www.intercom.com',
      category_slug: 'customer-support',
      pricing_model: 'paid',
      platforms: ['web', 'ios', 'android'],
      features: ['AI chatbot', 'Live chat', 'Help center', 'Ticketing', 'Customer data'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 75,
      is_verified: true,
    },
    {
      name: 'Zendesk',
      slug: 'zendesk',
      tagline: 'The complete customer service solution',
      description:
        'Zendesk is a complete customer service solution that\'s easy to use and scales with your business. It provides powerful tools for customer support teams.',
      website_url: 'https://www.zendesk.com',
      category_slug: 'customer-support',
      pricing_model: 'paid',
      platforms: ['web', 'ios', 'android'],
      features: ['Ticketing', 'Help center', 'AI support', 'Live chat', 'Analytics'],
      integrations: [],
      api_available: false,
      avg_rating: 4.2,
      ranking_score: 73,
      is_verified: true,
    },
    {
      name: 'Salesforce Einstein',
      slug: 'salesforce-einstein',
      tagline: 'AI-powered CRM platform',
      description:
        'Salesforce Einstein is the AI technology embedded in Salesforce products. It delivers AI-powered predictions, recommendations, and automation to every business process.',
      website_url: 'https://www.salesforce.com/products/einstein/overview/',
      category_slug: 'sales-crm',
      pricing_model: 'paid',
      platforms: ['web', 'ios', 'android'],
      features: ['AI predictions', 'Lead scoring', 'Automated insights', 'Opportunity management'],
      integrations: [],
      api_available: false,
      avg_rating: 4.2,
      ranking_score: 74,
      is_verified: true,
    },
    {
      name: 'Perplexity AI',
      slug: 'perplexity-ai',
      tagline: 'The AI-powered answer engine',
      description:
        'Perplexity AI is an AI-powered answer engine that provides accurate, trusted, and real-time answers to any question with cited sources.',
      website_url: 'https://www.perplexity.ai',
      category_slug: 'research-education',
      pricing_model: 'freemium',
      platforms: ['web', 'ios', 'android'],
      features: ['AI search', 'Citations', 'Follow-up questions', 'File upload', 'Real-time web'],
      integrations: [],
      api_available: false,
      avg_rating: 4.5,
      ranking_score: 82,
      is_verified: true,
    },
    {
      name: 'Elicit',
      slug: 'elicit',
      tagline: 'AI research assistant',
      description:
        'Elicit is an AI research assistant that helps researchers find, analyze, and synthesize academic literature. It uses AI to automate research workflows.',
      website_url: 'https://elicit.org',
      category_slug: 'research-education',
      pricing_model: 'freemium',
      platforms: ['web'],
      features: ['Research synthesis', 'Paper analysis', 'Data extraction', 'Literature review', 'Summarization'],
      integrations: [],
      api_available: false,
      avg_rating: 4.3,
      ranking_score: 74,
      is_verified: true,
    },
  ];

  let count = 0;
  for (const tool of tools) {
    const categoryId = categoryMap[tool.category_slug];
    if (!categoryId) {
      console.warn(`  Category not found for tool: ${tool.name} (${tool.category_slug})`);
      continue;
    }

    await client.query(
      `INSERT INTO ai_tools (
        name, slug, tagline, description, website_url, category_id,
        pricing_model, platforms, features, integrations, api_available,
        avg_rating, ranking_score, is_verified
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      ON CONFLICT (slug) DO NOTHING`,
      [
        tool.name,
        tool.slug,
        tool.tagline,
        tool.description,
        tool.website_url,
        categoryId,
        tool.pricing_model,
        tool.platforms,
        tool.features,
        tool.integrations,
        tool.api_available,
        tool.avg_rating,
        tool.ranking_score,
        tool.is_verified,
      ],
    );
    count++;
  }
  console.log(`  Inserted ${count} AI tools.`);
}

async function seedTaskKeywords(client: any): Promise<void> {
  console.log('Seeding task keywords...');

  const keywords = [
    { keyword: 'design', category: 'design', weight: 1.5, synonyms: ['create', 'make', 'build', 'craft'] },
    { keyword: 'wireframe', category: 'design', weight: 1.3, synonyms: ['mockup', 'prototype', 'sketch', 'layout'] },
    { keyword: 'logo', category: 'design', weight: 1.2, synonyms: ['brand', 'icon', 'symbol'] },
    { keyword: 'image generation', category: 'design', weight: 1.4, synonyms: ['text to image', 'ai art', 'generate image', 'create image'] },
    { keyword: 'write', category: 'writing-content', weight: 1.5, synonyms: ['create content', 'draft', 'compose', 'author'] },
    { keyword: 'blog', category: 'writing-content', weight: 1.2, synonyms: ['article', 'post', 'content', 'essay'] },
    { keyword: 'copywriting', category: 'writing-content', weight: 1.3, synonyms: ['marketing copy', 'ad copy', 'sales copy'] },
    { keyword: 'seo', category: 'marketing-seo', weight: 1.4, synonyms: ['search engine optimization', 'ranking', 'organic', 'keywords'] },
    { keyword: 'email marketing', category: 'marketing-seo', weight: 1.2, synonyms: ['email campaign', 'newsletter', 'drip campaign'] },
    { keyword: 'code', category: 'development-code', weight: 1.5, synonyms: ['programming', 'develop', 'build app', 'software'] },
    { keyword: 'api', category: 'development-code', weight: 1.3, synonyms: ['backend', 'endpoint', 'rest api', 'web service'] },
    { keyword: 'automate', category: 'productivity-workflow', weight: 1.4, synonyms: ['workflow automation', 'integration', 'connect apps'] },
    { keyword: 'video', category: 'video-audio', weight: 1.4, synonyms: ['video creation', 'video editing', 'film'] },
    { keyword: 'podcast', category: 'video-audio', weight: 1.2, synonyms: ['audio', 'recording', 'voiceover'] },
    { keyword: 'data analysis', category: 'data-analytics', weight: 1.4, synonyms: ['analyze data', 'business intelligence', 'BI', 'insights'] },
    { keyword: 'visualization', category: 'data-analytics', weight: 1.2, synonyms: ['charts', 'graphs', 'dashboard', 'data viz'] },
    { keyword: 'customer support', category: 'customer-support', weight: 1.3, synonyms: ['help desk', 'customer service', 'support ticket'] },
    { keyword: 'chatbot', category: 'customer-support', weight: 1.3, synonyms: ['conversational ai', 'virtual assistant', 'bot'] },
    { keyword: 'sales', category: 'sales-crm', weight: 1.3, synonyms: ['crm', 'lead generation', 'pipeline', 'prospecting'] },
    { keyword: 'research', category: 'research-education', weight: 1.3, synonyms: ['investigate', 'study', 'analyze', 'literature review'] },
    { keyword: 'presentation', category: 'productivity-workflow', weight: 1.2, synonyms: ['slide deck', 'pitch deck', 'slides', 'powerpoint'] },
    { keyword: 'landing page', category: 'marketing-seo', weight: 1.3, synonyms: ['website', 'web page', 'conversion page'] },
    { keyword: 'mobile app', category: 'development-code', weight: 1.3, synonyms: ['ios app', 'android app', 'mobile development'] },
    { keyword: 'ui design', category: 'design', weight: 1.4, synonyms: ['user interface', 'ux design', 'interface design'] },
    { keyword: 'text to speech', category: 'video-audio', weight: 1.3, synonyms: ['tts', 'voice generation', 'speech synthesis', 'voice over'] },
    { keyword: 'summarize', category: 'writing-content', weight: 1.2, synonyms: ['summary', 'tldr', 'condense', 'abstract'] },
    { keyword: 'translate', category: 'writing-content', weight: 1.1, synonyms: ['translation', 'localize', 'multilingual'] },
    { keyword: 'analytics', category: 'data-analytics', weight: 1.2, synonyms: ['metrics', 'reporting', 'tracking', 'kpis'] },
    { keyword: 'automation', category: 'productivity-workflow', weight: 1.3, synonyms: ['automate tasks', 'workflow', 'scheduling'] },
    { keyword: 'marketing', category: 'marketing-seo', weight: 1.3, synonyms: ['digital marketing', 'content marketing', 'social media'] },
  ];

  const catRows = await client.query('SELECT id, slug FROM categories');
  const catMap: Record<string, string> = {};
  for (const row of catRows.rows) catMap[row.slug] = row.id;

  let count = 0;
  for (const kw of keywords) {
    const categoryId = catMap[kw.category] || null;
    await client.query(
      `INSERT INTO task_keywords (keyword, category_id, weight, synonyms)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (keyword) DO NOTHING`,
      [kw.keyword, categoryId, kw.weight, kw.synonyms],
    );
    count++;
  }
  console.log(`  Inserted ${count} task keywords.`);
}

async function seedWorkflowTemplates(client: any): Promise<void> {
  console.log('Seeding workflow templates...');

  // Fetch tool IDs for step recommendations
  const toolRows = await client.query('SELECT id, slug FROM ai_tools');
  const toolMap: Record<string, string> = {};
  for (const row of toolRows.rows) {
    toolMap[row.slug] = row.id;
  }

  const getToolIds = (slugs: string[]): string[] =>
    slugs.map((s) => toolMap[s]).filter(Boolean);

  const templates = [
    {
      name: 'Design a Mobile App UI',
      description: 'A complete workflow for designing a mobile app user interface from research to developer handoff.',
      task_pattern: '(design|create|build).*(mobile|app|ui|ux|interface)',
      category_slug: 'design',
      complexity: 'intermediate',
      estimated_time: '2-4 weeks',
      steps: [
        {
          step_number: 1,
          name: 'Research',
          description: 'Understand users and competitors',
          tool_recommendations: getToolIds(['perplexity-ai', 'claude', 'notion-ai']),
        },
        {
          step_number: 2,
          name: 'Wireframe',
          description: 'Create low-fidelity wireframes',
          tool_recommendations: getToolIds(['figma', 'canva']),
        },
        {
          step_number: 3,
          name: 'Visual Design',
          description: 'Create high-fidelity designs',
          tool_recommendations: getToolIds(['figma', 'adobe-firefly', 'canva']),
        },
        {
          step_number: 4,
          name: 'Prototype',
          description: 'Build interactive prototype',
          tool_recommendations: getToolIds(['figma']),
        },
        {
          step_number: 5,
          name: 'User Testing',
          description: 'Test with real users',
          tool_recommendations: getToolIds(['notion-ai', 'claude']),
        },
        {
          step_number: 6,
          name: 'Handoff',
          description: 'Prepare developer handoff',
          tool_recommendations: getToolIds(['figma', 'notion-ai']),
        },
      ],
    },
    {
      name: 'Build a Landing Page',
      description: 'Step-by-step workflow to create a high-converting landing page.',
      task_pattern: '(build|create|make|design).*(landing page|website|web page)',
      category_slug: 'development-code',
      complexity: 'beginner',
      estimated_time: '1-3 days',
      steps: [
        {
          step_number: 1,
          name: 'Copywriting',
          description: 'Write compelling headlines and copy',
          tool_recommendations: getToolIds(['chatgpt', 'claude', 'jasper']),
        },
        {
          step_number: 2,
          name: 'Wireframe',
          description: 'Layout and structure',
          tool_recommendations: getToolIds(['figma', 'canva']),
        },
        {
          step_number: 3,
          name: 'Visual Design',
          description: 'Design the page',
          tool_recommendations: getToolIds(['figma', 'canva', 'adobe-firefly']),
        },
        {
          step_number: 4,
          name: 'Development',
          description: 'Build the page',
          tool_recommendations: getToolIds(['github-copilot', 'cursor', 'replit']),
        },
        {
          step_number: 5,
          name: 'Analytics Setup',
          description: 'Add tracking',
          tool_recommendations: getToolIds(['hubspot', 'semrush']),
        },
      ],
    },
    {
      name: 'Create a Marketing Video',
      description: 'End-to-end workflow for producing a professional marketing video.',
      task_pattern: '(create|make|produce).*(video|promo|marketing video|ad)',
      category_slug: 'video-audio',
      complexity: 'intermediate',
      estimated_time: '3-5 days',
      steps: [
        {
          step_number: 1,
          name: 'Scripting',
          description: 'Write the video script',
          tool_recommendations: getToolIds(['chatgpt', 'claude', 'jasper']),
        },
        {
          step_number: 2,
          name: 'Voiceover',
          description: 'Record or generate voiceover',
          tool_recommendations: getToolIds(['elevenlabs', 'descript']),
        },
        {
          step_number: 3,
          name: 'Video Generation',
          description: 'Create or edit video',
          tool_recommendations: getToolIds(['runway', 'descript']),
        },
        {
          step_number: 4,
          name: 'Editing',
          description: 'Polish the video',
          tool_recommendations: getToolIds(['runway', 'descript']),
        },
        {
          step_number: 5,
          name: 'Thumbnail',
          description: 'Create thumbnail',
          tool_recommendations: getToolIds(['canva', 'adobe-firefly', 'midjourney']),
        },
        {
          step_number: 6,
          name: 'Distribution',
          description: 'Publish and distribute',
          tool_recommendations: getToolIds(['hubspot', 'zapier']),
        },
      ],
    },
    {
      name: 'Write a Blog Post',
      description: 'Complete workflow for researching, writing, and publishing an SEO-optimized blog post.',
      task_pattern: '(write|create|draft).*(blog|article|post|content)',
      category_slug: 'writing-content',
      complexity: 'beginner',
      estimated_time: '2-4 hours',
      steps: [
        {
          step_number: 1,
          name: 'Topic Research',
          description: 'Find and validate your topic',
          tool_recommendations: getToolIds(['semrush', 'perplexity-ai', 'surfer-seo']),
        },
        {
          step_number: 2,
          name: 'Outline',
          description: 'Create a structured outline',
          tool_recommendations: getToolIds(['chatgpt', 'claude', 'notion-ai']),
        },
        {
          step_number: 3,
          name: 'Draft',
          description: 'Write the first draft',
          tool_recommendations: getToolIds(['chatgpt', 'claude', 'jasper']),
        },
        {
          step_number: 4,
          name: 'SEO Optimization',
          description: 'Optimize for search',
          tool_recommendations: getToolIds(['surfer-seo', 'semrush', 'grammarly']),
        },
        {
          step_number: 5,
          name: 'Image Creation',
          description: 'Add supporting visuals',
          tool_recommendations: getToolIds(['midjourney', 'dall-e-3', 'canva']),
        },
        {
          step_number: 6,
          name: 'Publishing',
          description: 'Publish and promote',
          tool_recommendations: getToolIds(['hubspot', 'zapier']),
        },
      ],
    },
    {
      name: 'Build a Chatbot',
      description: 'Complete workflow for designing, building, and deploying a customer service chatbot.',
      task_pattern: '(build|create|make|develop).*(chatbot|chat bot|virtual assistant|bot)',
      category_slug: 'customer-support',
      complexity: 'intermediate',
      estimated_time: '1-2 weeks',
      steps: [
        {
          step_number: 1,
          name: 'Use Case Definition',
          description: 'Define chatbot purpose and flows',
          tool_recommendations: getToolIds(['claude', 'chatgpt', 'notion-ai']),
        },
        {
          step_number: 2,
          name: 'Platform Selection',
          description: 'Choose chatbot platform',
          tool_recommendations: getToolIds(['intercom', 'zendesk']),
        },
        {
          step_number: 3,
          name: 'Flow Design',
          description: 'Design conversation flows',
          tool_recommendations: getToolIds(['figma', 'notion-ai']),
        },
        {
          step_number: 4,
          name: 'Training',
          description: 'Train with example conversations',
          tool_recommendations: getToolIds(['intercom', 'zendesk']),
        },
        {
          step_number: 5,
          name: 'Testing',
          description: 'Test and refine',
          tool_recommendations: getToolIds(['chatgpt', 'claude']),
        },
        {
          step_number: 6,
          name: 'Deployment',
          description: 'Deploy to channels',
          tool_recommendations: getToolIds(['intercom', 'zendesk', 'zapier']),
        },
      ],
    },
    {
      name: 'Analyze Business Data',
      description: 'Workflow for collecting, cleaning, visualizing, and extracting insights from business data.',
      task_pattern: '(analyze|analyse|visualize|explore).*(data|business data|metrics|sales data|analytics)',
      category_slug: 'data-analytics',
      complexity: 'intermediate',
      estimated_time: '1-3 days',
      steps: [
        {
          step_number: 1,
          name: 'Data Collection',
          description: 'Gather and import data',
          tool_recommendations: getToolIds(['zapier', 'make-integromat']),
        },
        {
          step_number: 2,
          name: 'Data Cleaning',
          description: 'Clean and prepare data',
          tool_recommendations: getToolIds(['tableau', 'power-bi']),
        },
        {
          step_number: 3,
          name: 'Visualization',
          description: 'Create charts and dashboards',
          tool_recommendations: getToolIds(['tableau', 'power-bi']),
        },
        {
          step_number: 4,
          name: 'Insights',
          description: 'Extract actionable insights',
          tool_recommendations: getToolIds(['claude', 'chatgpt', 'perplexity-ai']),
        },
        {
          step_number: 5,
          name: 'Report Creation',
          description: 'Create shareable report',
          tool_recommendations: getToolIds(['tableau', 'power-bi', 'notion-ai']),
        },
      ],
    },
    {
      name: 'Create a Pitch Deck',
      description: 'Workflow for researching, designing, and refining a compelling investor pitch deck.',
      task_pattern: '(create|build|make|design).*(pitch deck|presentation|deck|slides|powerpoint)',
      category_slug: 'productivity-workflow',
      complexity: 'beginner',
      estimated_time: '1-2 days',
      steps: [
        {
          step_number: 1,
          name: 'Research',
          description: 'Research market, competition, problem',
          tool_recommendations: getToolIds(['perplexity-ai', 'elicit', 'claude']),
        },
        {
          step_number: 2,
          name: 'Story Arc',
          description: 'Define narrative structure',
          tool_recommendations: getToolIds(['chatgpt', 'claude', 'notion-ai']),
        },
        {
          step_number: 3,
          name: 'Slide Design',
          description: 'Design the slides',
          tool_recommendations: getToolIds(['canva', 'figma']),
        },
        {
          step_number: 4,
          name: 'Data Visualization',
          description: 'Add charts and visuals',
          tool_recommendations: getToolIds(['canva', 'tableau', 'power-bi']),
        },
        {
          step_number: 5,
          name: 'Rehearsal',
          description: 'Practice and refine',
          tool_recommendations: getToolIds(['claude', 'chatgpt']),
        },
      ],
    },
    {
      name: 'Build an API Backend',
      description: 'End-to-end workflow for designing, building, testing, and deploying a REST API backend.',
      task_pattern: '(build|create|develop).*(api|backend|server|rest api|web service)',
      category_slug: 'development-code',
      complexity: 'advanced',
      estimated_time: '1-4 weeks',
      steps: [
        {
          step_number: 1,
          name: 'Schema Design',
          description: 'Design database schema',
          tool_recommendations: getToolIds(['claude', 'chatgpt', 'cursor']),
        },
        {
          step_number: 2,
          name: 'Code Generation',
          description: 'Generate boilerplate',
          tool_recommendations: getToolIds(['github-copilot', 'cursor', 'replit']),
        },
        {
          step_number: 3,
          name: 'Authentication',
          description: 'Implement auth',
          tool_recommendations: getToolIds(['github-copilot', 'cursor']),
        },
        {
          step_number: 4,
          name: 'Testing',
          description: 'Write and run tests',
          tool_recommendations: getToolIds(['github-copilot', 'cursor', 'tabnine']),
        },
        {
          step_number: 5,
          name: 'Documentation',
          description: 'Generate API docs',
          tool_recommendations: getToolIds(['claude', 'chatgpt', 'cursor']),
        },
        {
          step_number: 6,
          name: 'Deployment',
          description: 'Deploy to production',
          tool_recommendations: getToolIds(['replit', 'github-copilot']),
        },
      ],
    },
    {
      name: 'Automate Email Marketing',
      description: 'Workflow for building a fully automated email marketing campaign with AI-generated content.',
      task_pattern: '(automate|create|set up).*(email|email marketing|newsletter|drip)',
      category_slug: 'marketing-seo',
      complexity: 'intermediate',
      estimated_time: '3-5 days',
      steps: [
        {
          step_number: 1,
          name: 'Segmentation',
          description: 'Segment your audience',
          tool_recommendations: getToolIds(['hubspot', 'salesforce-einstein']),
        },
        {
          step_number: 2,
          name: 'Template Design',
          description: 'Design email templates',
          tool_recommendations: getToolIds(['canva', 'hubspot']),
        },
        {
          step_number: 3,
          name: 'Copy Generation',
          description: 'Write email copy',
          tool_recommendations: getToolIds(['jasper', 'copy-ai', 'chatgpt']),
        },
        {
          step_number: 4,
          name: 'Automation Setup',
          description: 'Set up automation flows',
          tool_recommendations: getToolIds(['hubspot', 'zapier', 'make-integromat']),
        },
        {
          step_number: 5,
          name: 'A/B Testing',
          description: 'Test subject lines and content',
          tool_recommendations: getToolIds(['hubspot', 'semrush']),
        },
        {
          step_number: 6,
          name: 'Analytics',
          description: 'Track open and click rates',
          tool_recommendations: getToolIds(['hubspot', 'power-bi']),
        },
      ],
    },
    {
      name: 'Generate Product Images',
      description: 'Workflow for creating high-quality AI-generated product images for e-commerce.',
      task_pattern: '(generate|create|make).*(product image|product photo|product shot|ecommerce image)',
      category_slug: 'design',
      complexity: 'beginner',
      estimated_time: '1-2 hours',
      steps: [
        {
          step_number: 1,
          name: 'Brief',
          description: 'Define image requirements',
          tool_recommendations: getToolIds(['claude', 'chatgpt', 'notion-ai']),
        },
        {
          step_number: 2,
          name: 'Image Generation',
          description: 'Generate AI images',
          tool_recommendations: getToolIds(['midjourney', 'dall-e-3', 'adobe-firefly']),
        },
        {
          step_number: 3,
          name: 'Editing',
          description: 'Edit and enhance images',
          tool_recommendations: getToolIds(['adobe-firefly', 'canva']),
        },
        {
          step_number: 4,
          name: 'Background Removal',
          description: 'Remove/replace backgrounds',
          tool_recommendations: getToolIds(['canva', 'adobe-firefly']),
        },
        {
          step_number: 5,
          name: 'Resizing',
          description: 'Resize for different channels',
          tool_recommendations: getToolIds(['canva']),
        },
        {
          step_number: 6,
          name: 'Export',
          description: 'Export in required formats',
          tool_recommendations: getToolIds(['canva', 'figma']),
        },
      ],
    },
  ];

  const catRows2 = await client.query('SELECT id, slug FROM categories');
  const catMap2: Record<string, string> = {};
  for (const row of catRows2.rows) catMap2[row.slug] = row.id;

  let count = 0;
  for (const tmpl of templates) {
    const categoryId = catMap2[tmpl.category_slug] || null;
    const slug = tmpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const result = await client.query(
      `INSERT INTO workflow_templates (
        name, slug, description, task_pattern, category_id, complexity, estimated_time
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (slug) DO NOTHING
      RETURNING id`,
      [tmpl.name, slug, tmpl.description, tmpl.task_pattern, categoryId, tmpl.complexity, tmpl.estimated_time],
    );

    if (!result.rowCount || result.rowCount === 0) continue;
    const workflowId = result.rows[0].id;
    count++;

    // Insert steps
    for (const step of tmpl.steps) {
      const stepResult = await client.query(
        `INSERT INTO workflow_steps (workflow_id, step_number, title, description)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [workflowId, step.step_number, step.name, step.description || null],
      );
      const stepId = stepResult.rows[0].id;

      // Insert tool recommendations for this step
      if (step.tool_recommendations && step.tool_recommendations.length > 0) {
        for (let i = 0; i < step.tool_recommendations.length; i++) {
          const toolId = step.tool_recommendations[i];
          await client.query(
            `INSERT INTO step_tool_recommendations (step_id, tool_id, relevance_score, display_order)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT DO NOTHING`,
            [stepId, toolId, 80.0, i],
          );
        }
      }
    }
  }
  console.log(`  Inserted ${count} workflow templates with steps.`);
}

async function seedAdminUser(client: any): Promise<void> {
  console.log('Seeding admin user...');
  // bcrypt hash of "Admin123!" with 12 rounds
  const passwordHash = '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGUu/s0.8/o7n5F1QNVXS.2q9mq';

  await client.query(
    `INSERT INTO users (email, password_hash, role, display_name)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING`,
    ['admin@aiplatform.com', passwordHash, 'admin', 'Platform Admin'],
  );
  console.log('  Admin user seeded.');
}

async function main(): Promise<void> {
  console.log('Starting database seed...');
  console.log(`Connecting to: ${DATABASE_URL.replace(/:[^:@]+@/, ':****@')}`);

  const client = await pool.connect();

  try {
    await runMigrationIfNeeded(client);

    await client.query('BEGIN');

    await seedCategories(client);
    await seedTags(client);
    await seedTools(client);
    await seedTaskKeywords(client);
    await seedWorkflowTemplates(client);
    await seedAdminUser(client);

    await client.query('COMMIT');

    console.log('\nSeed completed successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed, transaction rolled back:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
    console.log('Database connection closed.');
  }
}

main().catch((err) => {
  console.error('Fatal error during seed:', err);
  process.exit(1);
});
