
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Pill } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MedicationsCardProps {
  medications: any[];
}

const MedicationsCard = ({ medications }: MedicationsCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-all duration-300 border border-primary/10 hover:border-primary/20 bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
        <CardTitle className="text-base sm:text-lg font-medium flex items-center text-primary">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
            <Pill className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
          </div>
          <span className="truncate">Medications</span>
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">Your active medications</CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
        {medications.length > 0 ? (
          <div className="space-y-3 sm:space-y-4">
            {medications.map((med: any) => (
              <div key={med.id} className="flex justify-between items-start border-b border-primary/10 pb-2 sm:pb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-primary/90 text-sm sm:text-base truncate">{med.name}</h3>
                  <p className="text-xs sm:text-sm text-gray-500 truncate">{med.dosage} - {med.frequency}</p>
                </div>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="w-full mt-2 text-primary hover:bg-primary/10 text-xs sm:text-sm" asChild>
              <Link to="/medications">
                View All <ChevronRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="text-center py-3 sm:py-4">
            <p className="text-gray-500 text-sm">No active medications</p>
            <Button variant="link" size="sm" className="text-primary text-xs sm:text-sm" asChild>
              <Link to="/medications">Add Medication</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MedicationsCard;
