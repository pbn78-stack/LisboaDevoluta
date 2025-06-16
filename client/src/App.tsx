import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AutoLayout } from "./pages/AutoLayout";
import { ContributeRuinPage } from "./pages/ContributeRuinPage";
import { MarkLocationPage } from "./pages/MarkLocationPage";
import { PhotoUploadPage } from "./pages/PhotoUploadPage";
import { SubmitBuildingPage } from "./pages/SubmitBuildingPage";
import { AdminPage } from "./pages/AdminPage";
import NotFound from "./pages/not-found";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/" component={AutoLayout} />
        <Route path="/contribute-ruin" component={ContributeRuinPage} />
        <Route path="/mark-location" component={MarkLocationPage} />
        <Route path="/upload-photos" component={PhotoUploadPage} />
        <Route path="/submit-building" component={SubmitBuildingPage} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;