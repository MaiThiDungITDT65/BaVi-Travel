import { Route, Routes } from 'react-router-dom';
import { ArticleDetailPage } from './ArticleDetailPage';
import { NewsPage } from './NewsPage';
import './News.css';

export function News() {
  return (
    <Routes>
      <Route index element={<NewsPage />} />
      <Route path=":slugOrId" element={<ArticleDetailPage />} />
    </Routes>
  );
}
