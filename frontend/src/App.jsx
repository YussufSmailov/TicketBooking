import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import RequireAuth from "./components/RequireAuth";
import RequireAdmin from "./components/RequireAdmin";
import HomePage from "./pages/HomePage";
import CinemaListPage from "./pages/CinemaListPage";
import ConcertListPage from "./pages/ConcertListPage";
import SportListPage from "./pages/SportListPage";
import MoviePage from "./pages/MoviePage";
import SessionPage from "./pages/SessionPage";
import ConcertPage from "./pages/ConcertPage";
import MatchPage from "./pages/MatchPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import SearchPage from "./pages/SearchPage";
import AccountPage from "./pages/AccountPage";
import FavouritesPage from "./pages/FavouritesPage";
import HistoryPage from "./pages/HistoryPage";
import AchievementsPage from "./pages/AchievementsPage";
import NotFoundPage from "./pages/NotFoundPage";
import Demo3DPage from "./pages/Demo3DPage";
import AdminPage from "./admin/AdminPage";
import { t } from "./i18n";

function categoryFromPath(path) {
  if (path.startsWith("/cinema") || path.startsWith("/movies") || path.startsWith("/sessions")) {
    return "cinema";
  }
  if (path.startsWith("/concerts")) {
    return "concert";
  }
  if (path.startsWith("/sport") || path.startsWith("/matches")) {
    return "sport";
  }
  return "home";
}

function App() {
  const location = useLocation();

  return (
    <div className="app" data-category={categoryFromPath(location.pathname)}>
      <a className="skip-link" href="#main-content">{t("Skip to content")}</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cinema" element={<CinemaListPage />} />
          <Route path="/concerts" element={<ConcertListPage />} />
          <Route path="/sport" element={<SportListPage />} />
          <Route path="/movies/:id" element={<MoviePage />} />
          <Route path="/sessions/:id" element={<SessionPage />} />
          <Route path="/concerts/:id" element={<ConcertPage />} />
          <Route path="/matches/:id" element={<MatchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify" element={<VerifyEmailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="/favourites" element={<RequireAuth><FavouritesPage /></RequireAuth>} />
          <Route path="/history" element={<RequireAuth><HistoryPage /></RequireAuth>} />
          <Route path="/achievements" element={<RequireAuth><AchievementsPage /></RequireAuth>} />
          <Route path="/demo-3d" element={<Demo3DPage />} />
          <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
