'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, Globe } from 'lucide-react';

type Country = { code: string; name: string; station_count: number };
type Continent = { name: string; station_count: number; countries: Country[] };

/**
 * Expandable continent → country list. The continent data is read on the server
 * and passed in, so this only owns the open/closed UI state.
 */
export default function RadioClient({ initialContinents }: { initialContinents: Continent[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const continents = initialContinents;

  if (continents.length === 0) {
    return (
      <p className="text-gray-500">
        No countries with working stations yet. Run an import from the admin page first.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {continents.map((c) => {
        const isOpen = open === c.name;
        return (
          <div
            key={c.name}
            className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden"
          >
            <button
              onClick={() => setOpen(isOpen ? null : c.name)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 text-left"
            >
              <span className="flex items-center gap-2 font-medium">
                <Globe size={16} className="text-indigo-500" aria-hidden />
                {c.name}
                <span className="text-sm text-gray-400 font-normal">
                  {c.station_count.toLocaleString()} stations
                </span>
              </span>
              {isOpen ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
            </button>
            {isOpen && (
              <ul className="border-t border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800">
                {c.countries.map((co) => (
                  <li key={co.code}>
                    <Link
                      href={`/radio/${co.code.toLowerCase()}`}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-900"
                    >
                      <span>{co.name}</span>
                      <span className="text-sm text-gray-400">
                        {co.station_count.toLocaleString()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
