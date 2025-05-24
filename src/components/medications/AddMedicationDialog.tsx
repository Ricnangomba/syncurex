
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';

interface NewMedication {
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  start_date: string;
}

interface AddMedicationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  newMed: NewMedication;
  onNewMedChange: (med: NewMedication) => void;
  onAdd: () => void;
}

export const AddMedicationDialog: React.FC<AddMedicationDialogProps> = ({
  isOpen,
  onOpenChange,
  newMed,
  onNewMedChange,
  onAdd
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-white">
          <Plus className="h-4 w-4 mr-2" />
          Add Medication
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Medication</DialogTitle>
          <DialogDescription>Add a new medication to your list</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Medication Name</Label>
            <Input
              id="name"
              value={newMed.name}
              onChange={(e) => onNewMedChange({...newMed, name: e.target.value})}
              placeholder="e.g., Aspirin"
            />
          </div>
          <div>
            <Label htmlFor="dosage">Dosage</Label>
            <Input
              id="dosage"
              value={newMed.dosage}
              onChange={(e) => onNewMedChange({...newMed, dosage: e.target.value})}
              placeholder="e.g., 100mg"
            />
          </div>
          <div>
            <Label htmlFor="frequency">Frequency</Label>
            <Select value={newMed.frequency} onValueChange={(value) => onNewMedChange({...newMed, frequency: value})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="once_daily">Once daily</SelectItem>
                <SelectItem value="twice_daily">Twice daily</SelectItem>
                <SelectItem value="three_times_daily">Three times daily</SelectItem>
                <SelectItem value="as_needed">As needed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="start_date">Start Date</Label>
            <Input
              id="start_date"
              type="date"
              value={newMed.start_date}
              onChange={(e) => onNewMedChange({...newMed, start_date: e.target.value})}
            />
          </div>
          <div>
            <Label htmlFor="instructions">Instructions (optional)</Label>
            <Input
              id="instructions"
              value={newMed.instructions}
              onChange={(e) => onNewMedChange({...newMed, instructions: e.target.value})}
              placeholder="e.g., Take with food"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onAdd} className="bg-primary hover:bg-primary/90 text-white">Add Medication</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
