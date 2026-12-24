/** Turns a [data-tabs] block into keyboard-friendly tabs. Without JavaScript every panel simply stays visible. */
export function setupTabs(root: HTMLElement, wanted?: string | null) {
  const list = root.querySelector<HTMLElement>('[role=tablist]');
  if (!list) return;
  const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)!.hidden = !on;
    }
    if (focus) tab.focus();
  };
  list.hidden = false; root.classList.add('ready');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault(); select(tabs[(next + tabs.length) % tabs.length]!, true);
    });
  });
  select(tabs.find((t) => t.id === `tab-${wanted}`) ?? tabs[0]!);
  return (id: string) => { const t = tabs.find((x) => x.id === `tab-${id}`); if (t) select(t); };
}
