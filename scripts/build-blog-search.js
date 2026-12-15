import { createIndex } from 'pagefind';
import { foldBlogSearch, blogTitleAliases } from '../src/utils/blogSearchTerms.js';

const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

export async function buildBlogSearch(posts, outputPath, getTags) {
  if (!posts.length) return;
  const { index, errors: createErrors } = await createIndex({ writePlayground: false });
  if (!index || createErrors?.length) throw new Error('Blog arama dizini başlatılamadı: ' + createErrors?.join(', '));
  try {
    for (const post of posts) {
      const title = escape(post.title);
      const tags = getTags(post).map(tag => '<i data-pagefind-filter="tag">' + escape(tag) + '</i>').join('');
      const html = '<html lang="tr"><head><title>' + title + '</title></head><body><main data-pagefind-body>' +
        '<meta data-pagefind-meta="title[content]" content="' + title + '">' +
        // Preserve original punctuation and Turkish characters for the result preview.
        '<meta data-pagefind-meta="source_text[content]" content="' + escape(JSON.stringify(post.bodyText)) + '">' +
        '<div data-pagefind-weight="8">' + escape(foldBlogSearch(post.title) + ' ' + blogTitleAliases(post.title)) + '</div>' +
        '<p>' + escape(foldBlogSearch(post.bodyText + ' ' + post.labels.join(' '))) + '</p>' +
        '<div data-pagefind-ignore="index">' + tags + '</div></main></body></html>';
      const { errors } = await index.addHTMLFile({ url: post.path, content: html });
      if (errors.length) throw new Error('Blog arama dizini: ' + post.path + ': ' + errors.join(', '));
    }
    const { errors } = await index.writeFiles({ outputPath });
    if (errors?.length) throw new Error(errors.join(', '));
  } finally {
    await index.deleteIndex();
  }
}
