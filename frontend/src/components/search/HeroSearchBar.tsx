'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';

interface Props {
  suggestions?: string[];
}

const DEFAULT_SUGGESTIONS = [
  'Design a mobile app UI',
  'Build a web application',
  'Create marketing content',
  'Analyze customer data',
];

export default function HeroSearchBar({ suggestions }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const pills = suggestions && suggestions.length > 0 ? suggestions.slice(0, 4) : DEFAULT_SUGGESTIONS;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}&tab=workflow`);
  }

  function handlePill(text: string) {
    router.push(`/search?q=${encodeURIComponent(text)}&tab=workflow`);
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center bg-white rounded-2xl shadow-2xl shadow-black/30 overflow-hidden ring-1 ring-white/10">
          <div className="flex items-center pl-5 pr-3 flex-shrink-0">
            <Search className="w-5 h-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to accomplish? e.g. 'Design a mobile app UI'"
            className="flex-1 py-4 pr-3 text-gray-900 placeholder-gray-400 bg-transparent text-base focus:outline-none min-w-0"
          />
          <div className="p-2 flex-shrink-0">
            <button
              type="submit"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap"
            >
              Find Tools
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Try suggestions */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
        <span className="text-sm text-gray-500">Try:</span>
        {pills.map((text) => (
          <button
            key={text}
            onClick={() => handlePill(text)}
            className="text-sm text-gray-300 border border-white/15 hover:border-white/30 hover:text-white bg-white/5 hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
