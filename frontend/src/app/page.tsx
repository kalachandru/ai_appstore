export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import {
  Search,
  Zap,
  CheckCircle,
  ArrowRight,
  Users,
  Star,
  ChevronRight,
  PenLine,
  ImageIcon,
  Code2,
  Video,
  BarChart2,
  MessageSquare,
  Megaphone,
  Palette,
  Bot,
  Settings2,
  Shield,
  ShoppingBag,
  Gamepad2,
  Layers,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import SearchBar from '@/components/search/SearchBar';
import ToolGrid from '@/components/tools/ToolGrid';
import { getCategories, getTools, getTrending, getEditorPicks } from '@/lib/api';
import type { Category, Tool } from '@/lib/types';

async function fetchHomeData() {
  try {
    const [categoriesRes, toolsRes, trendingRes, editorPicksRes] = await Promise.allSettled([
      getCategories(),
      getTools({ sort: 'ranking_score', limit: 8 }),
      getTrending(),
      getEditorPicks('featured', 6),
    ]);

    const categories =
      categoriesRes.status === 'fulfilled' ? categoriesRes.value.categories : [];
    const tools =
      toolsRes.status === 'fulfilled' ? toolsRes.value.tools : [];
    const trending =
      trendingRes.status === 'fulfilled' ? trendingRes.value.map((t) => t.query) : [];
    const editorPicks =
      editorPicksRes.status === 'fulfilled' ? editorPicksRes.value : [];

    return { categories, tools, trending, editorPicks };
  } catch {
    return { categories: [], tools: [], trending: [], editorPicks: [] };
  }
}

const categoryIconMap: Record<string, LucideIcon> = {
  'text-writing': PenLine,
  'image-generation': ImageIcon,
  'code-development': Code2,
  'video-audio': Video,
  'data-analytics': BarChart2,
  productivity: Zap,
  'customer-support': MessageSquare,
  marketing: Megaphone,
  design: Palette,
  research: Search,
  'ai-agents': Bot,
  automation: Settings2,
  cybersecurity: Shield,
  'e-commerce': ShoppingBag,
  '3d-game-dev': Gamepad2,
  development: Code2,
  default: Layers,
};

type CategoryStyle = { from: string; to: string; ring: string; badge: string; count: string };
const categoryStyles: Record<string, CategoryStyle> = {
  'text-writing':    { from: 'from-violet-500', to: 'to-purple-600', ring: 'ring-violet-100', badge: 'bg-violet-50 text-violet-700', count: 'text-violet-600' },
  'image-generation':{ from: 'from-pink-500',   to: 'to-rose-500',   ring: 'ring-pink-100',   badge: 'bg-pink-50 text-pink-700',     count: 'text-pink-600'   },
  'code-development':{ from: 'from-blue-500',   to: 'to-indigo-600', ring: 'ring-blue-100',   badge: 'bg-blue-50 text-blue-700',     count: 'text-blue-600'   },
  'video-audio':     { from: 'from-red-500',    to: 'to-orange-500', ring: 'ring-red-100',    badge: 'bg-red-50 text-red-700',       count: 'text-red-600'    },
  'data-analytics':  { from: 'from-cyan-500',   to: 'to-teal-600',   ring: 'ring-cyan-100',   badge: 'bg-cyan-50 text-cyan-700',     count: 'text-cyan-600'   },
  productivity:      { from: 'from-amber-400',  to: 'to-orange-500', ring: 'ring-amber-100',  badge: 'bg-amber-50 text-amber-700',   count: 'text-amber-600'  },
  'customer-support':{ from: 'from-emerald-500',to: 'to-green-600',  ring: 'ring-emerald-100',badge: 'bg-emerald-50 text-emerald-700',count:'text-emerald-600' },
  marketing:         { from: 'from-fuchsia-500',to: 'to-pink-600',   ring: 'ring-fuchsia-100',badge: 'bg-fuchsia-50 text-fuchsia-700',count:'text-fuchsia-600' },
  design:            { from: 'from-sky-500',    to: 'to-blue-600',   ring: 'ring-sky-100',    badge: 'bg-sky-50 text-sky-700',       count: 'text-sky-600'    },
  research:          { from: 'from-indigo-500', to: 'to-blue-700',   ring: 'ring-indigo-100', badge: 'bg-indigo-50 text-indigo-700', count: 'text-indigo-600' },
  'ai-agents':       { from: 'from-slate-600',  to: 'to-gray-800',   ring: 'ring-slate-100',  badge: 'bg-slate-50 text-slate-700',   count: 'text-slate-600'  },
  cybersecurity:     { from: 'from-red-600',    to: 'to-rose-700',   ring: 'ring-red-100',    badge: 'bg-red-50 text-red-700',       count: 'text-red-600'    },
  'e-commerce':      { from: 'from-green-500',  to: 'to-emerald-600',ring: 'ring-green-100',  badge: 'bg-green-50 text-green-700',   count: 'text-green-600'  },
  '3d-game-dev':     { from: 'from-purple-500', to: 'to-indigo-600', ring: 'ring-purple-100', badge: 'bg-purple-50 text-purple-700', count: 'text-purple-600' },
  development:       { from: 'from-blue-600',   to: 'to-indigo-700', ring: 'ring-blue-100',   badge: 'bg-blue-50 text-blue-700',     count: 'text-blue-600'   },
  default:           { from: 'from-primary-600',to: 'to-secondary-600',ring:'ring-primary-100',badge:'bg-primary-50 text-primary-700',count:'text-primary-600' },
};

const howItWorksSteps = [
  {
    step: '01',
    icon: Search,
    title: 'Describe Your Task',
    description:
      'Tell us what you need to accomplish in plain English. No technical jargon required.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    step: '02',
    icon: Zap,
    title: 'Get Your Workflow',
    description:
      'Our AI analyzes your request and generates a step-by-step workflow with the best tools for each stage.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    step: '03',
    icon: CheckCircle,
    title: 'Pick Your Tools',
    description:
      'Compare recommendations, read reviews, and choose tools that fit your needs and budget.',
    color: 'bg-green-50 text-green-600',
  },
];

export default async function HomePage() {
  const { categories, tools, trending, editorPicks } = await fetchHomeData();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium text-blue-100 mb-6">
              <Zap className="w-4 h-4 text-yellow-300" />
              AI-Powered Tool Recommendations
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Find the Right{' '}
              <span className="gradient-text-light">AI Tool</span>{' '}
              for Any Task
            </h1>

            <p className="text-lg sm:text-xl text-blue-100 leading-relaxed mb-10 max-w-2xl mx-auto">
              Describe your workflow, get personalized AI tool recommendations, and make
              confident decisions with side-by-side comparisons.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <SearchBar
                size="large"
                placeholder="e.g. 'Build a mobile app', 'Create marketing content', 'Analyze survey data'"
                mode="both"
              />
            </div>

            {/* Trending searches */}
            {trending.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
                <span className="text-sm text-blue-300">Trending:</span>
                {trending.slice(0, 5).map((query) => (
                  <Link
                    key={query}
                    href={`/search?q=${encodeURIComponent(query)}`}
                    className="text-sm bg-white/10 hover:bg-white/20 text-blue-100 px-3 py-1 rounded-full transition-colors border border-white/10"
                  >
                    {query}
                  </Link>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-12 pt-10 border-t border-white/10">
              {[
                { value: '500+', label: 'AI Tools' },
                { value: '50+', label: 'Categories' },
                { value: '10K+', label: 'Reviews' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-blue-300 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">How It Works</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Get personalized AI tool recommendations in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorksSteps.map((item, idx) => (
              <div key={item.step} className="relative text-center">
                {/* Connector */}
                {idx < 2 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-gray-200 to-transparent z-0" />
                )}
                <div className="relative z-10">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${item.color} mb-4`}>
                    <item.icon className="w-7 h-7" />
                  </div>
                  <div className="text-xs font-bold text-gray-400 mb-2 tracking-wider">STEP {item.step}</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories grid */}
      {categories.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Browse by Category</h2>
                <p className="text-gray-500">Explore AI tools organized by use case.</p>
              </div>
              <Link
                href="/categories"
                className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:text-primary-800 transition-colors"
              >
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.slice(0, 8).map((cat: Category) => {
                const Icon = categoryIconMap[cat.slug] || categoryIconMap.default;
                const style = categoryStyles[cat.slug] || categoryStyles.default;
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    {/* Gradient accent bar */}
                    <div className={`h-1.5 w-full bg-gradient-to-r ${style.from} ${style.to}`} />

                    <div className="p-5">
                      {/* Icon bubble */}
                      <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${style.from} ${style.to} mb-4 shadow-sm ring-4 ${style.ring}`}>
                        <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
                      </div>

                      <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 group-hover:text-gray-700 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                        {cat.description || `Explore ${cat.name} tools`}
                      </p>

                      {/* Footer */}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                        {cat.tool_count !== undefined ? (
                          <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
                            {cat.tool_count} tools
                          </span>
                        ) : <span />}
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="sm:hidden mt-4 text-center">
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-700"
              >
                View all categories <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Editor's Picks */}
      {editorPicks.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-100">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">Editor&apos;s Picks</h2>
                </div>
                <p className="text-gray-500">Handpicked by our team — the best tools for their category.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {editorPicks.map((tool: Tool) => (
                <div key={tool.id} className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-50 -m-0.5 rounded-2xl" />
                  <div className="relative bg-white rounded-2xl border border-amber-200 p-5 hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-primary-700 to-secondary-600 flex items-center justify-center">
                        {tool.logo_url ? (
                          <img src={tool.logo_url} alt={tool.name} className="w-full h-full object-contain" />
                        ) : (
                          <span className="text-white font-bold text-base">{tool.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/tools/${tool.slug}`}
                            className="font-semibold text-gray-900 text-sm hover:text-primary-700 transition-colors truncate"
                          >
                            {tool.name}
                          </Link>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{tool.category_name}</p>
                      </div>
                      <span className="flex-shrink-0 inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ★ Pick
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {tool.editor_pick_headline || tool.tagline}
                    </p>
                    {tool.avg_rating > 0 && (
                      <div className="flex items-center gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${s <= Math.round(tool.avg_rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
                          />
                        ))}
                        <span className="text-xs text-gray-500 ml-1">{tool.avg_rating.toFixed(1)}</span>
                      </div>
                    )}
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-800 transition-colors"
                    >
                      View details <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured tools */}
      {tools.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-1">Featured AI Tools</h2>
                <p className="text-gray-500">Top-rated tools across all categories.</p>
              </div>
              <Link
                href="/search"
                className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-primary-700 hover:text-primary-800 transition-colors"
              >
                Browse all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <ToolGrid tools={tools} />

            <div className="mt-8 text-center">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-medium px-6 py-3 rounded-xl transition-colors"
              >
                Browse All AI Tools
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-primary-700 to-secondary-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="flex -space-x-2">
              {['A', 'B', 'C', 'D'].map((letter) => (
                <div
                  key={letter}
                  className="w-10 h-10 rounded-full bg-white/20 border-2 border-white flex items-center justify-center text-sm font-semibold"
                >
                  {letter}
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center items-center gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-5 h-5 text-yellow-300 fill-yellow-300" />
            ))}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Join 500+ Beta Users Finding Better AI Tools
          </h2>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
            Get early access, exclusive recommendations, and help shape the future of AI tool discovery.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 bg-white text-primary-700 font-semibold px-7 py-3.5 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Users className="w-5 h-5" />
              Get Free Access
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors border border-white/20"
            >
              Explore Tools
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
