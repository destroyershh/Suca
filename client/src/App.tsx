import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import UserDashboard from "@/pages/user-dashboard";
import StaffDashboard from "@/pages/staff-dashboard";
import DashboardDelCuore from "@/pages/dashboard-del-cuore";
import DashboardCupido from "@/pages/dashboard-cupido";
import RoleAuth from "@/pages/role-auth";
import VerifyDashboard from "@/pages/verify-dashboard";
import ManualAuth from "@/pages/manual-auth";
import OAuthHelper from "@/pages/oauth-helper";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={VerifyDashboard} />
      <Route path="/user-dashboard" component={DashboardDelCuore} />
      <Route path="/staff-dashboard" component={DashboardCupido} />
      <Route path="/dashboard-del-cuore" component={DashboardDelCuore} />
      <Route path="/dashboard-cupido" component={DashboardCupido} />
      <Route path="/verify-dashboard" component={VerifyDashboard} />
      <Route path="/auth" component={VerifyDashboard} />
      <Route path="/manual-auth" component={ManualAuth} />
      <Route path="/role-auth" component={RoleAuth} />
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
