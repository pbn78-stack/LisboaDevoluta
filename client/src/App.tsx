import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AutoLayout } from "./pages/AutoLayout";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AutoLayout />} />
      </Routes>
    </Router>
  );
}

export default App;