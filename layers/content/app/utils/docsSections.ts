import type { MarkdownRoot, MinimarkElement, MinimarkNode } from '@nuxt/content';

export function groupDocsSections(body: MarkdownRoot): MarkdownRoot {
  if (body.type !== 'minimark' || !Array.isArray(body.value)) return body;

  const value: MinimarkNode[] = [];
  const parents: { depth: number; section: MinimarkElement }[] = [];

  // Only inspect siblings at the document root. A heading inside a demo stays part of that demo.
  for (const node of body.value) {
    if (typeof node !== 'string' && /^h[1-6]$/.test(node[0])) {
      const depth = Number(node[0].slice(1));
      while ((parents.at(-1)?.depth ?? 0) >= depth) parents.pop();

      if (depth > 1) {
        const headingId = typeof node[1].id === 'string' ? node[1].id : undefined;
        const section: MinimarkElement = [
          'docs-section',
          { depth, headingId },
          ['template', { '#heading': '' }, node],
        ];
        (parents.at(-1)?.section ?? value).push(section);
        parents.push({ depth, section });
        continue;
      }
    }

    (parents.at(-1)?.section ?? value).push(node);
  }

  return { ...body, value };
}
