
import { useState, useEffect } from 'react';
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

interface NewMedication {
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  start_date: string;
}

export const useMedications = () => {
  const { user } = useAuth();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingMed, setIsAddingMed] = useState(false);
  const [newMed, setNewMed] = useState<NewMedication>({
    name: '',
    dosage: '',
    frequency: 'once_daily',
    instructions: '',
    start_date: new Date().toISOString().split('T')[0]
  });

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
      console.log('Medication added successfully');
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

  useEffect(() => {
    fetchMedications();
  }, [user]);

  return {
    medications,
    isLoading,
    isAddingMed,
    setIsAddingMed,
    newMed,
    setNewMed,
    addMedication,
    toggleMedication
  };
};
