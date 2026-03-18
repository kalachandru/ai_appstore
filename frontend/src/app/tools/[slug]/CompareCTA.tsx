'use client';

import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import type { Tool } from '@/lib/types';
import ComparePickerModal from '@/components/tools/ComparePickerModal';

export default function CompareCTA({ tool }: { tool: Tool }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="bg-primary-50 rounded-xl border border-primary-100 p-5">
        <div className="flex items-center gap-2 mb-2">
          <Layers className="w-4 h-4 text-primary-700" />
          <span className="font-semibold text-primary-900 text-sm">Compare Tools</span>
        </div>
        <p className="text-xs text-primary-700/80 mb-3">
          See how {tool.name} stacks up against alternatives side by side.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="w-full text-center text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 py-2 rounded-lg transition-colors"
        >
          Compare {tool.name}
        </button>
      </div>

      {showModal && (
        <ComparePickerModal tool={tool} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
