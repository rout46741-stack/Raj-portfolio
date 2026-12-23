import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Admin from "@/pages/admin";
import Projects from "@/pages/projects";
import WebsiteDevelopment from "@/pages/services/website-development";
import UiUxDesign from "@/pages/services/ui-ux-design";
import AppDesign from "@/pages/services/app-design";
import PptExcel from "@/pages/services/ppt-excel";
import ServiceDetail from "@/pages/service-detail";
import ServicesIndex from "@/pages/services-index";
import { useEffect } from "react";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={Admin} />
      <Route path="/projects" component={Projects} />
      <Route path="/services" component={ServicesIndex} />
      <Route path="/services/website-development" component={WebsiteDevelopment} />
      <Route path="/services/ui-ux-design" component={UiUxDesign} />
      <Route path="/services/app-design" component={AppDesign} />
      <Route path="/services/ppt-excel" component={PptExcel} />
      <Route path="/services/:slug" component={ServiceDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
