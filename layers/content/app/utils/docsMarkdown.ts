import { createMarkdownParser } from '@nuxtjs/mdc/runtime';
import { isContentPathWithin, toDocsRawMarkdownPath } from './contentPaths';

let parseMarkdown: ReturnType<typeof createMarkdownParser> | undefined;

export function normalizeDocsMarkdown(source: string): string {
  return source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

export async function renderDocsMarkdown(raw: string, fallbackTitle: string): Promise<string> {
  const source = normalizeDocsMarkdown(raw);
  // Inferred descriptions flatten the first paragraph, which is already in the source.
  parseMarkdown ??= createMarkdownParser({
    highlight: false,
    toc: false,
    contentHeading: false,
  }).catch((error: unknown) => {
    parseMarkdown = undefined;
    throw error;
  });
  const { data, body } = await (await parseMarkdown)(source);
  const firstElement = body.children.find((node) => node.type === 'element' && node.tag !== 'hr');
  const title =
    typeof data.title === 'string' && data.title
      ? data.title
      : firstElement?.type === 'element' && firstElement.tag === 'h1'
        ? ''
        : fallbackTitle;
  return formatDocsMarkdown(
    source,
    title,
    typeof data.description === 'string' ? data.description : undefined,
  );
}

export function formatDocsMarkdown(raw: string, title: string, description?: string): string {
  const source = normalizeDocsMarkdown(raw);
  let body = source
    .replace(/^---[ \t]*\n(?:[\s\S]*?\n)?---[ \t]*(?:\n|$)/, '')
    .replace(/^(?:[ \t]*\n)+|(?:\n[ \t]*)+$/g, '');
  const heading = title ? `# ${title}` : '';
  if (heading && (body === heading || body.startsWith(`${heading}\n`))) {
    body = body.slice(heading.length).replace(/^(?:[ \t]*\n)+/, '');
  }
  const intro = description?.trim();
  const repeatsIntro = intro && (body === intro || body.startsWith(`${intro}\n\n`));

  return `${[heading, repeatsIntro ? undefined : intro, body].filter(Boolean).join('\n\n')}\n`;
}

export function resolveDocsMarkdownRequestPath(path: string, baseURL: string): string | undefined {
  try {
    const decoded = decodeURI(path);
    const base = decodeURI(baseURL).replace(/^\.(?=\/)|\/+$/g, '');
    return base && decoded.startsWith(`${base}/`) ? decoded.slice(base.length) : decoded;
  } catch {
    return;
  }
}

export function resolveDocsMarkdownPaths<T>(sources: Map<string, T>, prefixes: string[]) {
  const assets = new Map<string, T>();
  const base = [...sources].filter(([path]) => isContentPathWithin(path, '/docs'));
  for (const prefix of prefixes) {
    for (const [path, source] of base) {
      assets.set(`${prefix}${path}.md`, sources.get(`${prefix}${path}`) ?? source);
    }
    for (const [path, source] of sources) {
      if (isContentPathWithin(path, `${prefix}/docs`)) assets.set(`${path}.md`, source);
    }
  }
  return assets;
}

export function resolveRawDocsMarkdownPaths<T>(formatted: Map<string, T>) {
  const raw = new Map<string, T>();
  for (const [path, source] of formatted) {
    const rawPath = toDocsRawMarkdownPath(path.slice(0, -'.md'.length));
    if (formatted.has(rawPath)) {
      throw new Error(`Docs Markdown assets collide at ${rawPath}`);
    }
    raw.set(rawPath, source);
  }
  return raw;
}
