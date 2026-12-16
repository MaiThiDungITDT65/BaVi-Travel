import { Route, Routes } from 'react-router-dom';
import { DestinationDetailPage } from './DestinationDetailPage';
import { ExplorePage } from './ExplorePage';
import './Explore.css';

export function Explore() {
  return (
    <Routes>
      <Route index element={<ExplorePage />} />
      <Route path=":slugOrId" element={<DestinationDetailPage />} />
    </Routes>
  );
}
