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

  return (
    <div className="bv-dc-subnav-wrap">
      <Container>
        <nav aria-label="Điều hướng phân hệ Dấu chân Ba Vì" className="bv-dc-subnav">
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
                <span className="bv-dc-subnav-label bv-dc-subnav-label-desktop">{item.label}</span>
                <span className="bv-dc-subnav-label bv-dc-subnav-label-mobile">
                  {item.id === 'passport'
                    ? 'Hộ chiếu'
                    : item.id === 'lucky-tree'
                      ? 'Hái lộc'
                      : item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
