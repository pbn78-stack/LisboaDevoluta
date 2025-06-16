import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "./contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import { AutoLayout } from "./pages/AutoLayout";
import { MarkLocationPage } from "./pages/MarkLocationPage";
import { PhotoUploadPage } from "./pages/PhotoUploadPage";
import { SubmitBuildingPage } from "./pages/SubmitBuildingPage";
import { AdminPage } from "./pages/AdminPage";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Router>
            <Routes>
              <Route path="/" element={<AutoLayout />} />
              <Route path="/contribute" element={<SubmitBuildingPage />} />
              <Route path="/mark-location" element={<MarkLocationPage />} />
              <Route path="/upload-photos" element={<PhotoUploadPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Toaster />
          </Router>
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;