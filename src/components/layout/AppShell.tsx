import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useStore } from '../../state/store';
import { totalStars } from '../../state/progress';
import { toBnDigits } from '../../lib/bn';
import Sky, { skyOf } from '../play/Sky';
import { TabIcon, type TabArt } from '../play/art';
import SearchButton from './SearchButton';
import { isCloud } from '../../lib/cloud/client';

const TABS: { to: string; label: string; icon: TabArt; end: boolean }[] = [
  { to: '/', label: 'হোম', icon: 'home', end: true },
  { to: '/tasks', label: 'কাজ', icon: 'tasks', end: false },
  { to: '/revision', label: 'রিভিশন', icon: 'revision', end: false },
  { to: '/progress', label: 'অগ্রগতি', icon: 'progress', end: false },
  { to: '/settings', label: 'সেটিংস', icon: 'settings', end: false },
];

export default function AppShell() {
  const { state } = useStore();
  const { pathname } = useLocation();
  const [, page, subjectId] = pathname.split('/');
  const sky = page === 'subject' || page === 'chapter' ? skyOf(subjectId) : page ? 'day' : 'home';
  const tabs = isCloud() ? TABS : TABS.filter((t) => t.to !== '/tasks');

  return (
    <div className="flex min-h-dvh flex-col">
      <Sky name={sky} />
      <header className="paper strip-top">
        <div className="mx-auto flex h-[var(--topbar-h)] max-w-4xl items-center gap-3 px-4">
          <NavLink to="/" className="flex min-h-12 items-center font-display text-[25px] font-bold">
            পাঠশালা<span className="ml-1.5 text-[var(--red)]">৮</span>
          </NavLink>
          <div className="ml-auto flex items-center gap-1">
            <span className="paper paper-sun px-4 pb-0.5 pt-1 font-display text-[18px] font-bold" title="তারা">
              <span className="text-[var(--red)]">★</span> {toBnDigits(totalStars(state))}
            </span>
            <SearchButton />
          </div>
        </div>
      </header>

      <main data-sky={sky} className="on-sky mx-auto w-full max-w-4xl flex-1 px-4 pb-[calc(var(--tabbar-h)+36px+env(safe-area-inset-bottom))] pt-7">
        <Suspense fallback={<div className="p-8 text-center">লোড হচ্ছে…</div>}>
          <Outlet />
        </Suspense>
      </main>

      <nav className="paper strip-bottom safe-bottom" aria-label="প্রধান মেনু">
        <ul className={`mx-auto grid h-[var(--tabbar-h)] max-w-3xl ${tabs.length === 5 ? 'grid-cols-5' : 'grid-cols-4'}`}>
          {tabs.map((tab) => (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `tab flex h-full min-h-12 flex-col items-center justify-center gap-0.5 text-[13.5px] leading-tight ${isActive ? 'font-semibold text-ink' : 'text-ink-2'}`
                }
              >
                <TabIcon name={tab.icon} />
                {tab.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
