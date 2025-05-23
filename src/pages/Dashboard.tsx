
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronRight, Calendar, AlertTriangle, Pill, Info, Plus } from 'lucide-react';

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
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-primary/90">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back to your health center</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button variant="default" className="bg-primary hover:bg-primary/90 flex items-center gap-1">
            <Plus className="h-4 w-4" />
            Add Medication
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 mb-8">
        <Card className="hover:shadow-md transition-shadow duration-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center text-primary/90">
              <Pill className="w-5 h-5 mr-2 text-primary" />
              Medications
            </CardTitle>
            <CardDescription>Your active medications</CardDescription>
          </CardHeader>
          <CardContent>
            {medications.length > 0 ? (
              <div className="space-y-4">
                {medications.map((med: any) => (
                  <div key={med.id} className="flex justify-between items-center border-b pb-3">
                    <div>
                      <h3 className="font-medium">{med.name}</h3>
                      <p className="text-sm text-gray-500">{med.dosage} - {med.frequency}</p>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="w-full mt-2 text-primary hover:bg-secondary/50" asChild>
                  <a href="/medications">
                    View All <ChevronRight className="ml-1 h-4 w-4" />
                  </a>
                </Button>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No active medications</p>
                <Button variant="link" size="sm" className="text-primary" asChild>
                  <a href="/medications/add">Add Medication</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center text-primary/90">
              <Calendar className="w-5 h-5 mr-2 text-primary" />
              Upcoming Appointments
            </CardTitle>
            <CardDescription>Your scheduled appointments</CardDescription>
          </CardHeader>
          <CardContent>
            {appointments.length > 0 ? (
              <div className="space-y-4">
                {appointments.map((appointment: any) => (
                  <div key={appointment.id} className="flex justify-between items-center border-b pb-3">
                    <div>
                      <h3 className="font-medium">{appointment.title}</h3>
                      <p className="text-sm text-gray-500">{formatDate(appointment.appointment_date)} - {appointment.appointment_time}</p>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="w-full mt-2 text-primary hover:bg-secondary/50" asChild>
                  <a href="/appointments">
                    View All <ChevronRight className="ml-1 h-4 w-4" />
                  </a>
                </Button>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No upcoming appointments</p>
                <Button variant="link" size="sm" className="text-primary" asChild>
                  <a href="/appointments/add">Schedule Appointment</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow duration-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center text-primary/90">
              <Info className="w-5 h-5 mr-2 text-primary" />
              Health Tip
            </CardTitle>
            <CardDescription>{healthTip.category}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-secondary/30 p-4 rounded-lg">
              <p className="text-sm">{healthTip.tip_text}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {healthTip.health_focus && healthTip.health_focus.map((focus: string) => (
                  <span key={focus} className="inline-flex items-center px-2 py-1 bg-primary/10 text-xs rounded-full text-primary">
                    {focus}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
