// Build-time citation registry. Numbers are assigned by first appearance in
// render order. index.astro calls reset() at the top; <Cite> calls cite();
// <ReferenceList> reads ordered() and backlinks().
import { references, type Reference } from './data';

interface Entry { ref: string; n: number; known: Reference | null; backlinks: string[]; aliasesUsed: Set<string> }

const byRef = new Map<string, Entry>();
let order: Entry[] = [];
let todoCount = 0;
const todos: { hint: string; id: string }[] = [];

const refIndex = new Map<string, Reference>((references ?? []).map((r) => [r.ref, r]));

/**
 * references.json marks duplicate sources with alias_of: "<canonical ID>". Citations of an
 * alias resolve to the canonical ID so one source gets one number and one list entry.
 * Follows chains defensively and stops on cycles.
 */
export function canonical(ref: string): string {
  let cur = ref;
  for (let i = 0; i < 5; i++) {
    const next = (refIndex.get(cur) as (Reference & { alias_of?: string }) | undefined)?.alias_of;
    if (!next || next === cur || !refIndex.has(next)) return cur;
    cur = next;
  }
  return cur;
}
/** All alias IDs declared for a canonical ref (from the data, whether or not they were cited). */
export function aliasesOf(canonicalRef: string): string[] {
  return (references ?? []).filter((r) => (r as Reference & { alias_of?: string }).alias_of === canonicalRef).map((r) => r.ref).sort();
}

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
    const canon = canonical(ref);
    let e = byRef.get(canon);
    if (!e) {
      e = { ref: canon, n: order.length + 1, known: refIndex.get(canon) ?? null, backlinks: [], aliasesUsed: new Set() };
      byRef.set(canon, e); order.push(e);
    }
    if (canon !== ref) e.aliasesUsed.add(ref);
    const id = `cite-${canon}-${e.backlinks.length + 1}`;
    e.backlinks.push(id);
    out.push({ ref: canon, n: e.n, href: `#ref-${canon}`, id, known: !!e.known, todo: false, hint: '' });
  }
  return out;
}

export const ordered = () => order;
export const todoList = () => todos;
export const hasReferencesFile = () => references !== null;
export const unknownRefs = () => order.filter((e) => !e.known).map((e) => e.ref);
