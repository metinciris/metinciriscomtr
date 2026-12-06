import { useEffect, useState } from 'react';

interface LatestBlogPost {
  title: string;
  path: string;
  date: string;
  dateLabel: string;
  opening: string;
}

function parseLatest(value: unknown): LatestBlogPost | null {
  if (!value || typeof value !== 'object') return null;
  const post = value as Partial<LatestBlogPost>;
  return typeof post.title === 'string' && !!post.title.trim() &&
    typeof post.path === 'string' && /^\/blog\/[a-z0-9-]+-\d+\/$/.test(post.path) &&
    typeof post.date === 'string' && Number.isFinite(Date.parse(post.date)) &&
    typeof post.dateLabel === 'string' && !!post.dateLabel.trim() &&
    typeof post.opening === 'string'
    ? post as LatestBlogPost
    : null;
}

function readEmbeddedLatest(): LatestBlogPost | null {
  try {
    const data = document.getElementById('home-latest-blog-data')?.textContent;
    return data ? parseLatest(JSON.parse(data)) : null;
  } catch {
    return null;
  }
}

export function HomeLatestBlog() {
  const [post, setPost] = useState(readEmbeddedLatest);

  useEffect(() => {
    // A direct homepage visit has the data embedded. Internal navigation can
    // start from another page, so fetch only the small headline file then.
    if (post) return;
    const controller = new AbortController();
    fetch('/blog/latest.json', { signal: controller.signal, cache: 'no-cache' })
      .then((response) => response.ok ? response.json() : null)
      .then((data: unknown) => {
        if (!controller.signal.aborted) setPost(parseLatest(data));
      })
      .catch(() => { /* A missing feed must not affect the home page. */ });
    return () => controller.abort();
  }, [post]);

  if (!post) return null;

  return (
    <section className="home-latest-blog" aria-labelledby="home-latest-blog-heading">
      <div>
        <h2 id="home-latest-blog-heading">Blogda Son Yazı</h2>
        <time dateTime={post.date}>{post.dateLabel}</time>
      </div>
      <div className="home-latest-blog-story">
        <a className="home-latest-blog-title" href={post.path}>{post.title}</a>
        {post.opening && <p className="home-latest-blog-opening">{post.opening}</p>}
      </div>
      <a className="home-latest-blog-all" href="/blog/">Tüm yazılar <span aria-hidden="true">→</span></a>
    </section>
  );
}
