
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const DashboardHeader = () => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 md:mb-8 gap-3 sm:gap-4">
      <div className="w-full sm:w-auto">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-primary">Dashboard</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Welcome back to your health center</p>
      </div>
      <div className="w-full sm:w-auto">
        <Button 
          variant="default" 
          size="sm"
          className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white flex items-center justify-center gap-1 text-sm px-3 py-2"
          asChild
        >
          <Link to="/medications">
            <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden xs:inline">Add Medication</span>
            <span className="xs:hidden">Add Med</span>
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
