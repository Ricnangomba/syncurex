
import React from 'react';
import { MedicationCard } from '@/components/medications/MedicationCard';
import { AddMedicationDialog } from '@/components/medications/AddMedicationDialog';
import { EmptyMedicationsState } from '@/components/medications/EmptyMedicationsState';
import { MedicationReminders } from '@/components/medications/MedicationReminders';
import { useMedications } from '@/hooks/useMedications';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Medications = () => {
  const {
    medications,
    isLoading,
    isAddingMed,
    setIsAddingMed,
    newMed,
    setNewMed,
    addMedication,
    toggleMedication
  } = useMedications();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Medications</h1>
          <p className="text-gray-500 mt-1">Manage your medications, dosages, and reminders</p>
        </div>
        <AddMedicationDialog
          isOpen={isAddingMed}
          onOpenChange={setIsAddingMed}
          newMed={newMed}
          onNewMedChange={setNewMed}
          onAdd={addMedication}
        />
      </div>

      <Tabs defaultValue="medications" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="medications">My Medications</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
        </TabsList>
        
        <TabsContent value="medications" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medications.map((med) => (
              <MedicationCard
                key={med.id}
                medication={med}
                onToggle={toggleMedication}
              />
            ))}
          </div>

          {medications.length === 0 && (
            <EmptyMedicationsState onAddClick={() => setIsAddingMed(true)} />
          )}
        </TabsContent>
        
        <TabsContent value="reminders" className="mt-6">
          <MedicationReminders />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Medications;
