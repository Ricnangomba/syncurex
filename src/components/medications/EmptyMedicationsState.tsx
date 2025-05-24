
import React from 'react';
import { Button } from '@/components/ui/button';
import { Pill, Plus } from 'lucide-react';

interface EmptyMedicationsStateProps {
  onAddClick: () => void;
}

export const EmptyMedicationsState: React.FC<EmptyMedicationsStateProps> = ({ onAddClick }) => {
  return (
    <div className="text-center py-12">
      <Pill className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-xl font-medium text-gray-900 mb-2">No medications yet</h3>
      <p className="text-gray-500 mb-6">Start by adding your first medication</p>
      <Button onClick={onAddClick} className="bg-primary hover:bg-primary/90 text-white">
        <Plus className="h-4 w-4 mr-2" />
        Add Medication
      </Button>
    </div>
  );
};
