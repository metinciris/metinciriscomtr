interface Hit {
  data: () => Promise<{ url: string; meta?: { source_text?: string } }>;
}

interface SearchEngine {
  search: (query: string, options?: { filters: { tag: string } }) => Promise<{ results: Hit[] }>;
}

let engine: Promise<SearchEngine> | undefined;
const entry = '/blog-search/pagefind.js';

export function searchBlogIndex(query: string, tag: string | null): Promise<{ results: Hit[] }> {
  engine ??= import(/* @vite-ignore */ entry).catch((error: unknown) => {
    engine = undefined;
    throw error;
  });
  return engine.then(api => api.search(query, tag ? { filters: { tag } } : undefined));
}

export function blogHitSourceText(value: string | undefined): string {
  if (!value) return '';
  try {
    const parsed: unknown = JSON.parse(value);
    return typeof parsed === 'string' ? parsed : '';
  } catch {
    return '';
  }
}
