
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

        {/* Hero section with mobile-first design */}
        <main className="py-6 sm:py-8 lg:py-12">
          <div className="max-w-4xl mx-auto text-center px-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent leading-tight">
              Smart Health Assistant
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 mb-6 sm:mb-8 max-w-2xl mx-auto leading-relaxed">
              Track medications, manage appointments, and monitor your health with smart reminders.
            </p>
            <div className="flex flex-col space-y-3 sm:flex-row sm:justify-center sm:space-y-0 sm:space-x-4 max-w-sm sm:max-w-none mx-auto">
              <Button 
                size="lg" 
                asChild 
                className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto px-8 py-3"
              >
                <Link to="/auth?tab=signup">Get Started</Link>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-primary text-primary hover:bg-primary hover:text-white w-full sm:w-auto px-8 py-3"
              >
                Learn More
              </Button>
            </div>
          </div>

          {/* Simplified feature cards */}
          <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 px-4">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/10 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Pill className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2 text-primary">Medications</h3>
              <p className="text-gray-600 text-sm">Track dosages and get reminders</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-secondary/10 text-center">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-semibold mb-2 text-primary">Appointments</h3>
              <p className="text-gray-600 text-sm">Schedule and manage visits</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-accent/10 text-center sm:col-span-1">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold mb-2 text-primary">Health Data</h3>
              <p className="text-gray-600 text-sm">Monitor vital statistics</p>
            </div>
          </div>
        </main>

        {/* Simplified footer */}
        <footer className="py-6 sm:py-8 border-t border-gray-200">
          <div className="text-center px-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 text-primary">Syncurex</h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto">
                Your smart health management assistant
              </p>
            </div>
            
            <div className="flex justify-center space-x-6 mb-4 text-sm text-gray-500">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Support</span>
            </div>
            
            <p className="text-gray-400 text-xs">
              &copy; {new Date().getFullYear()} Syncurex. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
