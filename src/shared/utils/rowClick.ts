export function shouldIgnoreRowClick(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("a, button, input, select, textarea, [data-row-ignore]")) {
    return true;
  }
  return Boolean(window.getSelection()?.toString());
}
