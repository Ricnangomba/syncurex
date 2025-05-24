
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Pill, Plus, Clock, Calendar, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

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

const Medications = () => {
  const { user } = useAuth();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingMed, setIsAddingMed] = useState(false);
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '',
    frequency: 'once_daily',
    instructions: '',
    start_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchMedications();
  }, [user]);

  const fetchMedications = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMedications(data || []);
    } catch (error) {
      console.error('Error fetching medications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addMedication = async () => {
    if (!user || !newMed.name || !newMed.dosage) return;

    try {
      const { error } = await supabase
        .from('medications')
        .insert([{
          user_id: user.id,
          name: newMed.name,
          dosage: newMed.dosage,
          frequency: newMed.frequency,
          instructions: newMed.instructions,
          start_date: newMed.start_date,
          is_active: true
        }]);

      if (error) throw error;
      
      setNewMed({ 
        name: '', 
        dosage: '', 
        frequency: 'once_daily', 
        instructions: '',
        start_date: new Date().toISOString().split('T')[0]
      });
      setIsAddingMed(false);
      fetchMedications();
    } catch (error) {
      console.error('Error adding medication:', error);
    }
  };

  const toggleMedication = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('medications')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;
      fetchMedications();
    } catch (error) {
      console.error('Error updating medication:', error);
    }
  };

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
          <p className="text-gray-500 mt-1">Manage your medications and dosages</p>
        </div>
        <Dialog open={isAddingMed} onOpenChange={setIsAddingMed}>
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
                  onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                  placeholder="e.g., Aspirin"
                />
              </div>
              <div>
                <Label htmlFor="dosage">Dosage</Label>
                <Input
                  id="dosage"
                  value={newMed.dosage}
                  onChange={(e) => setNewMed({...newMed, dosage: e.target.value})}
                  placeholder="e.g., 100mg"
                />
              </div>
              <div>
                <Label htmlFor="frequency">Frequency</Label>
                <Select value={newMed.frequency} onValueChange={(value) => setNewMed({...newMed, frequency: value})}>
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
                  onChange={(e) => setNewMed({...newMed, start_date: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="instructions">Instructions (optional)</Label>
                <Input
                  id="instructions"
                  value={newMed.instructions}
                  onChange={(e) => setNewMed({...newMed, instructions: e.target.value})}
                  placeholder="e.g., Take with food"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddingMed(false)}>Cancel</Button>
              <Button onClick={addMedication} className="bg-primary hover:bg-primary/90 text-white">Add Medication</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medications.map((med) => (
          <Card key={med.id} className={`hover:shadow-lg transition-all duration-300 ${med.is_active ? 'border-primary/20' : 'border-gray-200 opacity-60'}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center mr-3">
                    <Pill className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-primary">{med.name}</CardTitle>
                    <Badge variant={med.is_active ? "default" : "secondary"} className="mt-1">
                      {med.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  {med.dosage} - {med.frequency.replace('_', ' ')}
                </div>
                {med.instructions && (
                  <p className="text-sm text-gray-500">{med.instructions}</p>
                )}
                <div className="flex space-x-2 mt-4">
                  <Button
                    size="sm"
                    variant={med.is_active ? "outline" : "default"}
                    onClick={() => toggleMedication(med.id, med.is_active)}
                    className="flex-1"
                  >
                    {med.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {medications.length === 0 && (
        <div className="text-center py-12">
          <Pill className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No medications yet</h3>
          <p className="text-gray-500 mb-6">Start by adding your first medication</p>
          <Button onClick={() => setIsAddingMed(true)} className="bg-primary hover:bg-primary/90 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add Medication
          </Button>
        </div>
      )}
    </div>
  );
};

export default Medications;
