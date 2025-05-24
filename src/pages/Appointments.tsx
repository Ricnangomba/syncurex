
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
  doctor_name?: string;
  appointment_date: string;
  appointment_time: string;
  location?: string;
  notes?: string;
  status: string;
  created_at: string;
}

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingAppt, setIsAddingAppt] = useState(false);
  const [newAppt, setNewAppt] = useState({
    title: '',
    doctor_name: '',
    appointment_date: '',
    appointment_time: '',
    location: '',
    notes: ''
  });

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('user_id', user.id)
        .order('appointment_date', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addAppointment = async () => {
    if (!user || !newAppt.title || !newAppt.appointment_date || !newAppt.appointment_time) return;

    try {
      const { error } = await supabase
        .from('appointments')
        .insert([{
          user_id: user.id,
          title: newAppt.title,
          doctor_name: newAppt.doctor_name,
          appointment_date: newAppt.appointment_date,
          appointment_time: newAppt.appointment_time,
          location: newAppt.location,
          notes: newAppt.notes,
          status: 'scheduled'
        }]);

      if (error) throw error;
      
      setNewAppt({
        title: '',
        doctor_name: '',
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
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Appointments</h1>
          <p className="text-gray-500 mt-1">Schedule and manage your medical appointments</p>
        </div>
        <Dialog open={isAddingAppt} onOpenChange={setIsAddingAppt}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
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
              <div>
                <Label htmlFor="doctor">Doctor Name</Label>
                <Input
                  id="doctor"
                  value={newAppt.doctor_name}
                  onChange={(e) => setNewAppt({...newAppt, doctor_name: e.target.value})}
                  placeholder="e.g., Dr. Smith"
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
              <Button onClick={addAppointment} className="bg-secondary hover:bg-secondary/90 text-white">Schedule</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {appointments.map((appt) => (
          <Card key={appt.id} className={`hover:shadow-lg transition-all duration-300 ${isUpcoming(appt.appointment_date) ? 'border-secondary/20' : 'border-gray-200'}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-secondary to-secondary/80 rounded-lg flex items-center justify-center mr-3">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-primary">{appt.title}</CardTitle>
                    <Badge variant={isUpcoming(appt.appointment_date) ? "default" : "secondary"} className="mt-1">
                      {isUpcoming(appt.appointment_date) ? "Upcoming" : "Past"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  {formatDate(appt.appointment_date)}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="h-4 w-4 mr-2" />
                  {appt.appointment_time}
                </div>
                {appt.doctor_name && (
                  <div className="flex items-center text-sm text-gray-600">
                    <User className="h-4 w-4 mr-2" />
                    {appt.doctor_name}
                  </div>
                )}
                {appt.location && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {appt.location}
                  </div>
                )}
                {appt.notes && (
                  <p className="text-sm text-gray-500 mt-2">{appt.notes}</p>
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
          <Button onClick={() => setIsAddingAppt(true)} className="bg-secondary hover:bg-secondary/90 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Appointment
          </Button>
        </div>
      )}
    </div>
  );
};

export default Appointments;
