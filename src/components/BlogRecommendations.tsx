import { selectBlogRecommendations } from '../utils/blogRecommendations';

type Candidate = Parameters<typeof selectBlogRecommendations>[0][number];
function excerpt(text: string) {
  const plain = text.replace(/\s+/g, ' ').trim();
  if (plain.length <= 145) return plain;
  const cutoff = plain.lastIndexOf(' ', 145);
  return plain.slice(0, cutoff > 0 ? cutoff : 145) + '…';
}

export function BlogRecommendations({ posts }: { posts: readonly Candidate[] }) {
  const recommended = selectBlogRecommendations(posts);
  if (!recommended.length) return null;
  return (
    <section aria-labelledby="blog-recommendations-title" className="mt-12 border-t border-gray-200 pt-8">
      <h2 id="blog-recommendations-title" className="mb-4 text-2xl font-bold text-gray-900">Önerilen Yazılar</h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {recommended.map(({ number, title, path, excerpt: summary, labels }) => (
          <li key={number} className="min-w-0">
            <a href={path} className="group block h-full rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-green-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
              <span className="mb-2 block text-xs font-semibold text-green-800">{labels.find(label => !['blog', 'önerilen'].includes(label.toLocaleLowerCase('tr-TR'))) ?? 'Blog'}</span>
              <h3 className="font-semibold text-gray-900 group-hover:text-green-800">{title}</h3>
              {summary && <p className="mt-2 text-sm leading-relaxed text-gray-600">{excerpt(summary)}</p>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
