import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { MainLayout } from "@/components/layout";
import { Home } from "@/pages/home";
import { Category } from "@/pages/category";
import { Search } from "@/pages/search";
import { Sources } from "@/pages/sources";
import { Changes } from "@/pages/changes";
import { Installed } from "@/pages/installed";
import { AdminLogin } from "@/pages/admin-login";
import { AdminDashboard } from "@/pages/admin-dashboard";
import { AdminAppForm } from "@/pages/admin-app-form";
import { AdminCategoryForm } from "@/pages/admin-category-form";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRouter() {
  return (
    <Switch>
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/apps/new" component={AdminAppForm} />
      <Route path="/admin/apps/:id/edit" component={AdminAppForm} />
      <Route path="/admin/categories/new" component={AdminCategoryForm} />

      <Route path="/search">
        <MainLayout title="Search">
          <Search />
        </MainLayout>
      </Route>
      <Route path="/sources">
        <MainLayout title="Sources">
          <Sources />
        </MainLayout>
      </Route>
      <Route path="/changes">
        <MainLayout title="Changes">
          <Changes />
        </MainLayout>
      </Route>
      <Route path="/popular">
        <MainLayout title="Installed">
          <Installed />
        </MainLayout>
      </Route>
      <Route path="/category/:id">
        {(params) => (
          <MainLayout title="Category">
            <Category id={params.id} />
          </MainLayout>
        )}
      </Route>
      <Route path="/">
        <MainLayout title="Home">
          <Home />
        </MainLayout>
      </Route>

      <Route>
        <MainLayout title="Not Found">
          <NotFound />
        </MainLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster theme="light" position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
