import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { useTheme } from "./hooks/useTheme";
import { Header } from "./components/Header";
import { HomePage } from "./pages/Homepage";
import { NoteDetailPage } from "./pages/NoteDetailPage";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header theme={theme} onToggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={<HomePage theme={theme} />} />
          <Route path="/notes" element={<HomePage theme={theme} />} />
          <Route path="/notes/*" element={<NoteDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer className="app-footer">Made by Abhi @2027</footer>
      </div>
    </BrowserRouter>
  );
}
