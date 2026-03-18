export const dynamic = 'force-dynamic';

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  LayoutGrid,
  PenLine,
  ImageIcon,
  Code2,
  Video,
  BarChart2,
  Zap,
  MessageSquare,
  Megaphone,
  Palette,
  Search,
  Bot,
  Settings2,
  Shield,
  ShoppingBag,
  Gamepad2,
  GraduationCap,
  DollarSign,
  HeartPulse,
  Layers,
  Database,
  Globe,
  Cpu,
  type LucideIcon,
} from 'lucide-react';
import { getCategories } from '@/lib/api';
import type { Category } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Browse AI Tool Categories',
  description: 'Explore AI tools organized by category. Find the best tools for writing, coding, design, video, data analysis, and more.',
};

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
  education: GraduationCap,
  finance: DollarSign,
  healthcare: HeartPulse,
  database: Database,
  'web-development': Globe,
  'machine-learning': Cpu,
  default: Layers,
};

type CatStyle = { gradient: string; ring: string; badge: string };
const categoryStyleMap: Record<string, CatStyle> = {
  'text-writing':    { gradient: 'from-violet-500 to-purple-600',  ring: 'ring-violet-100',  badge: 'bg-violet-50 text-violet-700'   },
  'image-generation':{ gradient: 'from-pink-500 to-rose-500',      ring: 'ring-pink-100',    badge: 'bg-pink-50 text-pink-700'       },
  'code-development':{ gradient: 'from-blue-500 to-indigo-600',    ring: 'ring-blue-100',    badge: 'bg-blue-50 text-blue-700'       },
  'video-audio':     { gradient: 'from-red-500 to-orange-500',     ring: 'ring-red-100',     badge: 'bg-red-50 text-red-700'         },
  'data-analytics':  { gradient: 'from-cyan-500 to-teal-600',      ring: 'ring-cyan-100',    badge: 'bg-cyan-50 text-cyan-700'       },
  productivity:      { gradient: 'from-amber-400 to-orange-500',   ring: 'ring-amber-100',   badge: 'bg-amber-50 text-amber-700'     },
  'customer-support':{ gradient: 'from-emerald-500 to-green-600',  ring: 'ring-emerald-100', badge: 'bg-emerald-50 text-emerald-700' },
  marketing:         { gradient: 'from-fuchsia-500 to-pink-600',   ring: 'ring-fuchsia-100', badge: 'bg-fuchsia-50 text-fuchsia-700' },
  design:            { gradient: 'from-sky-500 to-blue-600',       ring: 'ring-sky-100',     badge: 'bg-sky-50 text-sky-700'         },
  research:          { gradient: 'from-indigo-500 to-blue-700',    ring: 'ring-indigo-100',  badge: 'bg-indigo-50 text-indigo-700'   },
  'ai-agents':       { gradient: 'from-slate-600 to-gray-800',     ring: 'ring-slate-100',   badge: 'bg-slate-50 text-slate-700'     },
  automation:        { gradient: 'from-teal-500 to-cyan-600',      ring: 'ring-teal-100',    badge: 'bg-teal-50 text-teal-700'       },
  cybersecurity:     { gradient: 'from-rose-600 to-red-700',       ring: 'ring-rose-100',    badge: 'bg-rose-50 text-rose-700'       },
  'e-commerce':      { gradient: 'from-green-500 to-emerald-600',  ring: 'ring-green-100',   badge: 'bg-green-50 text-green-700'     },
  '3d-game-dev':     { gradient: 'from-purple-500 to-indigo-600',  ring: 'ring-purple-100',  badge: 'bg-purple-50 text-purple-700'   },
  development:       { gradient: 'from-blue-600 to-indigo-700',    ring: 'ring-blue-100',    badge: 'bg-blue-50 text-blue-700'       },
  education:         { gradient: 'from-orange-500 to-amber-600',   ring: 'ring-orange-100',  badge: 'bg-orange-50 text-orange-700'   },
  finance:           { gradient: 'from-emerald-600 to-teal-700',   ring: 'ring-emerald-100', badge: 'bg-emerald-50 text-emerald-700' },
  healthcare:        { gradient: 'from-rose-500 to-pink-600',      ring: 'ring-rose-100',    badge: 'bg-rose-50 text-rose-700'       },
  default:           { gradient: 'from-gray-500 to-gray-700',      ring: 'ring-gray-100',    badge: 'bg-gray-50 text-gray-700'       },
};

async function fetchCategories() {
  try {
    const res = await getCategories();
    return res.categories;
  } catch {
    return [];
  }
}

function CategoryCard({ cat, style, Icon }: { cat: Category; style: CatStyle; Icon: LucideIcon }) {
  return (
    <Link
      href={`/categories/${cat.slug}`}
      className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      {/* Accent bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${style.gradient}`} />

      <div className="p-5">
        {/* Icon */}
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${style.gradient} flex items-center justify-center mb-4 ring-4 ${style.ring} shadow-sm`}>
          <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
        </div>

        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1">
          {cat.name}
        </h3>
        {cat.description && (
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {cat.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          {cat.tool_count !== undefined ? (
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ring-1 ring-inset ${style.badge}`}>
              {cat.tool_count} tools
            </span>
          ) : <span />}
          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </Link>
  );
}

export default async function CategoriesPage() {
  const categories = await fetchCategories();

  const totalTools = categories.reduce((sum, c) => sum + (c.tool_count ?? 0), 0);

  return (
    <div className="min-h-screen bg-gray-50/60">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-5">
            <Link href="/" className="hover:text-gray-600 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-700 font-medium">Categories</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                Browse by Category
              </h1>
              <p className="text-gray-500 mt-2 text-base">
                Discover AI tools organized by use case and domain.
              </p>
            </div>

            {/* Stats pills */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5">
                <LayoutGrid className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-700">{categories.length}</span>
                <span className="text-sm text-gray-400">categories</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5">
                <Layers className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-700">{totalTools}+</span>
                <span className="text-sm text-gray-400">tools</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {categories.length === 0 ? (
          <div className="text-center py-20">
            <Layers className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No categories available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories
              .sort((a, b) => a.display_order - b.display_order)
              .map((cat) => {
                const Icon = categoryIconMap[cat.slug] || categoryIconMap.default;
                const style = categoryStyleMap[cat.slug] || categoryStyleMap.default;
                return <CategoryCard key={cat.id} cat={cat} style={style} Icon={Icon} />;
              })}
          </div>
        )}
      </div>
    </div>
  );
}
