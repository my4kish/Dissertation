import { ChartNoAxesColumnIncreasing, ImagePlus, WandSparkles } from 'lucide-react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { RestorationPage } from './pages/RestorationPage';

const sections = [
  { path: '/', label: 'Генерация дефектов', Icon: ImagePlus },
  { path: '/experiments', label: 'Эксперименты', Icon: ChartNoAxesColumnIncreasing },
  { path: '/restoration', label: 'Восстановление', Icon: WandSparkles },
];

export function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">К основному содержанию</a>
      <header className="topbar">
        <div className="shell topbar-inner">
          <div className="brand" translate="no">Фотореставрация</div>
          <nav aria-label="Разделы прототипа" className="navigation">
            {sections.map(({ path, label, Icon }) => (
              <NavLink key={path} to={path} end>
                <Icon aria-hidden="true" size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="shell workspace" id="main-content" tabIndex={-1}>
        <Routes>
          <Route index element={<GeneratorPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/restoration" element={<RestorationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
