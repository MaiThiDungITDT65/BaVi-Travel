import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Compass, Gift, ScrollText, Sparkles } from 'lucide-react';
import { Container } from '../../components/ui';
import { ROUTES } from '../../constants';
import './DauChanSubNav.css';

const DAU_CHAN_LINKS = [
  {
    id: 'passport',
    label: 'Hộ chiếu & Ví Xu',
    to: ROUTES.PASSPORT,
    icon: Compass,
    matches: (pathname: string) =>
      pathname === ROUTES.DAU_CHAN || pathname === ROUTES.PASSPORT,
  },
  {
    id: 'games',
    label: 'Trò chơi',
    to: ROUTES.GAMES,
    icon: Sparkles,
    matches: (pathname: string) => pathname.startsWith(ROUTES.GAMES),
  },
  {
    id: 'lucky-tree',
    label: 'Hái lộc Ba Vì',
    to: ROUTES.LUCKY_TREE,
    icon: Gift,
    matches: (pathname: string) => pathname.startsWith(ROUTES.LUCKY_TREE),
  },
  {
    id: 'rewards',
    label: 'Đổi thưởng',
    to: ROUTES.REWARDS,
    icon: BookOpen,
    matches: (pathname: string) =>
      pathname.startsWith(ROUTES.REWARDS) || pathname.startsWith(ROUTES.VOUCHERS),
  },
  {
    id: 'rules',
    label: 'Thể lệ',
    to: ROUTES.RULES,
    icon: ScrollText,
    matches: (pathname: string) => pathname.startsWith(ROUTES.RULES),
  },
] as const;

export function DauChanSubNav() {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl || navEl.scrollWidth <= navEl.clientWidth) return;
    const activeEl = navEl.querySelector<HTMLElement>('.bv-dc-subnav-link.is-active');
    if (!activeEl) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeEl.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [pathname]);

  return (
    <div className="bv-dc-subnav-wrap">
      <Container>
        <nav ref={navRef} aria-label="Điều hướng phân hệ Dấu chân Ba Vì" className="bv-dc-subnav">
          {DAU_CHAN_LINKS.map((item) => {
            const active = item.matches(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`bv-dc-subnav-link ${active ? 'is-active' : ''}`}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
