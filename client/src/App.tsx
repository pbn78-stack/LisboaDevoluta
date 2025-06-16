import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AutoLayout } from "./pages/AutoLayout";
import { ContributeRuinPage } from './pages/ContributeRuinPage';
import { MarkLocationPage } from './pages/MarkLocationPage';
import { PhotoUploadPage } from './pages/PhotoUploadPage';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router>
          <Routes>
            <Route path="/" element={<AutoLayout />} />
            <Route path="/contribute" element={<ContributeRuinPage />} />
            <Route path="/mark-location" element={<MarkLocationPage />} />
            <Route path="/upload-photos" element={<PhotoUploadPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;