
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AppHome from "./pages/AppHome";
import Consultation from "./pages/Consultation";
import Games from "./pages/Games";
import GameRanking from "./pages/GameRanking";
import GameRules from "./pages/GameRules";
import Report from "./pages/Report";
import NotFound from "./pages/NotFound";

// Loaded on demand: it carries the game's word list.
const WordLadder = lazy(() => import("./pages/WordLadder"));
const ClassLadder = lazy(() => import("./pages/ClassLadder"));
const MeaningMatch = lazy(() => import("./pages/MeaningMatch"));
const WordTrail = lazy(() => import("./pages/WordTrail"));
const MissingWord = lazy(() => import("./pages/MissingWord"));
const BasinBlocks = lazy(() => import("./pages/BasinBlocks"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/app" element={<AppHome />} />
          <Route path="/consultation" element={<Consultation />} />
          <Route path="/games" element={<Games />} />
          <Route path="/games/ranking" element={<GameRanking />} />
          <Route path="/games/rules" element={<GameRules />} />
          <Route path="/report" element={<Report />} />
          <Route
            path="/games/word-ladder"
            element={
              <Suspense fallback={null}>
                <WordLadder />
              </Suspense>
            }
          />
          <Route
            path="/games/class-ladder"
            element={
              <Suspense fallback={null}>
                <ClassLadder />
              </Suspense>
            }
          />
          <Route
            path="/games/basin-blocks"
            element={
              <Suspense fallback={null}>
                <BasinBlocks />
              </Suspense>
            }
          />
          <Route
            path="/games/meaning-match"
            element={
              <Suspense fallback={null}>
                <MeaningMatch />
              </Suspense>
            }
          />
          <Route
            path="/games/word-trail"
            element={
              <Suspense fallback={null}>
                <WordTrail />
              </Suspense>
            }
          />
          <Route
            path="/games/missing-word"
            element={
              <Suspense fallback={null}>
                <MissingWord />
              </Suspense>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
