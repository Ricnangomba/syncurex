
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pill, Clock } from 'lucide-react';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
  is_active: boolean;
  created_at: string;
  start_date: string;
}

interface MedicationCardProps {
  medication: Medication;
  onToggle: (id: string, isActive: boolean) => void;
}

export const MedicationCard: React.FC<MedicationCardProps> = ({ medication, onToggle }) => {
  return (
    <Card className={`hover:shadow-lg transition-all duration-300 ${medication.is_active ? 'border-primary/20' : 'border-gray-200 opacity-60'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center mr-3">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg text-primary">{medication.name}</CardTitle>
              <Badge variant={medication.is_active ? "default" : "secondary"} className="mt-1">
                {medication.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="h-4 w-4 mr-2" />
            {medication.dosage} - {medication.frequency.replace('_', ' ')}
          </div>
          {medication.instructions && (
            <p className="text-sm text-gray-500">{medication.instructions}</p>
          )}
          <div className="flex space-x-2 mt-4">
            <Button
              size="sm"
              variant={medication.is_active ? "outline" : "default"}
              onClick={() => onToggle(medication.id, medication.is_active)}
              className="flex-1"
            >
              {medication.is_active ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
