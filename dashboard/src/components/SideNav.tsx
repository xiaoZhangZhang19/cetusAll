'use client';

import { useEffect, useState } from 'react';

export interface NavGroup {
  title: string;
  items: { id: string; label: string }[];
}

/** 页内锚点导航：只负责滚动定位，所有模块仍保持挂载 */
export default function SideNav({ groups }: { groups: NavGroup[] }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const ids = groups.flatMap((g) => g.items.map((i) => i.id));
    const onScroll = () => {
      let current = ids[0];
      let nearest = -Infinity;
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 120 && top > nearest) {
          current = id;
          nearest = top;
        }
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [groups]);

  return (
    <nav className="fixed inset-y-0 left-0 z-20 hidden w-56 overflow-y-auto border-r border-slate-700 bg-slate-900/80 px-3 py-4 backdrop-blur lg:block">
      <div className="px-2 pb-2 text-[15px] font-semibold text-slate-100">QA Dashboard</div>
      {groups.map((group) => (
        <div key={group.title}>
          <div className="px-2 pb-1 pt-4 text-[11px] font-semibold text-slate-500">{group.title}</div>
          {group.items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`block rounded-md px-2 py-1.5 text-[13px] transition ${
                active === item.id
                  ? 'bg-blue-950 font-semibold text-blue-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}
