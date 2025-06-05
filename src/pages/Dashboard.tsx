
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import MedicationsCard from '@/components/dashboard/MedicationsCard';
import AppointmentsCard from '@/components/dashboard/AppointmentsCard';
import HealthTipCard from '@/components/dashboard/HealthTipCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [medications, setMedications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [healthTip, setHealthTip] = useState({
    category: '',
    tip_text: '',
    health_focus: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        if (!user) return;

        // Fetch medications
        const { data: medsData, error: medsError } = await supabase
          .from('medications')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .limit(3);

        if (medsError) throw medsError;
        setMedications(medsData || []);

        // Fetch upcoming appointments
        const today = new Date().toISOString().split('T')[0];
        const { data: apptData, error: apptError } = await supabase
          .from('appointments')
          .select('*')
          .eq('user_id', user.id)
          .gte('appointment_date', today)
          .order('appointment_date', { ascending: true })
          .limit(3);

        if (apptError) throw apptError;
        setAppointments(apptData || []);

        // Fetch random health tip
        const { data: tipData, error: tipError } = await supabase
          .from('health_tips')
          .select('*')
          .limit(1)
          .single();

        if (tipError && tipError.code !== 'PGRST116') throw tipError;
        if (tipData) setHealthTip(tipData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 max-w-7xl">
        <DashboardHeader />

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 md:gap-6 mb-6 sm:mb-8">
          <MedicationsCard medications={medications} />
          <AppointmentsCard appointments={appointments} />
          <HealthTipCard healthTip={healthTip} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
