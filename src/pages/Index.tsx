

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate, Link } from "react-router-dom";
import { Heart, Pill, Calendar, Activity } from "lucide-react";

const Index = () => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
      <div className="container px-3 sm:px-4 mx-auto max-w-7xl">
        <header className="flex flex-col sm:flex-row justify-between items-center py-4 sm:py-6 gap-3 sm:gap-4">
          <div className="flex items-center">
            <img 
              src="/lovable-uploads/6cdf4fea-4464-4437-b9f8-2b254699d321.png" 
              alt="Syncurex Logo" 
              className="h-12 sm:h-16 w-auto"
            />
          </div>
          <div className="flex space-x-2 sm:space-x-4 w-full sm:w-auto">
            <Button 
              variant="outline" 
              asChild 
              size="sm"
              className="flex-1 sm:flex-none border-primary text-primary hover:bg-primary hover:text-white text-sm px-3 py-2"
            >
              <Link to="/auth?tab=signin">Sign In</Link>
            </Button>
            <Button 
              asChild 
              size="sm"
              className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-white text-sm px-3 py-2"
            >
              <Link to="/auth?tab=signup">Sign Up</Link>
            </Button>
          </div>
        </header>

        <main className="py-8 sm:py-10 md:py-16">
          <div className="max-w-4xl mx-auto text-center px-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent leading-tight">
              Your Smart Medication Management Assistant
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed">
              Syncurex helps you track medications, schedule appointments, 
              and stay on top of your health with smart reminders and insights.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
              <Button 
                size="lg" 
                asChild 
                className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto"
              >
                <Link to="/auth?tab=signup">Get Started Free</Link>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-primary text-primary hover:bg-primary hover:text-white w-full sm:w-auto"
              >
                Learn More
              </Button>
            </div>
          </div>

          <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-primary/10 hover:border-primary/20">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-primary">Medication Tracking</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Easily manage your medications with reminders, dosage tracking, and refill alerts.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-secondary/10 hover:border-secondary/20">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-secondary to-secondary/80 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-primary">Appointment Management</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Schedule and track doctor appointments, set reminders, and store visit notes.
              </p>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20 md:col-span-2 lg:col-span-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-accent to-accent/80 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-primary">Health Tracking</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Monitor vital statistics like blood pressure, glucose levels, and more with insightful trends.
              </p>
            </div>
          </div>
        </main>

        <footer className="py-8 sm:py-12 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-primary">Syncurex</h3>
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
                Your personal medication management assistant designed to help you stay healthy and organized.
              </p>
            </div>

            <div className="text-center md:text-left">
              <h4 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3 sm:mb-4">Features</h4>
              <ul className="space-y-2 text-gray-500 text-sm sm:text-base">
                <li className="flex items-center justify-center md:justify-start space-x-2">
                  <Pill className="h-3 w-3 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
                  <span>Medication Tracking</span>
                </li>
                <li className="flex items-center justify-center md:justify-start space-x-2">
                  <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-secondary flex-shrink-0" />
                  <span>Appointment Management</span>
                </li>
                <li className="flex items-center justify-center md:justify-start space-x-2">
                  <Activity className="h-3 w-3 sm:h-4 sm:w-4 text-accent flex-shrink-0" />
                  <span>Health Monitoring</span>
                </li>
                <li className="flex items-center justify-center md:justify-start space-x-2">
                  <Heart className="h-3 w-3 sm:h-4 sm:w-4 text-secondary flex-shrink-0" />
                  <span>AI Health Insights</span>
                </li>
              </ul>
            </div>

            <div className="text-center md:text-left">
              <h4 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3 sm:mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-500 text-sm sm:text-base">
                <li>support@syncurex.com</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 text-center text-gray-400 text-xs sm:text-sm">
            <p>&copy; {new Date().getFullYear()} Syncurex. All rights reserved. Developed by Jertine Technology</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
