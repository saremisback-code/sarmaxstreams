import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster as Sonner } from "sonner";
import { PlayerProvider } from "@/context/PlayerContext";
import HomePage from "@/pages/HomePage";
import MusicPage from "@/pages/MusicPage";
import MoviesHomePage from "@/pages/MoviesHomePage";
import WatchPage from "@/pages/WatchPage";
import SearchPage from "@/pages/SearchPage";
import MoviesPage from "@/pages/MoviesPage";
import TVPage from "@/pages/TVPage";
import LegalPage from "@/pages/LegalPage";
import IPTVPage from "@/pages/IPTVPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <PlayerProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/music" element={<MusicPage />} />
              <Route path="/movies" element={<MoviesHomePage />} />
              <Route path="/movies/browse" element={<MoviesPage />} />
              <Route path="/watch/:type/:id" element={<WatchPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/tv" element={<TVPage />} />
              <Route path="/sports" element={<IPTVPage />} />
              <Route path="/terms" element={<LegalPage type="terms" />} />
              <Route path="/privacy" element={<LegalPage type="privacy" />} />
              <Route path="/dmca" element={<LegalPage type="dmca" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PlayerProvider>
        </BrowserRouter>
        <Toaster />
        <Sonner richColors position="top-right" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
