BEGIN;

-- ============================================================
-- STEP 1: Insert 10 new categories
-- ============================================================
INSERT INTO categories (name, slug, description, display_order, is_active) VALUES
  ('Healthcare AI',         'healthcare-ai',   'AI tools for clinical documentation, diagnosis assistance, and medical workflows', 11, true),
  ('Legal AI',              'legal-ai',        'AI tools for contract analysis, legal research, and law firm productivity',        12, true),
  ('Finance AI',            'finance-ai',      'AI platforms for market intelligence, investment research, and financial analysis', 13, true),
  ('Education AI',          'education-ai',    'AI-powered tutoring, learning, and academic integrity tools',                      14, true),
  ('HR & Recruiting AI',    'hr-recruiting',   'AI tools for talent acquisition, candidate screening, and HR operations',          15, true),
  ('Cybersecurity AI',      'cybersecurity',   'AI-driven threat detection, vulnerability scanning, and security operations',      16, true),
  ('E-commerce AI',         'ecommerce-ai',    'AI personalization, product discovery, and conversion optimization for retail',    17, true),
  ('Music & Audio AI',      'music-audio',     'AI tools for music composition, song generation, and audio production',            18, true),
  ('3D & Game Dev AI',      '3d-game-dev',     'AI tools for 3D asset creation, game development, and virtual world building',    19, true),
  ('AI Agents & Automation','ai-agents',       'Platforms for building, deploying, and orchestrating autonomous AI agents',        20, true)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- STEP 2: Tools for EXISTING categories
-- ============================================================

-- ---- DESIGN ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Ideogram',   'ideogram',    'AI image generation with best-in-class text rendering',
 'Ideogram is an AI image generation model renowned for its superior ability to render legible, stylized text within images. Ideal for posters, logos, and branded visual content.',
 (SELECT id FROM categories WHERE slug='design'), 'https://ideogram.ai', 'freemium',
 ARRAY['Text-in-image generation','Style presets','Remix mode','Batch generation','Commercial license'],
 true, 2023, 'Ideogram AI', false, 87.00, 72.00),

('Krea AI',    'krea-ai',     'Real-time AI image generation and enhancement canvas',
 'Krea AI offers a live canvas where your prompts generate images in real time as you type. Includes AI upscaling, image enhancement, and a creative suite for designers.',
 (SELECT id FROM categories WHERE slug='design'), 'https://krea.ai', 'freemium',
 ARRAY['Real-time generation','AI upscaler','Image enhance','Logo illusions','Style transfer'],
 true, 2023, 'Krea AI', false, 82.00, 65.00),

('Recraft',    'recraft',     'Vector-native AI design tool for brand assets',
 'Recraft generates SVG vectors, icons, and brand illustrations natively using AI. Unlike raster-only tools, it produces scalable vector output ideal for professional design workflows.',
 (SELECT id FROM categories WHERE slug='design'), 'https://recraft.ai', 'freemium',
 ARRAY['SVG vector output','Brand kit','Icon generation','Style consistency','API access'],
 true, 2023, 'Recraft AI', false, 80.00, 60.00),

('Uizard',     'uizard',      'AI wireframe and UI mockup generator from text or sketch',
 'Uizard converts hand-drawn sketches, screenshots, and text prompts into interactive UI mockups and wireframes. Designed for product teams and non-designers to rapidly prototype.',
 (SELECT id FROM categories WHERE slug='design'), 'https://uizard.io', 'freemium',
 ARRAY['Sketch-to-UI','Text-to-wireframe','Interactive prototypes','Team collaboration','Design templates'],
 true, 2021, 'Uizard', false, 78.00, 58.00),

('Framer AI',  'framer-ai',   'AI website builder with live design-to-publish pipeline',
 'Framer combines professional design tools with AI-powered site generation. Type a prompt to generate a full website, then customize with a visual editor and publish instantly.',
 (SELECT id FROM categories WHERE slug='design'), 'https://framer.com', 'freemium',
 ARRAY['AI site generation','Visual editor','CMS','SEO tools','Custom domain','Animations'],
 false, 2023, 'Framer', false, 84.00, 70.00),

('Looka',      'looka',       'AI logo and brand kit generator for businesses',
 'Looka uses AI to generate professional logos from your brand preferences. Includes a full brand kit with color palettes, fonts, business cards, and social assets.',
 (SELECT id FROM categories WHERE slug='design'), 'https://looka.com', 'paid',
 ARRAY['Logo generation','Brand kit','Business card design','Social media kit','Trademark check'],
 false, 2016, 'Looka Inc.', false, 75.00, 62.00),

('Pika Labs',  'pika-labs',   'Text and image to cinematic video generation',
 'Pika generates high-quality short videos from text prompts or reference images. Supports cinematic effects, camera motion control, and style consistency across frames.',
 (SELECT id FROM categories WHERE slug='design'), 'https://pika.art', 'freemium',
 ARRAY['Text-to-video','Image-to-video','Camera controls','Style presets','4K upscale'],
 true, 2023, 'Pika Labs', false, 85.00, 73.00),

('Kling AI',   'kling-ai',    'High-fidelity AI video generation by Kuaishou',
 'Kling AI is Kuaishou''s video generation model producing 1080p, 30fps clips up to 3 minutes long. Supports text-to-video, image-to-video, and cinematic camera motion.',
 (SELECT id FROM categories WHERE slug='design'), 'https://klingai.com', 'freemium',
 ARRAY['1080p video generation','3-minute clips','Image-to-video','Cinematic motion','Face consistency'],
 true, 2024, 'Kuaishou Technology', false, 83.00, 67.00),

('Khroma',     'khroma',      'AI color palette generator trained on your taste',
 'Khroma learns your color preferences by having you like/dislike palettes, then generates infinite personalized color combinations. A must-have tool for brand and UI designers.',
 (SELECT id FROM categories WHERE slug='design'), 'https://khroma.co', 'free',
 ARRAY['Personalized palettes','Color search','Typography preview','Gradient generation','Accessibility check'],
 false, 2018, 'Khroma', false, 68.00, 48.00),

('Flux AI',    'flux-ai',     'State-of-the-art open-source image generation models',
 'Flux by Black Forest Labs offers a suite of image generation models (Flux.1 Pro, Dev, Schnell) known for exceptional prompt adherence and photorealism. Available via API and hosted UIs.',
 (SELECT id FROM categories WHERE slug='design'), 'https://blackforestlabs.ai', 'freemium',
 ARRAY['Photorealistic generation','High prompt adherence','Inpainting','API access','Multiple model tiers'],
 true, 2024, 'Black Forest Labs', false, 89.00, 76.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- DEVELOPMENT & CODE ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Windsurf',         'windsurf',         'Agentic AI IDE with multi-file Cascade flows',
 'Windsurf by Codeium is a full IDE built around Cascade, an AI agent that autonomously performs multi-file edits, runs terminal commands, and completes entire tasks end-to-end.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://codeium.com/windsurf', 'freemium',
 ARRAY['Agentic Cascade AI','Multi-file edits','Terminal integration','Context awareness','VS Code compatible'],
 true, 2024, 'Codeium', false, 88.00, 74.00),

('Bolt.new',         'bolt-new',         'Browser-based full-stack app generator from a prompt',
 'Bolt.new lets you generate, run, edit, and deploy full-stack web applications entirely in the browser using natural language prompts. Powered by Claude and StackBlitz WebContainers.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://bolt.new', 'freemium',
 ARRAY['Full-stack generation','In-browser execution','One-click deploy','npm support','Framework agnostic'],
 true, 2024, 'StackBlitz', false, 90.00, 80.00),

('Lovable',          'lovable',          'Prompt-to-production React app builder',
 'Lovable (formerly GPT Engineer) generates fully functional React applications from natural language. Includes Supabase backend integration, deployment, and iterative editing via chat.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://lovable.dev', 'freemium',
 ARRAY['React generation','Supabase integration','One-click deploy','Chat-based editing','GitHub sync'],
 true, 2024, 'Lovable', false, 88.00, 76.00),

('Devin',            'devin',            'The first fully autonomous AI software engineer',
 'Devin by Cognition is an autonomous AI software engineer that can plan, code, debug, and deploy entire software projects. It operates within its own shell, editor, and browser.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://cognition.ai', 'paid',
 ARRAY['Autonomous coding','End-to-end task completion','Shell & browser access','GitHub integration','Long-horizon planning'],
 true, 2024, 'Cognition AI', true, 85.00, 70.00),

('Amazon Q Developer', 'amazon-q-developer', 'AWS-native AI code assistant and cloud agent',
 'Amazon Q Developer provides AI-powered code suggestions, security scanning, and agentic task automation tightly integrated with the AWS ecosystem and popular IDEs.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://aws.amazon.com/q/developer', 'freemium',
 ARRAY['Code suggestions','AWS integration','Security scanning','Agentic tasks','IDE plugins','CLI support'],
 true, 2023, 'Amazon Web Services', true, 84.00, 68.00),

('CodeRabbit',       'coderabbit',       'AI pull request reviewer with line-level suggestions',
 'CodeRabbit integrates into your GitHub or GitLab workflow to automatically review pull requests, suggest code improvements, identify bugs, and summarize changes with line-level comments.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://coderabbit.ai', 'freemium',
 ARRAY['PR auto-review','Line-level comments','Bug detection','Security checks','GitHub & GitLab support'],
 true, 2023, 'CodeRabbit', false, 82.00, 65.00),

('Warp',             'warp',             'AI-native terminal with natural language command search',
 'Warp is a modern terminal built in Rust with AI superpowers: ask for any command in plain English, get explanations, debug errors, and collaborate with your team on shared sessions.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://warp.dev', 'freemium',
 ARRAY['Natural language commands','AI error explanations','Block-based output','Team sessions','Custom workflows'],
 true, 2022, 'Warp', false, 81.00, 66.00),

('Aider',            'aider',            'CLI AI pair programmer with deep git integration',
 'Aider is an open-source CLI tool that lets you pair-program with LLMs directly in your terminal. It edits multiple files, runs tests, and creates atomic git commits automatically.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://aider.chat', 'free',
 ARRAY['Multi-file edits','Auto git commits','Test runner','Support for GPT-4 & Claude','Voice coding'],
 true, 2023, 'Paul Gauthier', false, 79.00, 63.00),

('JetBrains AI',     'jetbrains-ai',     'In-IDE AI assistant for all JetBrains IDEs',
 'JetBrains AI Assistant provides context-aware code completion, generation, and chat across all JetBrains IDEs including IntelliJ, PyCharm, WebStorm, and more.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://jetbrains.com/ai', 'paid',
 ARRAY['Context-aware completion','Multi-language support','Chat in IDE','Code explanation','Refactoring suggestions'],
 true, 2023, 'JetBrains', true, 83.00, 67.00),

('Google Gemini Code Assist', 'gemini-code-assist', 'Google''s enterprise AI code assistant',
 'Gemini Code Assist offers AI-powered code completion, generation, and chat in VS Code and JetBrains IDEs, backed by Google''s Gemini models with up to 1M token context.',
 (SELECT id FROM categories WHERE slug='development-code'), 'https://cloud.google.com/gemini/code-assist', 'freemium',
 ARRAY['1M token context','Full codebase awareness','IDE integration','Unit test generation','Security scan'],
 true, 2024, 'Google', true, 85.00, 71.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- WRITING & CONTENT ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Writer',        'writer',        'Enterprise AI writing platform with brand voice control',
 'Writer is an enterprise AI platform that lets companies train a custom AI on their brand voice, style guide, and terminology, ensuring consistent on-brand content at scale.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://writer.com', 'paid',
 ARRAY['Custom brand voice','Style guide enforcement','Team collaboration','Content templates','Plagiarism check','API'],
 true, 2020, 'Writer', true, 84.00, 68.00),

('Writesonic',    'writesonic',    'AI content writer with SEO and factual grounding',
 'Writesonic generates long-form blog posts, ads, product descriptions, and social content with built-in SEO optimization and real-time web search for factual accuracy.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://writesonic.com', 'freemium',
 ARRAY['Long-form articles','SEO optimizer','Real-time web search','Ad copy','AI chatbot','30+ languages'],
 true, 2021, 'Writesonic', false, 80.00, 66.00),

('QuillBot',      'quillbot',      'AI paraphraser, summarizer, and grammar checker',
 'QuillBot''s AI rewrites text in multiple tones and styles, summarizes long content, checks grammar, detects plagiarism, and translates across 45+ languages. Used by 35M+ users.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://quillbot.com', 'freemium',
 ARRAY['Paraphrase modes','Summarizer','Grammar checker','Plagiarism detector','Citation generator','35M+ users'],
 true, 2017, 'Course Hero', false, 86.00, 78.00),

('Wordtune',      'wordtune',      'AI sentence rewriter and tone adjuster',
 'Wordtune suggests alternative phrasings for sentences in real time, helping you rewrite more clearly, change tone (casual/formal), shorten/expand text, and improve overall writing quality.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://wordtune.com', 'freemium',
 ARRAY['Sentence rewriting','Tone adjustment','Shorten & expand','AI summaries','Chrome extension'],
 true, 2020, 'AI21 Labs', false, 79.00, 63.00),

('Rytr',          'rytr',          'Lightweight AI copywriting for short-form content',
 'Rytr is a fast, affordable AI writing assistant that generates blog intros, product descriptions, email copy, social posts, and more in 40+ languages across 40+ use-case templates.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://rytr.me', 'freemium',
 ARRAY['40+ use cases','40+ languages','Tone selector','SEO analyzer','Chrome extension','Plagiarism check'],
 true, 2021, 'Rytr', false, 74.00, 58.00),

('Sudowrite',     'sudowrite',     'AI fiction writing assistant for long-form stories',
 'Sudowrite is purpose-built for fiction writers, offering tools like Story Engine, Describe mode, and Beat Sheet to help authors draft novels, develop characters, and overcome writer''s block.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://sudowrite.com', 'paid',
 ARRAY['Story Engine','Character development','Beat Sheet','Describe mode','First-person AI feedback','Canvas view'],
 false, 2020, 'Sudowrite', false, 75.00, 55.00),

('Character.ai',  'character-ai',  'Conversational AI roleplay and creative writing platform',
 'Character.ai lets users create and chat with AI characters with distinct personalities. Used for creative writing, roleplay, entertainment, and collaborative storytelling by 20M+ users.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://character.ai', 'freemium',
 ARRAY['Custom AI characters','Roleplay','Group chats','Voice chat','Story creation','20M+ users'],
 false, 2022, 'Character Technologies', false, 88.00, 82.00),

('NovelAI',       'novelai',       'AI storytelling and image generation for creatives',
 'NovelAI offers AI-assisted story writing with custom-trained language models for fiction, plus anime-style image generation — all with an emphasis on privacy and creative freedom.',
 (SELECT id FROM categories WHERE slug='writing-content'), 'https://novelai.net', 'paid',
 ARRAY['Custom LLM for fiction','Lorebook','Text adventure mode','Anime image generation','Privacy-focused'],
 false, 2021, 'Anlatan', false, 74.00, 57.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- PRODUCTIVITY & WORKFLOW ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Mem.ai',       'mem-ai',       'AI-powered self-organizing knowledge base',
 'Mem uses AI to automatically organize your notes, surface relevant context, and answer questions about your knowledge base — no folders or manual tagging required.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://mem.ai', 'paid',
 ARRAY['Auto-organization','AI search','Smart reminders','Slack integration','API','Bidirectional links'],
 true, 2020, 'Mem Labs', false, 76.00, 58.00),

('Reclaim.ai',   'reclaim-ai',   'AI calendar scheduling and time-blocking assistant',
 'Reclaim.ai automatically finds the best time for your tasks, habits, and meetings, and protects blocks of focus time on your calendar. Integrates deeply with Google Calendar.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://reclaim.ai', 'freemium',
 ARRAY['Auto-scheduling','Habit tracking','Smart meetings','Buffer time','Task sync','Calendar analytics'],
 true, 2019, 'Reclaim', false, 78.00, 61.00),

('Motion',       'motion',       'AI daily planner that auto-schedules tasks and meetings',
 'Motion uses AI to build your daily schedule automatically, fitting in meetings, tasks, and deadlines based on priority and availability — and reschedules in real time when plans change.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://usemotion.com', 'paid',
 ARRAY['Auto daily schedule','Task prioritization','Meeting scheduler','Project management','Team planning'],
 true, 2019, 'Motion', false, 80.00, 64.00),

('Fireflies.ai', 'fireflies-ai', 'AI meeting recorder, transcriber, and summarizer',
 'Fireflies.ai joins your meetings, records and transcribes audio, generates AI summaries and action items, and lets you search across all past conversations.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://fireflies.ai', 'freemium',
 ARRAY['Auto-transcription','AI summaries','Action items','Meeting search','CRM sync','200+ integrations'],
 true, 2016, 'Fireflies', false, 84.00, 71.00),

('Bardeen',      'bardeen',      'No-code AI browser automation for repetitive workflows',
 'Bardeen automates browser tasks and connects web apps without code. Build multi-step workflows, trigger actions from shortcuts, and use AI to fill, scrape, and sync data across tools.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://bardeen.ai', 'freemium',
 ARRAY['Browser automation','No-code builder','AI scraping','App integrations','Shared playbooks','Trigger shortcuts'],
 true, 2020, 'Bardeen', false, 77.00, 60.00),

('Lindy',        'lindy',        'Personal AI assistant for complex multi-step tasks',
 'Lindy is an AI assistant that handles tasks end-to-end: drafting emails, scheduling meetings, triaging inboxes, CRM updates, and more — all via natural language instructions.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://lindy.ai', 'freemium',
 ARRAY['Email drafting','Meeting scheduling','CRM updates','Multi-step tasks','Custom workflows','100+ integrations'],
 true, 2023, 'Lindy AI', false, 79.00, 62.00),

('n8n',          'n8n',          'Open-source workflow automation with AI node support',
 'n8n is a self-hostable workflow automation tool with 400+ integrations, a visual node editor, and AI nodes for building LLM-powered automations — without vendor lock-in.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://n8n.io', 'freemium',
 ARRAY['400+ integrations','Self-hostable','AI nodes','Visual editor','Webhook support','Version control'],
 true, 2019, 'n8n GmbH', false, 83.00, 69.00),

('Superhuman',   'superhuman',   'AI-enhanced email client built for speed and triage',
 'Superhuman is the fastest email experience ever made, with AI triage, smart compose, follow-up reminders, and split-inbox views that help professionals reach Inbox Zero daily.',
 (SELECT id FROM categories WHERE slug='productivity-workflow'), 'https://superhuman.com', 'paid',
 ARRAY['AI email triage','Instant search','Smart compose','Split inbox','Follow-up reminders','Keyboard-first UX'],
 false, 2017, 'Superhuman Labs', false, 81.00, 65.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- MARKETING & SEO ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('AdCreative.ai',  'adcreative-ai',  'AI-generated ad creatives optimized for conversion',
 'AdCreative.ai generates hundreds of high-conversion ad creatives and copy variations in minutes, tested against real performance data across Google, Meta, and LinkedIn ad platforms.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://adcreative.ai', 'freemium',
 ARRAY['AI ad generation','A/B creative variants','Performance scoring','Multi-platform export','Brand kit','Video ads'],
 true, 2021, 'AdCreative.ai', false, 80.00, 66.00),

('Clearscope',     'clearscope',     'AI content optimization and keyword grading platform',
 'Clearscope analyzes top-ranking pages and provides keyword grading reports that guide writers to create SEO-optimized content. Integrates directly with Google Docs and WordPress.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://clearscope.io', 'paid',
 ARRAY['Keyword grading','SERP analysis','Google Docs add-on','WordPress plugin','Content inventory','Competitor gap'],
 true, 2016, 'Clearscope', false, 79.00, 62.00),

('MarketMuse',     'marketmuse',     'AI content strategy and topical authority planning',
 'MarketMuse uses AI to audit your content inventory, identify topic authority gaps, and build data-driven content briefs for SEO dominance in your niche.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://marketmuse.com', 'paid',
 ARRAY['Topic modeling','Content briefs','Inventory audit','Competitive analysis','SERP scoring','AI writing'],
 true, 2015, 'MarketMuse', false, 77.00, 59.00),

('Brand24',        'brand24',        'AI social listening and brand mention monitoring',
 'Brand24 monitors social media, news, blogs, and forums for mentions of your brand, competitors, or keywords in real time, with AI-powered sentiment analysis and influencer scoring.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://brand24.com', 'paid',
 ARRAY['Real-time monitoring','Sentiment analysis','Influencer scoring','Competitor tracking','PDF reports','Slack alerts'],
 true, 2011, 'Brand24', false, 76.00, 61.00),

('Sprout Social',  'sprout-social',  'AI social media management and analytics platform',
 'Sprout Social provides a unified platform for social media scheduling, engagement, listening, and analytics across all major networks, with AI features for optimal send time and content performance.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://sproutsocial.com', 'paid',
 ARRAY['Smart inbox','Optimal send time','Listening streams','Analytics dashboards','Competitor benchmarks','Team workflows'],
 true, 2010, 'Sprout Social', true, 84.00, 72.00),

('Klaviyo AI',     'klaviyo-ai',     'AI email and SMS personalization for e-commerce marketing',
 'Klaviyo''s AI features include predictive analytics, automated segment generation, email subject line optimization, and send-time personalization to drive e-commerce revenue.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://klaviyo.com', 'paid',
 ARRAY['Predictive analytics','Send-time optimization','AI segmentation','Revenue attribution','SMS marketing','500+ integrations'],
 true, 2012, 'Klaviyo', true, 85.00, 73.00),

('Persado',        'persado',        'AI language generation for high-converting marketing copy',
 'Persado''s Motivation AI generates and optimizes marketing language using a trained model of emotional motivators, producing copy proven to outperform human-written alternatives.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://persado.com', 'enterprise',
 ARRAY['Emotional language AI','A/B testing','Email subject lines','Ad copy','Landing pages','Enterprise analytics'],
 true, 2012, 'Persado', false, 75.00, 52.00),

('Albert.ai',      'albert-ai',      'Autonomous AI digital advertising campaign manager',
 'Albert.ai autonomously manages cross-channel digital advertising (paid search, social, programmatic) using AI to optimize bids, creative, and audience targeting without constant human input.',
 (SELECT id FROM categories WHERE slug='marketing-seo'), 'https://albert.ai', 'enterprise',
 ARRAY['Autonomous bidding','Cross-channel management','Audience optimization','Creative testing','Budget allocation','Performance dashboards'],
 true, 2010, 'Albert Technologies', false, 73.00, 50.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- VIDEO & AUDIO ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('HeyGen',        'heygen',        'AI avatar video generator for marketing and training',
 'HeyGen creates professional videos with realistic AI avatars and voices from a text script. Used by brands for product demos, training videos, personalized outreach, and social content.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://heygen.com', 'freemium',
 ARRAY['AI avatars','Voice cloning','Video translation','Personalized videos','300+ avatar templates','API'],
 true, 2020, 'HeyGen', true, 88.00, 76.00),

('Synthesia',     'synthesia',     'Enterprise AI avatar video from text scripts',
 'Synthesia enables teams to produce professional training and communications videos using AI avatars and voices — no camera, studio, or actors required. Supports 140+ languages.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://synthesia.io', 'paid',
 ARRAY['AI avatars','140+ languages','Screen recorder','Video templates','Brand kit','SCORM export'],
 true, 2017, 'Synthesia', true, 87.00, 74.00),

('Opus Clip',     'opus-clip',     'AI tool that auto-clips long videos into viral shorts',
 'Opus Clip uses AI to analyze long-form videos and automatically extract the most engaging segments, resize for any platform, add captions, and score clips by virality potential.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://opus.pro', 'freemium',
 ARRAY['Auto-clipping','Virality scoring','Auto-captions','Multi-platform resize','Brand template','Bulk export'],
 true, 2023, 'Opus Clip', false, 85.00, 73.00),

('Murf AI',       'murf-ai',       'AI voiceover studio with 120+ realistic voices',
 'Murf AI provides studio-quality AI voiceovers across 120+ voices and 20 languages. Used for explainer videos, podcasts, e-learning, and product demos with fine-grained voice controls.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://murf.ai', 'freemium',
 ARRAY['120+ AI voices','20 languages','Voice cloning','Pitch & speed control','Video sync','Team workspaces'],
 true, 2020, 'Murf', false, 83.00, 69.00),

('PlayHT',        'playht',        'AI text-to-speech with ultra-realistic voice cloning',
 'PlayHT generates ultra-realistic AI voices from text, with one-shot voice cloning from a 30-second sample. Offers an API for developers and a studio for content creators.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://play.ht', 'freemium',
 ARRAY['Voice cloning','900+ voices','60+ languages','Streaming API','Podcast generation','Pronunciation editor'],
 true, 2016, 'PlayHT', false, 81.00, 66.00),

('Captions',      'captions',      'AI video editor with auto-captions and creator avatars',
 'Captions is a mobile-first AI video editor that auto-generates captions, removes filler words, translates to 28 languages, and lets creators produce videos with their AI avatar twin.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://captions.ai', 'freemium',
 ARRAY['Auto-captions','Filler word removal','AI avatar','28 languages','Eye contact fix','Video templates'],
 true, 2021, 'Captions AI', false, 82.00, 70.00),

('Adobe Podcast', 'adobe-podcast', 'AI audio enhancement and transcription for podcasters',
 'Adobe Podcast (part of Adobe Express) uses AI to remove background noise, enhance voice quality to studio level, and transcribe audio — all from a browser with no downloads required.',
 (SELECT id FROM categories WHERE slug='video-audio'), 'https://podcast.adobe.com', 'free',
 ARRAY['AI audio enhance','Noise removal','Transcription','Web-based','Speaker identification','Adobe Express integration'],
 false, 2022, 'Adobe', true, 80.00, 67.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- RESEARCH & EDUCATION ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Consensus',       'consensus',       'AI search engine for scientific research papers',
 'Consensus searches millions of peer-reviewed papers and uses AI to extract, synthesize, and compare findings — giving you evidence-backed answers grounded in real science.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://consensus.app', 'freemium',
 ARRAY['Paper search','AI synthesis','Claim extraction','Citation export','Consensus meter','GPT-4 summaries'],
 true, 2022, 'Consensus', false, 82.00, 66.00),

('NotebookLM',      'notebooklm',      'Google''s AI research assistant that reasons over your docs',
 'NotebookLM by Google lets you upload documents, PDFs, or URLs and then chat with an AI that answers questions grounded exclusively in your sources — with citations for every claim.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://notebooklm.google.com', 'free',
 ARRAY['Source-grounded Q&A','PDF upload','Audio Overview podcasts','Citation tracking','Multi-source synthesis','Notebook sharing'],
 false, 2023, 'Google', true, 88.00, 77.00),

('Humata',          'humata',          'AI that answers questions from your uploaded PDFs',
 'Humata lets you upload any PDF and ask questions to get instant AI-generated answers with page-level citations. Ideal for researchers, students, and legal professionals.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://humata.ai', 'freemium',
 ARRAY['PDF Q&A','Citation highlights','Document comparison','Summary generation','Team sharing','API'],
 true, 2023, 'Humata', false, 76.00, 59.00),

('Scholarcy',       'scholarcy',       'AI that summarizes and flashcards academic papers',
 'Scholarcy reads academic papers and reports and automatically creates structured summary flashcards, highlights key claims, extracts references, and links to open-access versions.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://scholarcy.com', 'freemium',
 ARRAY['Paper summarization','Flashcard generation','Reference extraction','Open-access links','Highlight extraction','API'],
 true, 2018, 'Scholarcy', false, 74.00, 55.00),

('Semantic Scholar', 'semantic-scholar', 'AI-powered academic literature search by Allen Institute',
 'Semantic Scholar uses AI to index 220M+ academic papers, surface influential citations, identify key concepts, and provide TLDR summaries of any paper — entirely free.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://semanticscholar.org', 'free',
 ARRAY['220M+ papers','TLDR summaries','Citation graph','Author profiles','Paper recommendations','API'],
 true, 2015, 'Allen Institute for AI', false, 83.00, 70.00),

('Khanmigo',        'khanmigo',        'Khan Academy''s AI Socratic tutor and teaching assistant',
 'Khanmigo is Khan Academy''s AI powered by GPT-4 that tutors students using the Socratic method — never giving answers, but guiding critical thinking — and helps teachers create lesson plans.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://khanacademy.org/khan-labs', 'paid',
 ARRAY['Socratic tutoring','Lesson plan generator','Essay feedback','Debate partner','Math guidance','Teacher dashboard'],
 false, 2023, 'Khan Academy', true, 84.00, 69.00),

('Explainpaper',    'explainpaper',    'AI that explains complex academic paper sections on click',
 'Explainpaper lets you upload a research paper, highlight any confusing passage, and get an instant plain-language explanation — making dense academic content accessible to everyone.',
 (SELECT id FROM categories WHERE slug='research-education'), 'https://explainpaper.com', 'freemium',
 ARRAY['One-click explanations','PDF upload','Highlight & explain','Follow-up questions','Simple language mode'],
 false, 2022, 'Explainpaper', false, 72.00, 53.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- DATA & ANALYTICS ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Julius AI',     'julius-ai',     'Conversational AI data analyst for CSV and databases',
 'Julius AI lets you upload spreadsheets or connect databases and ask questions in plain English to get instant charts, statistical analyses, and Python/SQL code — no coding required.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://julius.ai', 'freemium',
 ARRAY['Natural language queries','Chart generation','Statistical analysis','Code export','Database connection','File upload'],
 true, 2023, 'Julius', false, 81.00, 65.00),

('ThoughtSpot',   'thoughtspot',   'Natural language analytics and AI-driven BI platform',
 'ThoughtSpot lets anyone search their business data in natural language and get instant visualizations. Its SpotIQ AI automatically discovers anomalies and insights in your data.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://thoughtspot.com', 'paid',
 ARRAY['Natural language search','AI insight discovery','Auto-dashboards','Cloud data warehouse integration','Embedded analytics','SpotIQ AI'],
 true, 2012, 'ThoughtSpot', true, 83.00, 67.00),

('DataRobot',     'datarobot',     'Enterprise AutoML and AI model deployment platform',
 'DataRobot automates the end-to-end machine learning lifecycle — from data prep and model training to deployment, monitoring, and governance — for enterprise data science teams.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://datarobot.com', 'paid',
 ARRAY['AutoML','Model deployment','MLOps','Bias detection','Time series forecasting','LLM evaluation'],
 true, 2012, 'DataRobot', true, 82.00, 65.00),

('MindsDB',       'mindsdb',       'AI layer for databases enabling ML via SQL queries',
 'MindsDB integrates AI models directly into databases, letting you create, train, and query ML models using standard SQL syntax — bridging the gap between data and AI teams.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://mindsdb.com', 'freemium',
 ARRAY['SQL-based ML','200+ data integrations','Time series','NLP models','LLM fine-tuning','Self-hostable'],
 true, 2017, 'MindsDB', false, 78.00, 61.00),

('Rows',          'rows',          'AI-enhanced spreadsheet with built-in data connectors',
 'Rows is a modern spreadsheet with 50+ built-in integrations to live data sources and AI functions that let you analyze, summarize, and visualize data without leaving the spreadsheet.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://rows.com', 'freemium',
 ARRAY['50+ data connectors','AI functions','Live data','Chart builder','Team sharing','SQL support'],
 true, 2018, 'Rows', false, 76.00, 59.00),

('H2O.ai',        'h2o-ai',        'Open-source AutoML platform for enterprise data science',
 'H2O.ai''s open-source AutoML automatically trains and tunes machine learning models at scale. The enterprise platform adds explainability, MLOps, and a no-code AI App Store.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://h2o.ai', 'freemium',
 ARRAY['AutoML','Model explainability','MLOps','Document AI','LLM fine-tuning','Open-source core'],
 true, 2012, 'H2O.ai', false, 80.00, 63.00),

('Vizly',         'vizly',         'AI data visualization from natural language descriptions',
 'Vizly generates interactive charts and statistical visualizations from uploaded CSV files using natural language prompts, with one-click sharing and embedding for teams.',
 (SELECT id FROM categories WHERE slug='data-analytics'), 'https://vizly.fyi', 'freemium',
 ARRAY['CSV upload','Natural language charts','Statistical analysis','Share & embed','Python export','Team workspaces'],
 true, 2023, 'Vizly', false, 73.00, 55.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- CUSTOMER SUPPORT ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Ada',                'ada',                'Enterprise AI customer service automation platform',
 'Ada''s AI agent resolves customer inquiries across chat, email, and voice without human agents. Trained on your knowledge base, it handles complex multi-turn conversations at enterprise scale.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://ada.cx', 'enterprise',
 ARRAY['AI agent','Multi-channel','Knowledge base training','Handoff to human','Analytics dashboard','350+ integrations'],
 true, 2016, 'Ada Support', true, 84.00, 68.00),

('Tidio',              'tidio',              'AI chatbot and live chat for SMB e-commerce support',
 'Tidio combines a live chat widget with Lyro, its AI chatbot trained on your FAQ, to automatically resolve up to 70% of customer questions and boost e-commerce conversions.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://tidio.com', 'freemium',
 ARRAY['Lyro AI chatbot','Live chat','Email ticketing','Shopify integration','Automation rules','Mobile app'],
 true, 2013, 'Tidio', false, 80.00, 68.00),

('Gorgias',            'gorgias',            'AI helpdesk built for e-commerce support teams',
 'Gorgias centralizes customer support across email, chat, and social for Shopify and BigCommerce stores, with AI that auto-tags, auto-responds, and routes tickets based on intent.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://gorgias.com', 'paid',
 ARRAY['AI auto-response','Ticket routing','Shopify sync','Revenue statistics','Macros','Social media integration'],
 true, 2015, 'Gorgias', false, 82.00, 67.00),

('Forethought',        'forethought',        'AI support triage and resolution platform',
 'Forethought''s Solve AI automatically resolves repetitive tickets, while Triage routes complex issues to the right agents with suggested responses, reducing handle time by 40%+.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://forethought.ai', 'paid',
 ARRAY['AI ticket resolution','Smart triage','Suggested replies','Sentiment detection','CRM integration','Knowledge gap detection'],
 true, 2017, 'Forethought', false, 78.00, 60.00),

('Freshdesk Freddy AI', 'freshdesk-freddy-ai', 'AI embedded in Freshdesk for auto-resolution and insights',
 'Freddy AI is Freshdesk''s native AI engine that suggests article links, auto-resolves simple tickets, summarizes long threads, and provides agent coaching based on conversation analysis.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://freshworks.com/freshdesk', 'freemium',
 ARRAY['Auto-suggestions','Thread summarization','Agent coaching','Sentiment analysis','Canned response AI','Multilingual support'],
 true, 2018, 'Freshworks', true, 81.00, 66.00),

('PolyAI',             'polyai',             'Conversational voice AI for enterprise customer service',
 'PolyAI builds voice assistants that conduct natural phone conversations for enterprises — handling reservations, FAQs, and complex customer journeys with human-like fluency at massive scale.',
 (SELECT id FROM categories WHERE slug='customer-support'), 'https://poly.ai', 'enterprise',
 ARRAY['Voice AI agent','Natural conversation','IVR replacement','Multi-turn dialogue','Analytics','Telephony integration'],
 true, 2017, 'PolyAI', false, 80.00, 58.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- SALES & CRM ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Gong',        'gong',        'AI revenue intelligence from calls, emails, and meetings',
 'Gong records and analyzes every customer interaction — calls, emails, meetings — using AI to identify deal risks, coach reps, forecast pipeline, and surface winning behaviors.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://gong.io', 'paid',
 ARRAY['Call recording & AI analysis','Deal risk alerts','Revenue forecasting','Rep coaching','CRM sync','Competitive intelligence'],
 true, 2015, 'Gong.io', true, 90.00, 80.00),

('Outreach',    'outreach',    'AI sales engagement and pipeline management platform',
 'Outreach provides AI-powered sales sequences, meeting scheduling, sentiment analysis on replies, and deal health scoring to help revenue teams close more pipeline predictably.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://outreach.io', 'paid',
 ARRAY['Sales sequences','AI reply sentiment','Deal health scoring','Meeting scheduler','Revenue forecasting','CRM native'],
 true, 2011, 'Outreach', true, 87.00, 74.00),

('Apollo.io',   'apollo-io',   'AI prospecting, sequencing, and sales intelligence',
 'Apollo.io is an all-in-one sales platform with a 275M contact database, AI email sequencing, lead scoring, and enrichment — helping SDRs find, contact, and close prospects faster.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://apollo.io', 'freemium',
 ARRAY['275M contact database','Email sequencing','Lead scoring','Data enrichment','LinkedIn extension','CRM sync'],
 true, 2015, 'Apollo.io', false, 88.00, 78.00),

('Clay',        'clay',        'AI-powered lead enrichment and outbound automation',
 'Clay combines 75+ data enrichment providers with an AI researcher (Claygent) that finds any information about a prospect from the web, enabling hyper-personalized outbound at scale.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://clay.com', 'freemium',
 ARRAY['75+ data providers','AI web researcher','Personalized outbound','Waterfall enrichment','CRM push','List building'],
 true, 2017, 'Clay', false, 86.00, 74.00),

('6sense',      '6sense',      'AI account-based marketing and buyer intent platform',
 '6sense reveals which accounts are in-market for your product using AI intent signals, firmographic targeting, and predictive scoring — helping revenue teams prioritize the right accounts.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://6sense.com', 'enterprise',
 ARRAY['Intent data','Predictive scoring','Account identification','Ad targeting','CRM integration','Pipeline analytics'],
 true, 2013, '6sense', true, 85.00, 70.00),

('Clari',       'clari',       'AI revenue operations and forecast accuracy platform',
 'Clari''s AI captures all sales activity automatically and provides revenue teams with accurate forecasts, deal inspection tools, and pipeline analytics to call their number with confidence.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://clari.com', 'paid',
 ARRAY['Revenue forecasting','Activity capture','Deal inspection','Pipeline analytics','CRM hygiene automation','Quota management'],
 true, 2012, 'Clari', true, 84.00, 68.00),

('People.ai',   'people-ai',   'AI activity capture and sales rep coaching platform',
 'People.ai automatically captures all buyer-facing activity from email and calendar into your CRM, then uses AI to coach reps, score accounts, and improve pipeline accuracy.',
 (SELECT id FROM categories WHERE slug='sales-crm'), 'https://people.ai', 'paid',
 ARRAY['Activity capture','Auto CRM update','Rep coaching','Account scoring','Opportunity insights','Salesforce native'],
 true, 2016, 'People.ai', false, 80.00, 62.00)

ON CONFLICT (slug) DO NOTHING;


-- ============================================================
-- STEP 3: Tools for NEW categories
-- ============================================================

-- ---- HEALTHCARE AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Nabla',                'nabla',                'AI clinical note writer from patient conversations',
 'Nabla listens to patient-clinician conversations and automatically generates structured clinical notes in real time, reducing documentation time by 70%+ and integrating with major EHR systems.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://nabla.com', 'paid',
 ARRAY['Real-time transcription','SOAP note generation','EHR integration','Multi-specialty','HIPAA compliant','Ambient AI'],
 true, 2018, 'Nabla', false, 83.00, 65.00),

('Abridge',              'abridge',              'Real-time AI medical conversation summarization',
 'Abridge captures and summarizes doctor-patient conversations into structured clinical notes and patient-friendly summaries, available to both physician and patient immediately after the visit.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://abridge.com', 'paid',
 ARRAY['Real-time summaries','Patient summaries','Epic integration','Specialty-specific','Multilingual','HIPAA compliant'],
 true, 2018, 'Abridge', false, 82.00, 63.00),

('Suki AI',              'suki-ai',              'AI voice assistant for clinical documentation',
 'Suki is an AI-powered voice assistant for clinicians that creates notes, completes orders, and retrieves patient data by voice — cutting documentation time in half.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://suki.ai', 'paid',
 ARRAY['Voice documentation','EHR integration','Order management','Custom commands','HIPAA compliant','Specialty templates'],
 true, 2017, 'Suki AI', false, 80.00, 60.00),

('Corti',                'corti',                'AI that listens to emergency calls and assists diagnosis',
 'Corti''s AI listens to emergency dispatch calls in real time, detects critical conditions like cardiac arrest, and provides decision support to dispatchers to improve patient outcomes.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://corti.ai', 'enterprise',
 ARRAY['Real-time call analysis','Cardiac arrest detection','Dispatcher assistance','Quality monitoring','Multi-language','CAD integration'],
 true, 2016, 'Corti', false, 78.00, 55.00),

('Ambience Healthcare',  'ambience-healthcare',  'AI ambient scribe for automated EHR documentation',
 'Ambience Healthcare''s ambient AI listens to clinical encounters and automatically generates complete, specialty-specific documentation drafts directly in the EHR — no typing required.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://ambiencehealthcare.com', 'enterprise',
 ARRAY['Ambient AI','40+ specialties','EHR auto-fill','Pre-chart prep','Coding assistance','HIPAA compliant'],
 true, 2020, 'Ambience Healthcare', false, 81.00, 59.00),

('PathAI',               'pathai',               'AI-powered pathology image analysis for oncology',
 'PathAI uses deep learning to analyze pathology slides, helping pathologists detect cancer biomarkers, quantify tumor characteristics, and standardize diagnostic accuracy across labs.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://pathai.com', 'enterprise',
 ARRAY['Digital pathology','Biomarker detection','Slide analysis','Research tools','Clinical trials support','Lab integration'],
 true, 2016, 'PathAI', false, 79.00, 54.00),

('Glass AI',             'glass-ai',             'AI clinical reasoning and differential diagnosis tool',
 'Glass AI helps clinicians build differential diagnoses, draft clinical plans, and explore treatment options using a specialized medical AI trained on clinical literature.',
 (SELECT id FROM categories WHERE slug='healthcare-ai'), 'https://glass.health', 'freemium',
 ARRAY['Differential diagnosis','Clinical plans','Drug interactions','Evidence citations','Symptom checker','SOAP notes'],
 true, 2022, 'Glass Health', false, 76.00, 57.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- LEGAL AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Harvey AI',       'harvey-ai',       'Enterprise AI legal assistant built on frontier models',
 'Harvey AI is purpose-built for law firms and legal teams, providing AI-powered contract analysis, legal research, due diligence, and document drafting grounded in legal reasoning.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://harvey.ai', 'enterprise',
 ARRAY['Contract analysis','Legal research','Due diligence','Drafting','Multi-jurisdiction','Data privacy'],
 true, 2022, 'Harvey AI', false, 87.00, 70.00),

('Spellbook',       'spellbook',       'AI contract drafting and review inside Microsoft Word',
 'Spellbook integrates directly into Microsoft Word to help lawyers draft, review, and negotiate contracts using AI trained on millions of legal agreements — without leaving their workflow.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://spellbook.legal', 'paid',
 ARRAY['Word add-in','Contract drafting','Red-flag detection','Clause suggestions','Negotiation assist','Standard clause library'],
 true, 2022, 'Rally Legal', false, 81.00, 62.00),

('Ironclad AI',     'ironclad-ai',     'AI contract lifecycle management platform',
 'Ironclad''s AI automates the entire contract lifecycle — from template generation and negotiation to obligation tracking and renewal alerts — replacing manual legal workflow bottlenecks.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://ironcladapp.com', 'enterprise',
 ARRAY['Contract automation','Workflow builder','Obligation tracking','Risk flagging','eSignature','Analytics dashboard'],
 true, 2012, 'Ironclad', true, 84.00, 66.00),

('Luminance',       'luminance',       'AI contract analysis and due diligence platform',
 'Luminance uses a proprietary legal AI to read and categorize contracts at superhuman speed, identifying risks, anomalies, and key clauses across large document sets for M&A and compliance.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://luminance.com', 'enterprise',
 ARRAY['Bulk contract analysis','Anomaly detection','M&A due diligence','Clause extraction','Multilingual','Contract negotiation AI'],
 true, 2015, 'Luminance', false, 83.00, 64.00),

('Lexis+ AI',       'lexis-plus-ai',   'AI legal research with citation-safe grounding',
 'Lexis+ AI provides generative AI legal research built directly into LexisNexis, with answers grounded exclusively in verified legal sources and full citation transparency.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://lexisnexis.com/lexis-plus-ai', 'paid',
 ARRAY['Grounded legal research','Case law search','Brief drafting','Shepardize citations','Jurisdiction filtering','Document summarization'],
 true, 2023, 'LexisNexis', true, 85.00, 68.00),

('Clio Duo',        'clio-duo',        'AI practice management assistant embedded in Clio',
 'Clio Duo is the AI assistant built into Clio Manage, helping law firms draft emails, summarize matters, analyze documents, and surface client insights without leaving their practice management software.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://clio.com', 'paid',
 ARRAY['Matter summarization','Document drafting','Client Q&A','Time entry suggestions','Billing insights','Clio native'],
 false, 2023, 'Clio', true, 80.00, 62.00),

('Litera',          'litera',          'AI document creation and proofreading for law firms',
 'Litera offers AI-powered contract lifecycle management, document comparison, metadata cleaning, and proofreading tools purpose-built for the rigorous standards of legal document production.',
 (SELECT id FROM categories WHERE slug='legal-ai'), 'https://litera.com', 'paid',
 ARRAY['Document comparison','Metadata cleaning','Clause library','Proofreading AI','Contract lifecycle','Word integration'],
 true, 1995, 'Litera', false, 78.00, 59.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- FINANCE AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('AlphaSense',      'alphasense',     'AI market intelligence search over earnings and filings',
 'AlphaSense uses NLP and AI to search across earnings calls, SEC filings, broker research, and news — helping investors and analysts surface insights faster than traditional research methods.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://alpha-sense.com', 'paid',
 ARRAY['Earnings call search','SEC filing analysis','Sentiment tracking','Smart synonyms','Broker research','Alert system'],
 true, 2011, 'AlphaSense', true, 86.00, 69.00),

('FinChat',         'finchat',        'AI financial research with verified public company data',
 'FinChat provides AI-powered financial research grounded in verified data from public company filings. Ask questions about any public company and get cited, sourced answers with financial charts.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://finchat.io', 'freemium',
 ARRAY['Public company data','Financial charts','Cited answers','Earnings transcripts','Segment analysis','Competitor comparison'],
 true, 2022, 'FinChat', false, 80.00, 63.00),

('Kensho',          'kensho',         'AI analytics and NLP for financial data intelligence',
 'Kensho (an S&P Global company) provides AI-powered data linking, speech-to-text for earnings calls, and natural language analytics tools for financial institutions and asset managers.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://kensho.com', 'enterprise',
 ARRAY['Earnings transcription','Data linking','NLP analytics','Event detection','Market signals','API platform'],
 true, 2013, 'Kensho (S&P Global)', true, 84.00, 63.00),

('Composer',        'composer',       'AI-powered algorithmic trading automation platform',
 'Composer lets you build, backtest, and deploy systematic trading strategies using a no-code visual editor and AI that writes strategy logic from natural language descriptions.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://composer.trade', 'freemium',
 ARRAY['Strategy builder','Backtesting','Auto-rebalancing','AI strategy generation','Portfolio analytics','Options support'],
 true, 2020, 'Composer Technologies', false, 76.00, 58.00),

('Magnifi',         'magnifi',        'AI investment research and portfolio screening assistant',
 'Magnifi is an AI-powered investment platform that lets advisors and individual investors search, compare, and analyze financial products using natural language queries.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://magnifi.com', 'freemium',
 ARRAY['Natural language search','Fund comparison','Portfolio X-ray','ESG screening','Risk analysis','Advisor tools'],
 true, 2018, 'TIFIN', false, 75.00, 57.00),

('Daloopa',         'daloopa',        'AI that auto-populates financial models from filings',
 'Daloopa uses AI to extract and structure financial data from earnings releases and SEC filings, automatically populating Excel financial models in real time — eliminating hours of manual work.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://daloopa.com', 'paid',
 ARRAY['Auto model population','SEC filing extraction','Excel add-in','Historical data','Real-time updates','Audit trail'],
 true, 2019, 'Daloopa', false, 78.00, 56.00),

('Brex AI',         'brex-ai',        'AI financial controller for spend management and forecasting',
 'Brex AI embeds AI into corporate spend management — automatically categorizing expenses, flagging out-of-policy spend, writing budget memos, and forecasting cash runway.',
 (SELECT id FROM categories WHERE slug='finance-ai'), 'https://brex.com', 'paid',
 ARRAY['Expense categorization','Policy enforcement','Cash forecasting','Budget memos','ERP sync','Real-time reporting'],
 true, 2017, 'Brex', true, 82.00, 66.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- EDUCATION AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Duolingo Max',    'duolingo-max',    'AI language learning with immersive roleplay and feedback',
 'Duolingo Max adds GPT-4 powered features to Duolingo: Roleplay lets you practice real conversations with AI, and Explain My Answer gives personalized feedback on every mistake.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://duolingo.com', 'freemium',
 ARRAY['AI roleplay','Personalized feedback','40+ languages','Streak system','Adaptive lessons','Voice recognition'],
 false, 2023, 'Duolingo', true, 90.00, 85.00),

('Synthesis',       'synthesis',       'AI math and reasoning tutor for K-12 students',
 'Synthesis is an AI-powered learning platform for children (ages 5–14) that develops mathematical thinking, problem-solving, and collaboration skills through adaptive game-based challenges.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://synthesis.com', 'paid',
 ARRAY['Adaptive math problems','Logic games','Progress tracking','Parent dashboard','Collaborative play','AI tutor'],
 false, 2020, 'Synthesis', false, 82.00, 67.00),

('Quizlet AI',      'quizlet-ai',      'AI-powered flashcard, study plan, and quiz generation',
 'Quizlet''s AI features automatically generate flashcard sets from uploaded notes, create practice tests, explain answers, and build personalized study schedules — used by 60M+ students.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://quizlet.com', 'freemium',
 ARRAY['AI flashcard generation','Adaptive practice tests','Step-by-step explanations','Study schedule','60M+ users','Mobile app'],
 true, 2005, 'Quizlet', true, 88.00, 82.00),

('Turnitin',        'turnitin',        'AI writing detection and academic integrity platform',
 'Turnitin detects AI-generated writing, paraphrasing, and plagiarism in student submissions, providing instructors with similarity reports and AI detection indicators used by 16,000+ institutions.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://turnitin.com', 'paid',
 ARRAY['AI detection','Plagiarism check','Similarity reports','Feedback studio','Canvas & Blackboard integration','16,000+ institutions'],
 true, 1998, 'Turnitin', true, 87.00, 79.00),

('MathGPT',         'mathgpt',         'AI math problem solver with step-by-step explanations',
 'MathGPT solves math problems from text input or photo upload, providing step-by-step explanations across arithmetic, algebra, calculus, and statistics — designed for students and educators.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://mathgpt.ai', 'freemium',
 ARRAY['Photo math','Step-by-step solutions','Calculus support','Graph visualization','Practice problems','Multilingual'],
 true, 2023, 'MathGPT', false, 76.00, 62.00),

('Socratic by Google', 'socratic-google', 'AI homework helper that explains concepts by subject',
 'Socratic uses Google AI to help students understand homework problems across math, science, history, and English — by scanning a question with their phone and surfacing the best explanations.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://socratic.org', 'free',
 ARRAY['Photo question scan','Multi-subject support','Video explanations','Khan Academy links','Step-by-step guides','Offline access'],
 false, 2013, 'Google', true, 83.00, 74.00),

('Coursera Coach',  'coursera-coach',  'AI learning coach embedded across Coursera courses',
 'Coursera Coach is an AI assistant inside Coursera that answers learner questions about course content, explains difficult concepts, helps debug code assignments, and guides learners to completion.',
 (SELECT id FROM categories WHERE slug='education-ai'), 'https://coursera.org', 'paid',
 ARRAY['In-course Q&A','Code debugging help','Concept explanation','Learning path guidance','Certificate programs','Enterprise learning'],
 false, 2023, 'Coursera', true, 84.00, 72.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- HR & RECRUITING AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Eightfold AI',    'eightfold-ai',    'AI talent intelligence for hiring, retention, and reskilling',
 'Eightfold''s Talent Intelligence Platform uses deep learning to match candidates to roles, identify internal mobility opportunities, predict attrition, and build equitable hiring pipelines at scale.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://eightfold.ai', 'enterprise',
 ARRAY['Talent matching','Skills inference','Internal mobility','Diversity hiring','Candidate rediscovery','ATS integration'],
 true, 2016, 'Eightfold AI', false, 85.00, 67.00),

('Paradox',         'paradox',         'AI recruiting assistant Olivia for screening and scheduling',
 'Paradox''s conversational AI assistant Olivia automates the high-volume recruiting workflow — screening candidates via chat, scheduling interviews, sending reminders, and onboarding new hires.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://paradox.ai', 'paid',
 ARRAY['Conversational screening','Auto-scheduling','SMS & WhatsApp','ATS sync','Career site chatbot','Onboarding automation'],
 true, 2016, 'Paradox', false, 83.00, 65.00),

('HireVue',         'hirevue',         'AI video interview analysis and candidate assessment',
 'HireVue''s AI-powered hiring platform includes on-demand video interviews, structured game-based assessments, and AI scoring to help enterprises screen candidates faster and more consistently.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://hirevue.com', 'paid',
 ARRAY['Video interviews','AI scoring','Game assessments','Structured interviews','ATS integration','Compliance tools'],
 true, 2004, 'HireVue', true, 82.00, 65.00),

('Textio',          'textio',          'AI writing assistant for inclusive job descriptions',
 'Textio analyzes job postings in real time and provides AI-powered suggestions to remove biased language, optimize for diverse applicant pools, and improve application rates.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://textio.com', 'paid',
 ARRAY['Bias detection','Language optimization','Diversity impact scoring','ATS integration','Performance prediction','Template library'],
 true, 2014, 'Textio', false, 79.00, 60.00),

('Fetcher',         'fetcher',         'AI-automated candidate sourcing and outreach platform',
 'Fetcher automatically sources qualified candidates from across the web, builds personalized outreach sequences, and learns from recruiter feedback to improve match quality over time.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://fetcher.ai', 'paid',
 ARRAY['Automated sourcing','Email sequences','Candidate scoring','DEI filtering','ATS sync','Recruiter analytics'],
 true, 2016, 'Fetcher', false, 77.00, 58.00),

('Beamery',         'beamery',         'AI talent CRM and workforce planning platform',
 'Beamery''s talent lifecycle platform uses AI to build talent pipelines, personalize candidate engagement, match internal employees to opportunities, and forecast future talent needs.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://beamery.com', 'enterprise',
 ARRAY['Talent CRM','Skills graph','Internal mobility','Career pathing','Workforce planning','Candidate nurturing'],
 true, 2013, 'Beamery', false, 80.00, 60.00),

('Leena AI',        'leena-ai',        'AI HR assistant for employee self-service and onboarding',
 'Leena AI is an HR automation platform that resolves employee queries, automates onboarding workflows, collects feedback, and provides HR insights — integrating with Workday, SAP, and ServiceNow.',
 (SELECT id FROM categories WHERE slug='hr-recruiting'), 'https://leena.ai', 'paid',
 ARRAY['Employee self-service','Onboarding automation','Policy Q&A','Feedback surveys','HRIS integration','Multi-language'],
 true, 2018, 'Leena AI', false, 76.00, 56.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- CYBERSECURITY AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Darktrace',              'darktrace',              'AI autonomous threat detection and response platform',
 'Darktrace''s Self-Learning AI models normal behavior across every user and device in an organization, then autonomously detects and neutralizes novel threats in real time — including zero-days.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://darktrace.com', 'enterprise',
 ARRAY['Self-learning AI','Autonomous response','Email security','Cloud protection','OT/IoT security','Threat visualization'],
 true, 2013, 'Darktrace', true, 88.00, 72.00),

('CrowdStrike Charlotte AI', 'crowdstrike-charlotte-ai', 'Generative AI security analyst in Falcon platform',
 'Charlotte AI is CrowdStrike''s generative AI analyst embedded in the Falcon platform, letting security teams ask natural language questions about threats, incidents, and vulnerabilities.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://crowdstrike.com', 'enterprise',
 ARRAY['Natural language threat queries','Incident summarization','Threat hunting','Guided remediation','Falcon native','Real-time telemetry'],
 true, 2023, 'CrowdStrike', true, 87.00, 70.00),

('Microsoft Security Copilot', 'microsoft-security-copilot', 'AI security analyst across the Microsoft security stack',
 'Microsoft Security Copilot is a generative AI assistant that helps security teams investigate incidents, hunt threats, assess exposure, and write security policies using natural language.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://microsoft.com/security/copilot', 'paid',
 ARRAY['Incident investigation','Threat hunting','Vulnerability assessment','Policy drafting','Sentinel integration','Defender integration'],
 true, 2023, 'Microsoft', true, 86.00, 71.00),

('Snyk',                   'snyk',                   'AI-powered developer security for code and dependencies',
 'Snyk finds and fixes security vulnerabilities in code, open source libraries, containers, and infrastructure-as-code — integrated directly into developer workflows and CI/CD pipelines.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://snyk.io', 'freemium',
 ARRAY['SAST','SCA','Container scanning','IaC security','AI fix suggestions','IDE integration','CI/CD plugins'],
 true, 2015, 'Snyk', true, 87.00, 76.00),

('Vectra AI',              'vectra-ai',              'AI network detection and response (NDR) platform',
 'Vectra AI uses AI to detect attacker behaviors across cloud, data center, and SaaS environments in real time, triaging thousands of alerts to surface only the most urgent threats for analysts.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://vectra.ai', 'enterprise',
 ARRAY['Network detection','AI triage','Cloud coverage','Attack signal intelligence','SIEM integration','Threat investigation'],
 true, 2012, 'Vectra AI', false, 83.00, 64.00),

('Recorded Future',        'recorded-future',        'AI threat intelligence from open, dark, and technical web',
 'Recorded Future collects and analyzes threat intelligence from open web, dark web, and technical sources using AI to provide actionable indicators, actor profiles, and vulnerability prioritization.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://recordedfuture.com', 'enterprise',
 ARRAY['Threat intelligence','Dark web monitoring','Vulnerability prioritization','Actor tracking','SIEM integration','API'],
 true, 2009, 'Recorded Future (Mastercard)', true, 86.00, 67.00),

('SentinelOne',            'sentinelone',            'Autonomous AI endpoint protection and XDR platform',
 'SentinelOne''s Singularity platform provides autonomous AI-driven protection across endpoint, cloud, and identity, with Purple AI for natural language threat hunting and investigation.',
 (SELECT id FROM categories WHERE slug='cybersecurity'), 'https://sentinelone.com', 'paid',
 ARRAY['Endpoint protection','XDR','Purple AI analyst','Autonomous response','Cloud workload security','Identity protection'],
 true, 2013, 'SentinelOne', true, 87.00, 72.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- E-COMMERCE AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Nosto',           'nosto',           'AI personalization engine for e-commerce product discovery',
 'Nosto delivers personalized product recommendations, dynamic content, pop-ups, and email campaigns powered by real-time shopper behavior AI — across web, mobile, and email channels.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://nosto.com', 'paid',
 ARRAY['Product recommendations','Dynamic content','Email personalization','Search personalization','A/B testing','Real-time AI'],
 true, 2011, 'Nosto', false, 82.00, 64.00),

('Dynamic Yield',   'dynamic-yield',   'AI personalization and experimentation for digital commerce',
 'Dynamic Yield (a Mastercard company) personalizes every customer touchpoint using AI — product recommendations, content targeting, triggered messages, and A/B/n testing at scale.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://dynamicyield.com', 'enterprise',
 ARRAY['Recommendations','A/B testing','Triggered messaging','Audience segmentation','Mobile personalization','API'],
 true, 2011, 'Dynamic Yield (Mastercard)', true, 84.00, 66.00),

('Rebuy',           'rebuy',           'AI smart cart and product recommendation engine for Shopify',
 'Rebuy personalizes the entire Shopify shopping journey — smart cart, checkout upsells, post-purchase offers, and reorder landing pages — using AI trained on order history and behavior.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://rebuyengine.com', 'paid',
 ARRAY['Smart cart','Checkout upsells','Post-purchase flows','Reorder pages','A/B testing','Klaviyo integration'],
 true, 2015, 'Rebuy Engine', false, 79.00, 62.00),

('Constructor',     'constructor-io',  'AI-first product search and discovery for large catalogs',
 'Constructor replaces legacy site search with an AI search and browse engine that learns from your shoppers'' behavior to optimize results, rankings, and filters for maximum conversion.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://constructor.io', 'paid',
 ARRAY['AI search','Behavioral learning','Auto-faceting','Recommendations','A/B testing','Headless API'],
 true, 2015, 'Constructor.io', false, 80.00, 60.00),

('Wunderkind',      'wunderkind',      'AI identity resolution and triggered marketing at scale',
 'Wunderkind identifies anonymous website visitors and triggers personalized email and SMS messages at the perfect moment, helping e-commerce brands recover abandonment and drive repeat purchases.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://wunderkind.co', 'enterprise',
 ARRAY['Identity resolution','Triggered email','SMS marketing','Abandonment recovery','Revenue attribution','Anonymous visitor ID'],
 true, 2010, 'Wunderkind', false, 78.00, 59.00),

('Octane AI',       'octane-ai',       'AI quiz and zero-party data collection for Shopify brands',
 'Octane AI enables Shopify brands to build product recommendation quizzes, collect zero-party data, and send hyper-personalized email and SMS flows based on quiz responses.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://octaneai.com', 'paid',
 ARRAY['Product quizzes','Zero-party data','Personalized flows','Klaviyo integration','Shopify native','Analytics'],
 true, 2016, 'Octane AI', false, 77.00, 60.00),

('Searchspring',    'searchspring',    'AI site search, merchandising, and personalization for retail',
 'Searchspring provides intelligent site search, faceted navigation, product merchandising, and personalized recommendations for mid-market and enterprise e-commerce retailers.',
 (SELECT id FROM categories WHERE slug='ecommerce-ai'), 'https://searchspring.com', 'paid',
 ARRAY['AI site search','Merchandising rules','Personalization','Faceted navigation','Analytics','Headless support'],
 true, 2007, 'Searchspring (Athos Commerce)', false, 76.00, 57.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- MUSIC & AUDIO AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Suno',            'suno',            'Full song AI generation with vocals from text prompts',
 'Suno generates complete songs — including instruments and vocals — from a text description in seconds. The v4 model produces broadcast-quality tracks across any genre or mood.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://suno.com', 'freemium',
 ARRAY['Full song generation','Vocal synthesis','Genre control','Lyric writing','Audio download','Commercial license'],
 true, 2023, 'Suno AI', false, 90.00, 82.00),

('Udio',            'udio',            'Studio-quality AI music creation from text prompts',
 'Udio generates high-fidelity music tracks with detailed genre, mood, and instrumentation control. Designed for musicians and producers who want AI as a creative collaborator.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://udio.com', 'freemium',
 ARRAY['Studio-quality output','Genre mixing','Stem downloads','Lyrics generation','Extend tracks','Remix mode'],
 true, 2024, 'Udio AI', false, 86.00, 76.00),

('AIVA',            'aiva',            'AI composition assistant for film, game, and media music',
 'AIVA (Artificial Intelligence Virtual Artist) composes emotional soundtrack music for film, games, and commercials. It can generate in specific styles, keys, and time signatures.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://aiva.ai', 'freemium',
 ARRAY['Orchestral composition','Style presets','MIDI export','Full score','Royalty-free','Custom training'],
 true, 2016, 'AIVA Technologies', false, 78.00, 59.00),

('Soundraw',        'soundraw',        'AI royalty-free music generator for content creators',
 'Soundraw lets creators generate unique, royalty-free background music by selecting mood, genre, tempo, and length — with full customization of each section and immediate commercial use rights.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://soundraw.io', 'paid',
 ARRAY['Mood-based generation','Royalty-free','Section editing','BPM control','Stem download','Unlimited tracks'],
 true, 2020, 'Soundraw', false, 79.00, 63.00),

('Mubert',          'mubert',          'AI generative music streaming and API for developers',
 'Mubert generates real-time adaptive music streams for any context — focus, workout, ambient — and provides a developer API to embed generative audio into apps, games, and products.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://mubert.com', 'freemium',
 ARRAY['Real-time generation','Developer API','Mood-based streams','Royalty-free','Video sync','Channel creation'],
 true, 2017, 'Mubert', false, 76.00, 58.00),

('Boomy',           'boomy',           'Instant AI song creation and streaming distribution',
 'Boomy lets anyone create a song in seconds with AI, then distributes it to Spotify, Apple Music, and TikTok — earning royalties. Over 19M songs created by the Boomy community.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://boomy.com', 'freemium',
 ARRAY['Instant song creation','Streaming distribution','Royalty earnings','19M+ songs','Style selection','Mobile app'],
 false, 2018, 'Boomy', false, 75.00, 61.00),

('Beatoven.ai',     'beatoven-ai',     'AI background music generation for video and podcast',
 'Beatoven.ai generates custom, mood-based background music for videos, podcasts, and content creators. It composes original tracks that match the pacing and emotion of your content.',
 (SELECT id FROM categories WHERE slug='music-audio'), 'https://beatoven.ai', 'freemium',
 ARRAY['Mood-based composition','Video sync','Genre selection','Royalty-free','Podcast use','DAW export'],
 true, 2021, 'Beatoven', false, 73.00, 55.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- 3D & GAME DEV AI ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Luma AI',         'luma-ai',         'NeRF 3D capture and text-to-video Dream Machine',
 'Luma AI offers two products: NeRF-based 3D scene capture from phone video, and Dream Machine — a state-of-the-art text/image-to-video model producing physically plausible, high-quality clips.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://lumalabs.ai', 'freemium',
 ARRAY['NeRF capture','Text-to-video','Image-to-video','3D scene export','API','5-second HD clips'],
 true, 2021, 'Luma AI', false, 86.00, 72.00),

('Kaedim',          'kaedim',          'AI 2D image to production-ready 3D model conversion',
 'Kaedim converts 2D concept art and reference images into optimized, low-poly 3D game assets within minutes — maintaining artistic style with clean topology ready for game engines.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://kaedim3d.com', 'paid',
 ARRAY['Image-to-3D','Low-poly optimization','Texture generation','Game engine export','FBX/GLB/OBJ','Style preservation'],
 true, 2021, 'Kaedim', false, 78.00, 58.00),

('CSM AI',          'csm-ai',          'AI 3D asset generator from images and text prompts',
 'CSM (Common Sense Machines) generates 3D objects from images, text, or video using AI. Its World2World model enables spatial understanding for robotics, games, and XR applications.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://csm.ai', 'freemium',
 ARRAY['Image-to-3D','Text-to-3D','Video-to-3D','glTF export','Mesh optimization','Texture UV mapping'],
 true, 2022, 'Common Sense Machines', false, 76.00, 57.00),

('Alpha3D',         'alpha3d',         'AI image-to-3D mesh generator for e-commerce and games',
 'Alpha3D transforms 2D product photos into photorealistic 3D models using AI — enabling e-commerce stores, game developers, and AR/VR creators to build 3D content without manual modeling.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://alpha3d.io', 'freemium',
 ARRAY['Photo-to-3D','PBR textures','glTF/USDZ export','E-commerce AR','Bulk processing','API'],
 true, 2022, 'Alpha3D', false, 75.00, 56.00),

('Spline AI',       'spline-ai',       'Browser-based 3D design with AI generation features',
 'Spline is a browser-based 3D design tool with AI capabilities for generating 3D objects and scenes from text prompts, plus real-time collaboration, animations, and web export.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://spline.design', 'freemium',
 ARRAY['Browser-based 3D','AI generation','Real-time collaboration','Web export','Animation tools','AR preview'],
 true, 2020, 'Spline', false, 80.00, 66.00),

('Ready Player Me', 'ready-player-me', 'AI cross-game avatar creator with SDK integration',
 'Ready Player Me lets users create personalized 3D avatars from a selfie that work across 8,000+ games and apps via a universal SDK — the leading metaverse identity standard.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://readyplayer.me', 'freemium',
 ARRAY['Selfie-to-avatar','8,000+ app support','Unity & Unreal SDK','Custom avatar store','NFT support','Analytics'],
 true, 2014, 'Ready Player Me', false, 82.00, 68.00),

('Inworld AI',      'inworld-ai',      'AI NPC engine for lifelike game character dialogue',
 'Inworld AI provides a character engine for game developers to build NPCs with persistent memory, personality, emotions, and real-time adaptive conversation — integrating with Unity and Unreal.',
 (SELECT id FROM categories WHERE slug='3d-game-dev'), 'https://inworld.ai', 'freemium',
 ARRAY['NPC personality engine','Real-time dialogue','Memory & goals','Unity/Unreal SDK','Safety filters','API'],
 true, 2021, 'Inworld AI', false, 80.00, 63.00)

ON CONFLICT (slug) DO NOTHING;

-- ---- AI AGENTS & AUTOMATION ----
INSERT INTO ai_tools (name, slug, tagline, description, category_id, website_url, pricing_model, features, api_available, founded_year, company_name, is_verified, ranking_score, popularity_score) VALUES

('Relevance AI',    'relevance-ai',    'No-code platform for building and deploying AI agents',
 'Relevance AI enables business teams to build AI agents and multi-agent systems without code — connecting to any API, running long tasks autonomously, and integrating into existing tools.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://relevanceai.com', 'freemium',
 ARRAY['No-code agent builder','Tool integration','Long-running tasks','Multi-agent teams','API connections','Bulk task runs'],
 true, 2020, 'Relevance AI', false, 82.00, 65.00),

('CrewAI',          'crewai',          'Open-source framework for orchestrating multi-agent AI teams',
 'CrewAI is the leading open-source Python framework for building collaborative multi-agent AI systems where agents take on defined roles, share context, and complete complex tasks together.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://crewai.com', 'freemium',
 ARRAY['Role-based agents','Sequential & parallel tasks','Tool use','Memory management','Human-in-loop','Enterprise platform'],
 true, 2024, 'CrewAI', false, 85.00, 73.00),

('Stack AI',        'stack-ai',        'No-code AI workflow builder for enterprise automation',
 'Stack AI lets enterprises build AI-powered workflows — document processing, data extraction, customer support bots, and internal automation — with a visual drag-and-drop interface.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://stack-ai.com', 'freemium',
 ARRAY['Visual workflow builder','Document AI','LLM chaining','Enterprise SSO','On-premise deploy','100+ integrations'],
 true, 2023, 'Stack AI', false, 79.00, 62.00),

('Flowise',         'flowise',         'Open-source drag-and-drop LLM orchestration tool',
 'Flowise is a self-hostable, open-source tool for visually building LLM applications — RAG pipelines, chatbots, and agents — using a node-based drag-and-drop interface without coding.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://flowiseai.com', 'free',
 ARRAY['Drag-and-drop builder','RAG pipelines','Self-hostable','100+ nodes','API endpoint generation','Open-source'],
 true, 2023, 'Flowise', false, 80.00, 67.00),

('Taskade AI',      'taskade-ai',      'AI-powered task management with autonomous agent workflows',
 'Taskade combines AI project management with autonomous AI agents that can research, write, summarize, and complete tasks within projects — turning your to-do list into an AI-powered team.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://taskade.com', 'freemium',
 ARRAY['AI task agents','Project templates','Mind maps','Video chat','Custom agent personas','Team collaboration'],
 true, 2019, 'Taskade', false, 78.00, 63.00),

('Wordware',        'wordware',        'Prompt-as-code IDE for building and deploying AI agents',
 'Wordware is an IDE where prompts are first-class code: build complex AI agents using markdown-like syntax, collaborate with non-engineers, version control flows, and deploy as APIs.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://wordware.ai', 'freemium',
 ARRAY['Prompt IDE','Team collaboration','Version control','API deployment','Tool calling','Human-in-loop'],
 true, 2024, 'Wordware', false, 76.00, 58.00),

('LangSmith',       'langsmith',       'AI agent observability, testing, and deployment platform',
 'LangSmith by LangChain provides the infrastructure to debug, test, evaluate, and monitor LLM applications and agents in production — with a dataset playground and automated evaluation suite.',
 (SELECT id FROM categories WHERE slug='ai-agents'), 'https://smith.langchain.com', 'freemium',
 ARRAY['Trace & debug','Dataset management','Automated evaluation','A/B testing','Latency monitoring','Production dashboards'],
 true, 2023, 'LangChain', false, 83.00, 69.00)

ON CONFLICT (slug) DO NOTHING;

COMMIT;
