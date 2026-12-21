import type { LessonBlock, LessonDiagramTone } from '@/lib/course-kit/blocks/block.types';
import { recordOrNull, stringOrNull } from '@/lib/parse/unknown';

/** A whole number, zero or more; null for anything else. */
export const countOf = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;

const EMPTY_BLOCK: LessonBlock = {
  type: 'TEXT',
  text: null,
  nodes: null,
  edges: null,
  caption: null,
  layout: null,
  file: null,
  lines: null,
  mark: null,
  repo: null,
  commit: null,
  path: null,
  fromLine: null,
  toLine: null,
  excerpt: null,
  compareOf: null,
  before: null,
  after: null,
  columns: null,
  rows: null,
  ring: null,
};

const TONES = new Set<string>(['PLAIN', 'ACCENT', 'WARN']);
const toneOf = (value: unknown): LessonDiagramTone => {
  const tone = typeof value === 'string' ? value.toUpperCase() : '';
  return (TONES.has(tone) ? tone : 'PLAIN') as LessonDiagramTone;
};

function nodesOf(value: unknown): LessonBlock['nodes'] {
  if (!Array.isArray(value) || !value.length) return null;
  const nodes: NonNullable<LessonBlock['nodes']> = [];
  for (const raw of value) {
    const node = recordOrNull(raw);
    const id = stringOrNull(node?.id);
    const label = stringOrNull(node?.label);
    if (!node || !id || label === null) return null;
    nodes.push({ id, label, sub: stringOrNull(node.sub), tone: toneOf(node.tone), mono: node.mono === true });
  }
  return nodes;
}

function edgesOf(value: unknown): LessonBlock['edges'] {
  if (!Array.isArray(value)) return null;
  const edges: NonNullable<LessonBlock['edges']> = [];
  for (const raw of value) {
    const edge = recordOrNull(raw);
    const from = stringOrNull(edge?.from);
    const to = stringOrNull(edge?.to);
    if (!edge || !from || !to) return null;
    edges.push({ from, to, label: stringOrNull(edge.label), reply: edge.reply === true, tone: toneOf(edge.tone) });
  }
  return edges;
}

/** A side of a before-and-after: a small diagram, or a code excerpt (`lines` as [first, last], or the flat fields). */
function sideOf(value: unknown): NonNullable<LessonBlock['before']> | null {
  const side = recordOrNull(value);
  if (!side) return null;
  if (side.nodes != null) {
    const nodes = nodesOf(side.nodes);
    const edges = edgesOf(side.edges ?? []);
    return nodes && edges ? { nodes, edges, path: null, fromLine: null, toLine: null, excerpt: null } : null;
  }
  const lines = Array.isArray(side.lines) ? side.lines : [side.fromLine, side.toLine];
  const [fromLine, toLine] = lines.map(countOf);
  const path = stringOrNull(side.path);
  const excerpt = stringOrNull(side.excerpt);
  if (!path || excerpt === null || fromLine == null || toLine == null) return null;
  return { nodes: null, edges: null, path, fromLine, toLine, excerpt };
}

const DIFF_KINDS: Record<string, 'HUNK' | 'CTX' | 'ADD' | 'DEL'> = {
  hunk: 'HUNK',
  ctx: 'CTX',
  add: 'ADD',
  del: 'DEL',
};

/** A diff's lines: the flat shape's `{ kind, text }`, or the stored shape's header and lines marked ` `, `+`, `-`. */
function diffLinesOf(block: Record<string, unknown>): NonNullable<LessonBlock['lines']> | null {
  if (!Array.isArray(block.lines)) return null;
  const header = stringOrNull(block.header);
  const lines: NonNullable<LessonBlock['lines']> = header === null ? [] : [{ kind: 'HUNK', text: header }];
  for (const raw of block.lines) {
    if (typeof raw === 'string') {
      lines.push({ kind: raw.startsWith('+') ? 'ADD' : raw.startsWith('-') ? 'DEL' : 'CTX', text: raw });
      continue;
    }
    const line = recordOrNull(raw);
    const kind = DIFF_KINDS[String(line?.kind).toLowerCase()];
    const text = stringOrNull(line?.text);
    if (!kind || text === null) return null;
    lines.push({ kind, text });
  }
  return lines;
}

/**
 * One block of a part as the shared block renderer draws it. The API sends a part's blocks as data: in the shape a
 * lesson's step is stored in (`type: 'diff'`, `lines` as `[first, last]`), or already in the flat shape lessons are
 * read in (`type: 'DIFF'`). Both are read; anything else is null, so a block of a kind this page does not know is
 * skipped.
 */
export function walkthroughBlockOf(value: unknown): LessonBlock | null {
  const block = recordOrNull(value);
  const type = typeof block?.type === 'string' ? block.type.toUpperCase() : '';
  if (!block) return null;
  const caption = stringOrNull(block.caption);
  switch (type) {
    case 'TEXT': {
      const text = stringOrNull(block.text);
      return text ? { ...EMPTY_BLOCK, type: 'TEXT', text } : null;
    }
    case 'DIAGRAM': {
      const nodes = nodesOf(block.nodes);
      const edges = edgesOf(block.edges ?? []);
      if (!nodes || !edges) return null;
      const layout = String(block.layout).toUpperCase() === 'SEQUENCE' ? 'SEQUENCE' : 'FLOW';
      return { ...EMPTY_BLOCK, type: 'DIAGRAM', nodes, edges, caption, layout };
    }
    case 'DIFF': {
      const lines = diffLinesOf(block);
      const file = stringOrNull(block.file);
      if (!lines || !file) return null;
      // The stored shape counts its marks from the hunk's first line; the header drawn first moves them by one.
      const shift = stringOrNull(block.header) === null ? 0 : 1;
      const mark = Array.isArray(block.mark)
        ? block.mark.filter((index): index is number => Number.isInteger(index)).map((index) => index + shift)
        : null;
      return { ...EMPTY_BLOCK, type: 'DIFF', file, lines, mark };
    }
    case 'CODE': {
      const range = Array.isArray(block.lines) ? block.lines : [block.fromLine, block.toLine];
      const [fromLine, toLine] = range.map(countOf);
      const path = stringOrNull(block.path);
      const excerpt = stringOrNull(block.excerpt);
      if (!path || excerpt === null || fromLine == null || toLine == null) return null;
      return {
        ...EMPTY_BLOCK,
        type: 'CODE',
        repo: stringOrNull(block.repo),
        commit: stringOrNull(block.commit),
        path,
        fromLine,
        toLine,
        excerpt,
      };
    }
    case 'COMPARE': {
      const of = String(block.of ?? block.compareOf).toUpperCase();
      if (of !== 'DIAGRAM' && of !== 'CODE') return null;
      const before = sideOf(block.before);
      const after = sideOf(block.after);
      if (!before || !after) return null;
      return {
        ...EMPTY_BLOCK,
        type: 'COMPARE',
        compareOf: of,
        repo: stringOrNull(block.repo),
        commit: stringOrNull(block.commit),
        before,
        after,
        caption,
      };
    }
    case 'TABLE': {
      const { columns, rows } = block;
      if (!Array.isArray(columns) || !columns.length || !columns.every((cell) => typeof cell === 'string')) return null;
      if (!Array.isArray(rows) || !rows.every((row) => Array.isArray(row) && row.every((c) => typeof c === 'string'))) {
        return null;
      }
      const ring = countOf(block.ring);
      return {
        ...EMPTY_BLOCK,
        type: 'TABLE',
        columns: columns as string[],
        rows: rows as string[][],
        ring: ring !== null && ring < rows.length ? ring : null,
        caption,
      };
    }
    default:
      return null;
  }
}

/** A part's blocks, those of a kind this page does not know left out. */
export const walkthroughBlocksOf = (value: unknown): LessonBlock[] =>
  Array.isArray(value) ? value.map(walkthroughBlockOf).filter((block): block is LessonBlock => block !== null) : [];
