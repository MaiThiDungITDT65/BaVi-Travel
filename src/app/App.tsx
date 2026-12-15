import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { MotionProvider } from '../components/motion';
import {
  ButtonLink,
  Container,
  EmptyState,
  LoadingState,
  PageHero,
  ToastProvider,
} from '../components/ui';
import { Explore } from '../features/explore/Explore';
import { Games } from '../features/games/Games';
import { Home } from '../features/home/Home';
import { Journey } from '../features/journey/Journey';
import { LuckyTree } from '../features/lucky-tree/LuckyTree';
import { News } from '../features/news/News';
import { Passport } from '../features/passport/Passport';
import { Rewards } from '../features/rewards/Rewards';
import { Shop } from '../features/shop/Shop';

const ComponentShowcase = lazy(() =>
  import('../features/dev/ComponentShowcase').then((mod) => ({
    default: mod.ComponentShowcase,
  })),
);

export function App() {
  return (
    <MotionProvider>
      <ToastProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="kham-pha/*" element={<Explore />} />
            <Route path="tin-tuc/*" element={<News />} />
            <Route path="hanh-trinh/*" element={<Journey />} />
            <Route path="dau-chan/tro-choi/*" element={<Games />} />
            <Route path="dau-chan/hai-loc/*" element={<LuckyTree />} />
            <Route path="dau-chan/doi-thuong/*" element={<Rewards />} />
            <Route path="dau-chan/voucher/*" element={<Rewards />} />
            <Route path="dau-chan/*" element={<Passport />} />
            <Route path="tinh-hoa/*" element={<Shop />} />
            {import.meta.env.DEV && (
              <Route
                path="dev/components"
                element={
                  <Suspense
                    fallback={
                      <Container className="section">
                        <LoadingState compact label="Đang tải Component Showcase…" />
                      </Container>
                    }
                  >
                    <ComponentShowcase />
                  </Suspense>
                }
              />
            )}
            <Route
              path="*"
              element={
                <>
                  <PageHero
                    eyebrow="404"
                    title="Chưa tìm thấy lối đi"
                    description="Trang bạn đang tìm kiếm không tồn tại hoặc đường dẫn đã thay đổi."
                  />
                  <Container>
                    <EmptyState title="Quay về hành trình khám phá Ba Vì">
                      Mời bạn trở lại trang chủ để tiếp tục hành trình khám phá thiên nhiên, di sản
                      và sản vật Ba Vì.
                    </EmptyState>
                    <div className="placeholder-actions">
                      <ButtonLink to="/">Trang chủ</ButtonLink>
                    </div>
                  </Container>
                </>
              }
            />
          </Route>
        </Routes>
      </ToastProvider>
    </MotionProvider>
  );
}
