import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DataProvider } from "@/context/DataContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BusSchedules from "./pages/BusSchedules";
import PassengerAnalytics from "./pages/PassengerAnalytics";
import LiveTracking from "./pages/LiveTracking";
import Breakdowns from "./pages/Breakdowns";
import TNBusNetwork from "./pages/TNBusNetwork";
import EVHub from "./pages/EVHub";
import CityComparison from "./pages/CityComparison";
import Feedback from "./pages/Feedback";
import Predictions from "./pages/Predictions";
import Environment from "./pages/Environment";
import RAnalytics from "./pages/RAnalytics";
import AutoAnalytics from "./pages/AutoAnalytics";
import AirlineAnalytics from "./pages/AirlineAnalytics";
import Booking from "./pages/Booking";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-12 w-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground font-heading">Loading...</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <DataProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/schedules" element={<ProtectedRoute><BusSchedules /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><PassengerAnalytics /></ProtectedRoute>} />
              <Route path="/auto-analytics" element={<ProtectedRoute><AutoAnalytics /></ProtectedRoute>} />
              <Route path="/airline-analytics" element={<ProtectedRoute><AirlineAnalytics /></ProtectedRoute>} />
              <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
              <Route path="/r-analytics" element={<ProtectedRoute><RAnalytics /></ProtectedRoute>} />
              <Route path="/tracking" element={<ProtectedRoute><LiveTracking /></ProtectedRoute>} />
              <Route path="/breakdowns" element={<ProtectedRoute><Breakdowns /></ProtectedRoute>} />
              <Route path="/tn-bus-network" element={<ProtectedRoute><TNBusNetwork /></ProtectedRoute>} />
              <Route path="/ev-hub" element={<ProtectedRoute><EVHub /></ProtectedRoute>} />
              <Route path="/comparison" element={<ProtectedRoute><CityComparison /></ProtectedRoute>} />
              <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
              <Route path="/predictions" element={<ProtectedRoute><Predictions /></ProtectedRoute>} />
              <Route path="/environment" element={<ProtectedRoute><Environment /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </DataProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
