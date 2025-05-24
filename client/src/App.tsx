import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import UserDashboard from "@/pages/user-dashboard";
import StaffDashboard from "@/pages/staff-dashboard";
import AuthDiscord from "@/pages/auth-discord";
import OAuthHelper from "@/pages/oauth-helper";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={AuthDiscord} />
      <Route path="/user" component={UserDashboard} />
      <Route path="/staff" component={StaffDashboard} />
      <Route path="/auth" component={AuthDiscord} />
      <Route path="/oauth-help" component={OAuthHelper} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
