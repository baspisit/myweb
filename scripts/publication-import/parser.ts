import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import type { PublicationInput } from './types';

const LATEX_SPECIAL_MAP: Record<string, string> = {
  '\\&': '&',
  '\\%': '%',
  '\\_': '_',
  '\\$': '$',
  '\\#': '#',
  '\\textendash': '–',
  '\\textemdash': '—',
  '\\alpha': 'α',
  '\\beta': 'β',
  '\\gamma': 'γ',
  '\\delta': 'δ',
  '\\epsilon': 'ε',
  '\\varepsilon': 'ε',
  '\\zeta': 'ζ',
  '\\eta': 'η',
  '\\theta': 'θ',
  '\\iota': 'ι',
  '\\kappa': 'κ',
  '\\lambda': 'λ',
  '\\mu': 'μ',
  '\\nu': 'ν',
  '\\xi': 'ξ',
  '\\pi': 'π',
  '\\rho': 'ρ',
  '\\sigma': 'σ',
  '\\tau': 'τ',
  '\\upsilon': 'υ',
  '\\phi': 'φ',
  '\\varphi': 'φ',
  '\\chi': 'χ',
  '\\psi': 'ψ',
  '\\omega': 'ω',
  '\\Gamma': 'Γ',
  '\\Delta': 'Δ',
  '\\Theta': 'Θ',
  '\\Lambda': 'Λ',
  '\\Xi': 'Ξ',
  '\\Pi': 'Π',
  '\\Sigma': 'Σ',
  '\\Phi': 'Φ',
  '\\Psi': 'Ψ',
  '\\Omega': 'Ω',
  '\\times': '×',
  '\\pm': '±',
  '\\approx': '≈',
  '\\leq': '≤',
  '\\geq': '≥',
  '\\degree': '°',
  '\\ss': 'ß',
  '\\ae': 'æ',
  '\\AE': 'Æ',
  '\\oe': 'œ',
  '\\OE': 'Œ',
  '\\aa': 'å',
  '\\AA': 'Å',
  '\\o': 'ø',
  '\\O': 'Ø',
  '\\l': 'ł',
  '\\L': 'Ł',
};

const COMBINING_ACCENTS: Record<string, string> = {
  "'": '\u0301',
  '`': '\u0300',
  '^': '\u0302',
  '"': '\u0308',
  '~': '\u0303',
  '=': '\u0304',
  '.': '\u0307',
  u: '\u0306',
  v: '\u030c',
  H: '\u030b',
  c: '\u0327',
  k: '\u0328',
  r: '\u030a',
};

export function decodeLatexToUnicode(value: string): string {
  let result = value.trim();

  // Replace accented characters such as {\^\i}, {\'o}, {\"o}, \'{o}, etc.
  result = result.replace(
    /\{\\(['`"^~=.])(?:\s*\{\\?([A-Za-z])\}|\s*\\?([A-Za-z]))\}|\\(['`"^~=.])\{?\\?([A-Za-z])\}?/g,
    (match, acc1, l1a, l1b, acc2, l2) => {
      const accent = acc1 ?? acc2;
      const rawLetter = l1a ?? l1b ?? l2;
      const combining = COMBINING_ACCENTS[accent];
      if (!combining || !rawLetter) return match;
      const base = rawLetter === 'i' ? 'i' : rawLetter === 'j' ? 'j' : rawLetter;
      return `${base}${combining}`.normalize('NFC');
    },
  );

  // Replace letter-command accents like {\c{c}}, {\v{s}}, {\c c}, \v{c}
  result = result.replace(
    /\{\\([uvHckr])(?:\{([A-Za-z])\}|\s+([A-Za-z]))\}|\\([uvHckr])\{([A-Za-z])\}/g,
    (match, acc1, l1a, l1b, acc2, l2) => {
      const accent = acc1 ?? acc2;
      const letter = l1a ?? l1b ?? l2;
      const combining = COMBINING_ACCENTS[accent];
      if (!combining || !letter) return match;
      return `${letter}${combining}`.normalize('NFC');
    },
  );

  // Replace Greek letters, special symbols, and escaped characters
  result = result.replace(
    /\\(?:textendash|textemdash|varepsilon|varphi|epsilon|degree|approx|lambda|gamma|delta|theta|sigma|omega|alpha|kappa|upsilon|Gamma|Delta|Theta|Lambda|Sigma|Omega|times|zeta|iota|beta|eta|rho|tau|phi|psi|chi|geq|leq|mu|nu|xi|pi|Xi|Pi|Phi|Psi|pm|ss|ae|AE|oe|OE|aa|AA|o|O|l|L|[&%_$#])/g,
    (token) => LATEX_SPECIAL_MAP[token] ?? token,
  );

  // Convert LaTeX dashes and strip inline math delimiters / BibTeX case braces
  result = result
    .replace(/---/g, '—')
    .replace(/--/g, '–')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return result;
}

const cleanBibValue = (value: string) => {
  const trimmed = value.trim();
  return ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('"') && trimmed.endsWith('"')))
    ? trimmed.slice(1, -1).trim()
    : trimmed;
};

function splitEntries(source: string): Array<{ type: string; key: string; body: string }> {
  const entries: Array<{ type: string; key: string; body: string }> = [];
  const startPattern = /@(\w+)\s*\{/g;
  let start: RegExpExecArray | null;
  while ((start = startPattern.exec(source))) {
    let depth = 1;
    let quote = false;
    let cursor = startPattern.lastIndex;
    for (; cursor < source.length && depth > 0; cursor += 1) {
      const character = source[cursor];
      if (character === '"' && source[cursor - 1] !== '\\') quote = !quote;
      if (!quote && character === '{') depth += 1;
      if (!quote && character === '}') depth -= 1;
    }
    const entry = source.slice(startPattern.lastIndex, cursor - 1);
    const comma = entry.indexOf(',');
    if (comma >= 0) entries.push({ type: start[1].toLowerCase(), key: entry.slice(0, comma).trim(), body: entry.slice(comma + 1) });
    startPattern.lastIndex = cursor;
  }
  return entries;
}

function parseFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {};
  let cursor = 0;
  while (cursor < body.length) {
    while (cursor < body.length && /[\s,]/.test(body[cursor])) cursor += 1;
    const nameMatch = /^[A-Za-z][\w-]*/.exec(body.slice(cursor));
    if (!nameMatch) break;
    const name = nameMatch[0].toLowerCase();
    cursor += nameMatch[0].length;
    while (/\s/.test(body[cursor] ?? '')) cursor += 1;
    if (body[cursor] !== '=') break;
    cursor += 1;
    while (/\s/.test(body[cursor] ?? '')) cursor += 1;
    const opener = body[cursor];
    if (opener !== '{' && opener !== '"') break;
    const closer = opener === '{' ? '}' : '"';
    const start = cursor;
    let depth = opener === '{' ? 1 : 0;
    cursor += 1;
    while (cursor < body.length) {
      if (opener === '{' && body[cursor] === '{') depth += 1;
      if (body[cursor] === closer && body[cursor - 1] !== '\\') {
        if (opener === '"' || --depth === 0) { cursor += 1; break; }
      }
      cursor += 1;
    }
    fields[name] = cleanBibValue(body.slice(start, cursor));
  }
  return fields;
}

export function parseBibTeX(source: string): PublicationInput[] {
  const entries: PublicationInput[] = [];
  for (const [sourceOrder, entry] of splitEntries(source).entries()) {
    const fields = parseFields(entry.body);
    const rawJournal = fields.journal ?? fields.booktitle;
    entries.push({
      id: entry.key,
      title: decodeLatexToUnicode(fields.title ?? ''),
      authors: fields.author?.split(/\s+and\s+/i).map((author) => decodeLatexToUnicode(author)) ?? [],
      journal: rawJournal ? decodeLatexToUnicode(rawJournal) : undefined,
      year: fields.year ?? '',
      doi: fields.doi?.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, ''),
      abstract: fields.abstract ? decodeLatexToUnicode(fields.abstract) : undefined,
      pdf: fields.pdf ?? fields.url,
      type: entry.type,
      citationCount: fields.citationcount || fields.citations ? Number(fields.citationcount ?? fields.citations) : undefined,
      volume: fields.volume,
      issue: fields.number,
      pages: fields.pages ? decodeLatexToUnicode(fields.pages) : undefined,
      sourceOrder,
    });
  }
  return entries;
}

export async function parsePublicationSource(path: string): Promise<PublicationInput[]> {
  const source = await readFile(path, 'utf8');
  if (extname(path).toLowerCase() === '.bib' || source.trimStart().startsWith('@')) return parseBibTeX(source);
  const value: unknown = JSON.parse(source);
  if (Array.isArray(value)) return value as PublicationInput[];
  if (value && typeof value === 'object' && Array.isArray((value as { publications?: unknown }).publications)) return (value as { publications: PublicationInput[] }).publications;
  throw new Error('JSON source must be an array or an object with a publications array.');
}
