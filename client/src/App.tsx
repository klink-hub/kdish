import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import AuthPage from "@/pages/AuthPage";
import RecipePage from "@/pages/RecipePage";
import ExpressionsPage from "@/pages/ExpressionsPage";
import TravelPage from "@/pages/TravelPage";
import BoardPage from "@/pages/BoardPage";
import PostDetail from "@/pages/PostDetail";
import { LangChainDemo } from "@/components/LangChainDemo";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/recipes" component={RecipePage} />
      <Route path="/expressions" component={ExpressionsPage} />
      <Route path="/travel" component={TravelPage} />
      <Route path="/langchain" component={LangChainDemo} />
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/boards/:category" component={BoardPage} />
          <Route path="/boards/:category/:postId" component={PostDetail} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
