'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronRight, Globe } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchBox from '@/components/StationCard';

type Country = { code: string; name: string; station_count: number };
type Continent = { name: string; station_count: number; countries: Country[] };

export default function RadioIndexPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['radio-index'],
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=countries');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const [open, setOpen] = useState<string | null>(null);
  const continents: Continent[] = data?.continents || [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Radio' }]} />
      <h1 className="text-2xl font-bold">Radio by country</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Pick a continent, then a country. Counts show working stations.
      </p>

      <SearchBox />

      {isLoading && <p className="text-gray-500">Loading…</p>}
      {error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load the country list. Please try again.
        </p>
      )}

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
                {isOpen ? (
                  <ChevronDown size={18} aria-hidden />
                ) : (
                  <ChevronRight size={18} aria-hidden />
                )}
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

      {!isLoading && continents.length === 0 && (
        <p className="text-gray-500">
          No countries with working stations yet. Run an import from the admin page first.
        </p>
      )}
    </div>
  );
}
