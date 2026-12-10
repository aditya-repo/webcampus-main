export function findNavItem<T extends { id: string; children: T[] }>(
  items: T[],
  id: string,
): T | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    const found = findNavItem(item.children, id);
    if (found) return found;
  }
  return undefined;
}

export function mergeNavTreeContent<T extends { id: string; content: string | null; children: T[] }>(
  next: T[],
  prev: T[],
): T[] {
  const contentById = new Map<string, string | null>();
  function collect(list: T[]) {
    for (const item of list) {
      contentById.set(item.id, item.content);
      if (item.children.length > 0) collect(item.children);
    }
  }
  collect(prev);

  function apply(list: T[]): T[] {
    return list.map((item) => ({
      ...item,
      content: item.content !== null ? item.content : (contentById.get(item.id) ?? null),
      children: apply(item.children),
    }));
  }
  return apply(next);
}

export function patchNavItemContent<T extends { id: string; content: string | null; children: T[] }>(
  items: T[],
  itemId: string,
  content: string | null,
): T[] {
  return items.map((item) => {
    if (item.id === itemId) return { ...item, content };
    if (item.children.length === 0) return item;
    return { ...item, children: patchNavItemContent(item.children, itemId, content) };
  });
}
