
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronRight, Calendar, AlertTriangle, Pill, Info, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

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

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 max-w-7xl">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 md:gap-6 mb-6 sm:mb-8">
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

          <Card className="hover:shadow-lg transition-all duration-300 border border-secondary/10 hover:border-secondary/20 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
              <CardTitle className="text-base sm:text-lg font-medium flex items-center text-primary">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-secondary to-secondary/80 rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="truncate">Appointments</span>
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Your scheduled appointments</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
              {appointments.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  {appointments.map((appointment: any) => (
                    <div key={appointment.id} className="flex justify-between items-start border-b border-secondary/10 pb-2 sm:pb-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-primary/90 text-sm sm:text-base truncate">{appointment.title}</h3>
                        <p className="text-xs sm:text-sm text-gray-500 truncate">{formatDate(appointment.appointment_date)} - {appointment.appointment_time}</p>
                      </div>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="w-full mt-2 text-secondary hover:bg-secondary/10 text-xs sm:text-sm" asChild>
                    <Link to="/appointments">
                      View All <ChevronRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-3 sm:py-4">
                  <p className="text-gray-500 text-sm">No upcoming appointments</p>
                  <Button variant="link" size="sm" className="text-secondary text-xs sm:text-sm w-full" asChild>
                    <Link to="/appointments">Schedule Appointment</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20 bg-white/80 backdrop-blur-sm lg:col-span-2 xl:col-span-1">
            <CardHeader className="pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
              <CardTitle className="text-base sm:text-lg font-medium flex items-center text-primary">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-accent to-accent/80 rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                  <Info className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
                <span className="truncate">Health Tip</span>
              </CardTitle>
              <CardDescription className="text-accent text-xs sm:text-sm">{healthTip.category}</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="bg-gradient-to-br from-accent/10 to-accent/5 p-3 sm:p-4 rounded-lg border border-accent/20">
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{healthTip.tip_text}</p>
                <div className="mt-3 sm:mt-4 flex flex-wrap gap-1 sm:gap-2">
                  {healthTip.health_focus && healthTip.health_focus.map((focus: string) => (
                    <span key={focus} className="inline-flex items-center px-2 py-0.5 sm:py-1 bg-accent/20 text-xs rounded-full text-accent font-medium">
                      {focus}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
