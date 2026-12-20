// Build-time citation registry. Numbers are assigned by first appearance in
// render order. index.astro calls reset() at the top; <Cite> calls cite();
// <ReferenceList> reads ordered() and backlinks().
import { references, type Reference } from './data';

interface Entry { ref: string; n: number; known: Reference | null; backlinks: string[] }

const byRef = new Map<string, Entry>();
let order: Entry[] = [];
let todoCount = 0;
const todos: { hint: string; id: string }[] = [];

const refIndex = new Map<string, Reference>((references ?? []).map((r) => [r.ref, r]));

export function reset() { byRef.clear(); order = []; todoCount = 0; todos.length = 0; }

export interface CiteOut { ref: string; n: number | null; href: string; id: string; known: boolean; todo: boolean; hint: string }

/** Register refs and return render info for each. */
export function cite(refs: string[]): CiteOut[] {
  const out: CiteOut[] = [];
  for (const raw of refs) {
    const ref = raw.trim();
    if (!ref) continue;
    if (ref.startsWith('TODO-REF')) {
      todoCount += 1;
      const id = `todo-${todoCount}`;
      const hint = ref.includes(':') ? ref.slice(ref.indexOf(':') + 1) : '';
      todos.push({ hint, id });
      out.push({ ref, n: null, href: '#references-todo', id, known: false, todo: true, hint });
      continue;
    }
    let e = byRef.get(ref);
    if (!e) {
      e = { ref, n: order.length + 1, known: refIndex.get(ref) ?? null, backlinks: [] };
      byRef.set(ref, e); order.push(e);
    }
    const id = `cite-${ref}-${e.backlinks.length + 1}`;
    e.backlinks.push(id);
    out.push({ ref, n: e.n, href: `#ref-${ref}`, id, known: !!e.known, todo: false, hint: '' });
  }
  return out;
}

export const ordered = () => order;
export const todoList = () => todos;
export const hasReferencesFile = () => references !== null;
export const unknownRefs = () => order.filter((e) => !e.known).map((e) => e.ref);
