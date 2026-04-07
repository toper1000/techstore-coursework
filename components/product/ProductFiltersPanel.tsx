'use client';

import { useRouter, usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useState, useTransition } from 'react';

type ProductFiltersPanelProps = {
  categories: string[];
  selectedCategory?: string;
  searchQuery?: string;
};

export function ProductFiltersPanel({
  categories,
  selectedCategory,
  searchQuery,
}: ProductFiltersPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [localSearch, setLocalSearch] = useState(searchQuery ?? '');

  function applyFilter(key: string, value: string | undefined) {
    const params = new URLSearchParams();
    if (selectedCategory && key !== 'category') params.set('category', selectedCategory);
    if (localSearch && key !== 'search') params.set('search', localSearch);
    if (value) params.set(key, value);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    applyFilter('search', localSearch || undefined);
  }

  function clearFilters() {
    setLocalSearch('');
    startTransition(() => router.push(pathname));
  }

  const hasActiveFilters = !!selectedCategory || !!searchQuery;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="search"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </form>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Category</h4>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => applyFilter('category', undefined)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !selectedCategory
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
              disabled={isPending}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat}>
              <button
                onClick={() => applyFilter('category', cat)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selectedCategory === cat
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                disabled={isPending}
              >
                {cat}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
