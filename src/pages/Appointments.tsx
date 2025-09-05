import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, Clock, MapPin, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface Appointment {
  id: string;
  title: string;
  appointment_date: string;
  appointment_time: string;
  location?: string;
  notes?: string;
  created_at: string;
}

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingAppt, setIsAddingAppt] = useState(false);
  const [newAppt, setNewAppt] = useState({
    title: '',
    appointment_date: '',
    appointment_time: '',
    location: '',
    notes: ''
  });

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    if (!user) {
      console.log('No user found, cannot fetch appointments');
      setIsLoading(false);
      return;
    }
    
    console.log('Fetching appointments for user:', user.id);
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true });

      console.log('Appointments fetch result:', { data, error });

      if (error) {
        console.error('Error fetching appointments:', error);
        throw error;
      }
      setAppointments(data || []);
    } catch (error) {
      console.error('Error in fetchAppointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addAppointment = async () => {
    if (!user || !newAppt.title || !newAppt.appointment_date || !newAppt.appointment_time) {
      console.log('Cannot add appointment: missing required fields or user');
      return;
    }

    console.log('Adding appointment:', newAppt);
    console.log('Current user:', user);

    try {
      const appointmentData = {
        user_id: user.id,
        title: newAppt.title,
        appointment_date: newAppt.appointment_date,
        appointment_time: newAppt.appointment_time,
        location: newAppt.location || null,
        notes: newAppt.notes || null
      };

      console.log('Appointment data to insert:', appointmentData);

      const { data, error } = await supabase
        .from('appointments')
        .insert([appointmentData])
        .select();

      console.log('Add appointment result:', { data, error });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Appointment added successfully:', data);
      setNewAppt({
        title: '',
        appointment_date: '',
        appointment_time: '',
        location: '',
        notes: ''
      });
      setIsAddingAppt(false);
      fetchAppointments();
    } catch (error) {
      console.error('Error adding appointment:', error);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const isUpcoming = (dateStr: string) => {
    const today = new Date();
    const apptDate = new Date(dateStr);
    return apptDate >= today;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 sm:py-8 max-w-7xl">
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0 mb-6 sm:mb-8">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gradient">Appointments</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Schedule and manage your medical appointments</p>
        </div>
        <Dialog open={isAddingAppt} onOpenChange={setIsAddingAppt}>
          <DialogTrigger asChild>
            <Button className="gradient-accent text-white button-glow w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden xs:inline">Schedule Appointment</span>
              <span className="xs:hidden">Schedule</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg mx-4">
            <DialogHeader>
              <DialogTitle>Schedule New Appointment</DialogTitle>
              <DialogDescription>Add a new medical appointment</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Appointment Title</Label>
                <Input
                  id="title"
                  value={newAppt.title}
                  onChange={(e) => setNewAppt({...newAppt, title: e.target.value})}
                  placeholder="e.g., Annual Checkup"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newAppt.appointment_date}
                    onChange={(e) => setNewAppt({...newAppt, appointment_date: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={newAppt.appointment_time}
                    onChange={(e) => setNewAppt({...newAppt, appointment_time: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newAppt.location}
                  onChange={(e) => setNewAppt({...newAppt, location: e.target.value})}
                  placeholder="e.g., Medical Center"
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  value={newAppt.notes}
                  onChange={(e) => setNewAppt({...newAppt, notes: e.target.value})}
                  placeholder="Any additional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddingAppt(false)}>Cancel</Button>
              <Button onClick={addAppointment} className="gradient-accent text-white button-glow">Schedule</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {appointments.map((appt) => (
          <Card key={appt.id} className={`card-hover ${isUpcoming(appt.appointment_date) ? 'border-primary/20' : 'border-gray-200'}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center min-w-0 flex-1">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 gradient-secondary rounded-lg flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0">
                    <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base sm:text-lg text-primary truncate">{appt.title}</CardTitle>
                    <Badge variant={isUpcoming(appt.appointment_date) ? "default" : "secondary"} className="mt-1 text-xs">
                      {isUpcoming(appt.appointment_date) ? "Upcoming" : "Past"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center text-xs sm:text-sm text-gray-600">
                  <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{formatDate(appt.appointment_date)}</span>
                </div>
                <div className="flex items-center text-xs sm:text-sm text-gray-600">
                  <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                  <span>{appt.appointment_time}</span>
                </div>
                {appt.location && (
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{appt.location}</span>
                  </div>
                )}
                {appt.notes && (
                  <p className="text-xs sm:text-sm text-gray-500 mt-2 line-clamp-2">{appt.notes}</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {appointments.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No appointments scheduled</h3>
          <p className="text-gray-500 mb-6">Start by scheduling your first appointment</p>
          <Button onClick={() => setIsAddingAppt(true)} className="gradient-accent text-white button-glow">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Appointment
          </Button>
        </div>
      )}
    </div>
  );
};

export default Appointments;
