// Minimal Markdown for CMS page fields (Sveltia `markdown` widget limited to bold/italic/link).
// Supports **bold**, *italic* / _italic_, [links](url), backslash escapes and line breaks;
// everything else is output as escaped text. No dependency needed for this subset.

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/|#|\.{0,2}\/)/i;

/** Renders one paragraph of inline Markdown to HTML. Single line breaks become `<br>`. */
export function inlineMd(src: string): string {
  const escaped: string[] = [];
  let html = escapeHtml(src.replace(/\r\n?/g, '\n').trim())
    // Backslash escapes (\* \_ \[ ...): keep the character literal.
    .replace(/\\([\\`*_{}[\]()#+\-.!|~])/g, (_, c: string) => `\u0000${escaped.push(c) - 1}\u0000`)
    // Hard/soft line break, with optional Markdown hard-break markers (`\` or two spaces).
    .replace(/(?:\\| {2,})?\n/g, '<br>');

  html = html
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, url: string) =>
      SAFE_URL.test(url) ? `<a href="${url}">${text}</a>` : text)
    .replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_, a?: string, b?: string) => `<strong>${a ?? b}</strong>`)
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/(^|[^\p{L}\p{N}])_(.+?)_(?![\p{L}\p{N}])/gu, '$1<em>$2</em>');

  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => escaped[Number(i)]);
}

/** Renders Markdown with blank-line-separated paragraphs to a series of `<p>` elements. */
export function blockMd(src: string): string {
  return src
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${inlineMd(p)}</p>`)
    .join('\n');
}
