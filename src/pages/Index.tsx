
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
      <div className="container px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
        {/* Header with improved mobile layout */}
        <header className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0 py-4 sm:py-6">
          <div className="flex justify-center sm:justify-start">
            <img 
              src="/lovable-uploads/6cdf4fea-4464-4437-b9f8-2b254699d321.png" 
              alt="Syncurex Logo" 
              className="h-12 sm:h-14 lg:h-16 w-auto"
            />
          </div>
          <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3 lg:space-x-4">
            <Button 
              variant="outline" 
              asChild 
              className="w-full sm:w-auto border-primary text-primary hover:bg-primary hover:text-white text-sm sm:text-base px-4 py-2 sm:px-6 sm:py-2"
            >
              <Link to="/auth?tab=signin">Sign In</Link>
            </Button>
            <Button 
              asChild 
              className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white text-sm sm:text-base px-4 py-2 sm:px-6 sm:py-2"
            >
              <Link to="/auth?tab=signup">Sign Up</Link>
            </Button>
          </div>
        </header>

        {/* Hero section with improved mobile typography and spacing */}
        <main className="py-8 sm:py-12 lg:py-16 xl:py-20">
          <div className="max-w-5xl mx-auto text-center px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 lg:mb-8 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent leading-tight">
              Your Smart Medication Management Assistant
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-600 mb-6 sm:mb-8 lg:mb-10 max-w-4xl mx-auto leading-relaxed px-2">
              Syncurex helps you track medications, schedule appointments, 
              and stay on top of your health with smart reminders and insights.
            </p>
            <div className="flex flex-col space-y-3 sm:flex-row sm:justify-center sm:space-y-0 sm:space-x-4 lg:space-x-6 max-w-md sm:max-w-none mx-auto">
              <Button 
                size="lg" 
                asChild 
                className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-4"
              >
                <Link to="/auth?tab=signup">Get Started Free</Link>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-primary text-primary hover:bg-primary hover:text-white w-full sm:w-auto text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-4"
              >
                Learn More
              </Button>
            </div>
          </div>

          {/* Feature cards with improved responsive grid */}
          <div className="mt-12 sm:mt-16 lg:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 px-4 sm:px-0">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-primary/10 hover:border-primary/20 hover:-translate-y-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                <Pill className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 text-primary">Medication Tracking</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Easily manage your medications with reminders, dosage tracking, and refill alerts.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-secondary/10 hover:border-secondary/20 hover:-translate-y-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-secondary to-secondary/80 rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                <Calendar className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 text-primary">Appointment Management</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Schedule and track doctor appointments, set reminders, and store visit notes.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20 hover:-translate-y-1 sm:col-span-2 lg:col-span-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-accent to-accent/80 rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                <Activity className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold mb-3 text-primary">Health Tracking</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Monitor vital statistics like blood pressure, glucose levels, and more with insightful trends.
              </p>
            </div>
          </div>
        </main>

        {/* Footer with improved mobile layout */}
        <footer className="py-8 sm:py-12 lg:py-16 border-t border-gray-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 lg:gap-12 px-4 sm:px-0">
            <div className="text-center sm:text-left sm:col-span-2 lg:col-span-1">
              <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-primary">Syncurex</h3>
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed max-w-md mx-auto sm:mx-0">
                Your personal medication management assistant designed to help you stay healthy and organized.
              </p>
            </div>

            <div className="text-center sm:text-left">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">Features</h4>
              <ul className="space-y-3 text-gray-500 text-sm sm:text-base">
                <li className="flex items-center justify-center sm:justify-start space-x-3">
                  <Pill className="h-4 w-4 text-primary flex-shrink-0" />
                  <span>Medication Tracking</span>
                </li>
                <li className="flex items-center justify-center sm:justify-start space-x-3">
                  <Calendar className="h-4 w-4 text-secondary flex-shrink-0" />
                  <span>Appointment Management</span>
                </li>
                <li className="flex items-center justify-center sm:justify-start space-x-3">
                  <Activity className="h-4 w-4 text-accent flex-shrink-0" />
                  <span>Health Monitoring</span>
                </li>
                <li className="flex items-center justify-center sm:justify-start space-x-3">
                  <Heart className="h-4 w-4 text-secondary flex-shrink-0" />
                  <span>AI Health Insights</span>
                </li>
              </ul>
            </div>

            <div className="text-center sm:text-left">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">Contact</h4>
              <ul className="space-y-3 text-gray-500 text-sm sm:text-base">
                <li>support@syncurex.com</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 lg:mt-16 text-center text-gray-400 text-xs sm:text-sm px-4">
            <p>&copy; {new Date().getFullYear()} Syncurex. All rights reserved. Developed by Jertine Technology</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
