
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { useMedicationReminders } from '@/hooks/useMedicationReminders';
import { useToast } from '@/hooks/use-toast';

interface MedicationReminder {
  id: string;
  medicationName: string;
  dosage: string;
  scheduledTime: string;
  frequency: string;
  isActive: boolean;
}

export const MedicationReminders: React.FC = () => {
  const { 
    reminders, 
    setReminders, 
    permissionGranted, 
    requestNotificationPermission 
  } = useMedicationReminders();
  const { toast } = useToast();
  
  const [newReminder, setNewReminder] = useState<Omit<MedicationReminder, 'id'>>({
    medicationName: '',
    dosage: '',
    scheduledTime: '',
    frequency: 'once_daily',
    isActive: true,
  });

  const handlePermissionRequest = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      toast({
        title: "Notifications Enabled",
        description: "You'll now receive medication reminders",
      });
    } else {
      toast({
        title: "Notifications Disabled",
        description: "Please enable notifications in your browser settings",
        variant: "destructive",
      });
    }
  };

  const addReminder = () => {
    if (!newReminder.medicationName || !newReminder.scheduledTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in medication name and time",
        variant: "destructive",
      });
      return;
    }

    const reminder: MedicationReminder = {
      ...newReminder,
      id: Math.random().toString(36).substr(2, 9),
    };

    setReminders([...reminders, reminder]);
    setNewReminder({
      medicationName: '',
      dosage: '',
      scheduledTime: '',
      frequency: 'once_daily',
      isActive: true,
    });

    toast({
      title: "Reminder Added",
      description: `Reminder set for ${reminder.medicationName}`,
    });
  };

  const toggleReminder = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    const newActiveState = !reminder?.isActive;
    
    setReminders(reminders.map(reminder => 
      reminder.id === id 
        ? { ...reminder, isActive: newActiveState }
        : reminder
    ));

    toast({
      title: newActiveState ? "Reminder Enabled" : "Reminder Disabled",
      description: `${reminder?.medicationName} reminder has been ${newActiveState ? 'enabled' : 'disabled'}`,
    });
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(reminder => reminder.id !== id));
    toast({
      title: "Reminder Deleted",
      description: "Medication reminder has been removed",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Medication Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!permissionGranted && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800 mb-2">
                Enable notifications to receive medication reminders
              </p>
              <Button 
                onClick={handlePermissionRequest}
                size="sm"
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                Enable Notifications
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <Label htmlFor="medication-name">Medication Name</Label>
              <Input
                id="medication-name"
                value={newReminder.medicationName}
                onChange={(e) => setNewReminder({...newReminder, medicationName: e.target.value})}
                placeholder="e.g., Aspirin"
              />
            </div>
            <div>
              <Label htmlFor="dosage">Dosage</Label>
              <Input
                id="dosage"
                value={newReminder.dosage}
                onChange={(e) => setNewReminder({...newReminder, dosage: e.target.value})}
                placeholder="e.g., 100mg"
              />
            </div>
            <div>
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={newReminder.scheduledTime}
                onChange={(e) => setNewReminder({...newReminder, scheduledTime: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="frequency">Frequency</Label>
              <Select value={newReminder.frequency} onValueChange={(value) => setNewReminder({...newReminder, frequency: value})}>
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
          </div>

          <Button onClick={addReminder} className="mb-6">
            <Plus className="h-4 w-4 mr-2" />
            Add Reminder
          </Button>

          <div className="space-y-3">
            {reminders.map((reminder) => (
              <div key={reminder.id} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                <div className="flex-1">
                  <div className="font-medium">{reminder.medicationName}</div>
                  <div className="text-sm text-gray-600">
                    {reminder.dosage} at {reminder.scheduledTime} - {reminder.frequency.replace('_', ' ')}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={reminder.isActive}
                    onCheckedChange={() => toggleReminder(reminder.id)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteReminder(reminder.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {reminders.length === 0 && (
              <p className="text-gray-500 text-center py-8">
                No medication reminders set. Add one above to get started.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
