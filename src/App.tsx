
import React from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Dashboard />
                    </Layout>
                  </ProtectedRoute>
                } 
              />
              <Route
                path="/medications"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <div className="container mx-auto px-4 py-8">
                        <h1 className="text-3xl font-bold tracking-tight">Medications</h1>
                        <p className="text-gray-500 mt-1 mb-8">Coming soon</p>
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <div className="container mx-auto px-4 py-8">
                        <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
                        <p className="text-gray-500 mt-1 mb-8">Coming soon</p>
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/health-tracker"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <div className="container mx-auto px-4 py-8">
                        <h1 className="text-3xl font-bold tracking-tight">Health Tracker</h1>
                        <p className="text-gray-500 mt-1 mb-8">Coming soon</p>
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <div className="container mx-auto px-4 py-8">
                        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
                        <p className="text-gray-500 mt-1 mb-8">Coming soon</p>
                      </div>
                    </Layout>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

export default App;
