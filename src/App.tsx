import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PyodideProvider } from './hooks/usePyodide';
import { HomePage } from './pages/HomePage';
import { LessonRouterPage } from './pages/LessonRouterPage';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { QRModal } from './components/QRModal';
import { ShortcutsModal } from './components/ShortcutsModal';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <PyodideProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lesson/:lessonId" element={<LessonRouterPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <GlossaryDrawer />
          <QRModal />
          <ShortcutsModal />
        </PyodideProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
