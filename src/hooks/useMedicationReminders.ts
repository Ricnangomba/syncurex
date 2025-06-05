
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

interface MedicationReminder {
  id: string;
  medicationName: string;
  dosage: string;
  scheduledTime: string;
  frequency: string;
  isActive: boolean;
}

export const useMedicationReminders = () => {
  const [reminders, setReminders] = useState<MedicationReminder[]>([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const { toast } = useToast();

  // Load reminders from localStorage on mount
  useEffect(() => {
    const savedReminders = localStorage.getItem('medicationReminders');
    if (savedReminders) {
      try {
        setReminders(JSON.parse(savedReminders));
      } catch (error) {
        console.error('Error loading saved reminders:', error);
      }
    }
  }, []);

  // Save reminders to localStorage whenever reminders change
  useEffect(() => {
    localStorage.setItem('medicationReminders', JSON.stringify(reminders));
  }, [reminders]);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      setPermissionGranted(granted);
      
      // Save permission state to localStorage
      localStorage.setItem('notificationPermission', granted.toString());
      
      return granted;
    }
    return false;
  };

  // Show notification
  const showNotification = (medication: MedicationReminder) => {
    if (permissionGranted && 'Notification' in window) {
      new Notification(`Time for your medication!`, {
        body: `Take ${medication.dosage} of ${medication.medicationName}`,
        icon: '/lovable-uploads/885fe817-66e1-40c3-a0ba-5fe45c020f35.png',
        tag: medication.id,
      });
    }
    
    // Also show toast notification
    toast({
      title: "Medication Reminder",
      description: `Time to take ${medication.dosage} of ${medication.medicationName}`,
    });
  };

  // Check for due medications
  const checkDueMedications = () => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
    
    reminders.forEach(reminder => {
      if (reminder.isActive && reminder.scheduledTime === currentTime) {
        showNotification(reminder);
      }
    });
  };

  // Set up reminder checking interval
  useEffect(() => {
    const interval = setInterval(checkDueMedications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [reminders, permissionGranted]);

  // Initialize notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      const savedPermission = localStorage.getItem('notificationPermission');
      if (savedPermission !== null) {
        setPermissionGranted(savedPermission === 'true');
      } else {
        setPermissionGranted(Notification.permission === 'granted');
      }
    }
  }, []);

  return {
    reminders,
    setReminders,
    permissionGranted,
    requestNotificationPermission,
    showNotification,
  };
};
