import { HashRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { CookieBanner } from './components/CookieBanner.jsx';
import { GuestLoginGate } from './components/GuestLoginGate.jsx';
import { LegendStickersBackdrop } from './components/CricketStickers.jsx';
import { useGuestSession } from './hooks/useGuestSession.js';
import { HomePage } from './pages/HomePage.jsx';
import { CreateRoomPage } from './pages/CreateRoomPage.jsx';
import { JoinRoomPage } from './pages/JoinRoomPage.jsx';
import { WaitingLobbyPage } from './pages/WaitingLobbyPage.jsx';
import { GameRoomPage } from './pages/GameRoomPage.jsx';
import { MatchResultsPage } from './pages/MatchResultsPage.jsx';
import { RulesPage } from './pages/RulesPage.jsx';
import { SpecialGamesPage } from './pages/SpecialGamesPage.jsx';
import { TeenPattiRoomPage } from './pages/TeenPattiRoomPage.jsx';
import { TeenPattiSoloPage } from './pages/TeenPattiSoloPage.jsx';
import { SoloBattlePage } from './pages/SoloBattlePage.jsx';
import { HigherLowerPage } from './pages/HigherLowerPage.jsx';
import { BlindLineupPage } from './pages/BlindLineupPage.jsx';
import { BlindRankPage } from './pages/BlindRankPage.jsx';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { LeaderboardPage } from './pages/LeaderboardPage.jsx';

export default function App() {
  const { session, ensureSession, clearSession } = useGuestSession();
  const isLoggedIn = Boolean(session?.sessionToken && session?.displayName);

  return (
    <HashRouter>
      <div className="app-shell">
        <LegendStickersBackdrop isLoggedIn={isLoggedIn} />
        <Header session={session} onLogout={clearSession} />
        <main style={{ flex: 1, position: 'relative', zIndex: 2 }}>
          <Routes>
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route
              path="*"
              element={
                !isLoggedIn ? (
                  <GuestLoginGate
                    onLogin={ensureSession}
                    subtitle="Guest login is required to create rooms, join matches, or view the arena. No password or email needed."
                  />
                ) : (
                  <Routes>
                    <Route path="/" element={<HomePage session={session} onSaveName={ensureSession} onLogout={clearSession} />} />
                    <Route path="/create" element={<CreateRoomPage session={session} onSaveName={ensureSession} />} />
                    <Route path="/join" element={<JoinRoomPage session={session} onSaveName={ensureSession} />} />
                    <Route path="/lobby/:roomId" element={<WaitingLobbyPage session={session} />} />
                    <Route path="/game/:roomId" element={<GameRoomPage session={session} />} />
                    <Route path="/results/:roomId" element={<MatchResultsPage session={session} />} />
                    <Route path="/special-games" element={<SpecialGamesPage />} />
                    <Route path="/special/teen-patti" element={<TeenPattiSoloPage session={session} />} />
                    <Route path="/teen-patti/:roomId" element={<TeenPattiRoomPage session={session} />} />
                    <Route path="/special/solo-battle" element={<SoloBattlePage />} />
                    <Route path="/special/higher-lower" element={<HigherLowerPage session={session} />} />
                    <Route path="/special/blind-lineup" element={<BlindLineupPage />} />
                    <Route path="/special/blind-rank" element={<BlindRankPage session={session} />} />
                    <Route path="/blind-rank/:roomId" element={<BlindRankPage session={session} />} />
                  </Routes>
                )
              }
            />
          </Routes>
        </main>
        <Footer />
        <CookieBanner />
      </div>
    </HashRouter>
  );
}
