import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DynamicThemeProvider } from "@/contexts/DynamicThemeProvider";
import { PresentationWizardProvider } from "@/contexts/PresentationWizardContext";
import { AuthModalProvider } from "@/contexts/AuthModalContext";
import AuthModal from "@/components/auth/AuthModal";
import ProtectedRoute from "@/components/ProtectedRoute";
import QuotaProtectedRoute from "@/components/QuotaProtectedRoute";
import PageLoader from "@/components/ui/PageLoader";

// Eagerly load the landing page for fast initial load
import Index from "./pages/Index";

// Lazy load all other pages for code splitting
const Generator = lazy(() => import("./pages/Generator"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminSetup = lazy(() => import("./pages/AdminSetup"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Create = lazy(() => import("./pages/Create"));
const Outline = lazy(() => import("./pages/Outline"));
const Templates = lazy(() => import("./pages/Templates"));
const Editor = lazy(() => import("./pages/Editor"));
const Generating = lazy(() => import("./pages/Generating"));
const Settings = lazy(() => import("./pages/Settings"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const Robots = lazy(() => import("./pages/Robots"));
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
  <AuthProvider>
      <ThemeProvider>
        <DynamicThemeProvider>
          <AuthModalProvider>
            <PresentationWizardProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <AuthModal />
            <BrowserRouter>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route
                    path="/generator"
                    element={
                      <ProtectedRoute>
                        <QuotaProtectedRoute>
                          <Generator />
                        </QuotaProtectedRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <Admin />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-setup"
                    element={
                      <ProtectedRoute>
                        <AdminSetup />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/create"
                    element={
                      <ProtectedRoute>
                        <QuotaProtectedRoute>
                          <Create />
                        </QuotaProtectedRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/outline"
                    element={
                      <ProtectedRoute>
                        <QuotaProtectedRoute>
                          <Outline />
                        </QuotaProtectedRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/templates"
                    element={
                      <ProtectedRoute>
                        <QuotaProtectedRoute>
                          <Templates />
                        </QuotaProtectedRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/generating"
                    element={
                      <ProtectedRoute>
                        <QuotaProtectedRoute>
                          <Generating />
                        </QuotaProtectedRoute>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/editor"
                    element={
                      <ProtectedRoute>
                        <Editor />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:slug" element={<BlogPost />} />
                  <Route path="/sitemap.xml" element={<Sitemap />} />
                  <Route path="/robots.txt" element={<Robots />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </TooltipProvider>
            </PresentationWizardProvider>
          </AuthModalProvider>
        </DynamicThemeProvider>
      </ThemeProvider>
    </AuthProvider>
</QueryClientProvider>
);

export default App;
