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
      <div className="container px-4 mx-auto">
        <header className="flex justify-between items-center py-6">
          <h1 className="text-2xl font-bold text-primary">Syncurex</h1>
          <div className="space-x-2 sm:space-x-4">
            <Button variant="outline" asChild className="border-primary text-primary hover:bg-primary hover:text-white">
              <Link to="/auth?tab=signin">Sign In</Link>
            </Button>
            <Button asChild className="bg-primary hover:bg-primary/90 text-white">
              <Link to="/auth?tab=signup">Sign Up</Link>
            </Button>
          </div>
        </header>

        <main className="py-10 md:py-16">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Your Smart Medication Management Assistant
            </h2>
            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Syncurex helps you track medications, schedule appointments, 
              and stay on top of your health with smart reminders and insights.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-white">
                <Link to="/auth?tab=signup">Get Started Free</Link>
              </Button>
              <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-white">
                Learn More
              </Button>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-primary/10 hover:border-primary/20">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center mb-4">
                <Pill className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-primary">Medication Tracking</h3>
              <p className="text-gray-600">
                Easily manage your medications with reminders, dosage tracking, and refill alerts.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-secondary/10 hover:border-secondary/20">
              <div className="w-12 h-12 bg-gradient-to-br from-secondary to-secondary/80 rounded-xl flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-primary">Appointment Management</h3>
              <p className="text-gray-600">
                Schedule and track doctor appointments, set reminders, and store visit notes.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20">
              <div className="w-12 h-12 bg-gradient-to-br from-accent to-accent/80 rounded-xl flex items-center justify-center mb-4">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-primary">Health Tracking</h3>
              <p className="text-gray-600">
                Monitor vital statistics like blood pressure, glucose levels, and more with insightful trends.
              </p>
            </div>
          </div>
        </main>

        <footer className="py-12 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-primary">Syncurex</h3>
              <p className="text-gray-500">
                Your personal medication management assistant designed to help you stay healthy and organized.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">Features</h4>
              <ul className="space-y-2 text-gray-500">
                <li className="flex items-center space-x-2">
                  <Pill className="h-4 w-4 text-primary" />
                  <span>Medication Tracking</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-secondary" />
                  <span>Appointment Management</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-accent" />
                  <span>Health Monitoring</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Heart className="h-4 w-4 text-secondary" />
                  <span>AI Health Insights</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-500">
                <li>support@medpal.com</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 text-center text-gray-400 text-sm">
            <p>&copy; {new Date().getFullYear()} Syncurex. All rights reserved. Developed by Jertine Technology</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
