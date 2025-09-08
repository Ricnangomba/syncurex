import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Phone, MessageSquare, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AlertSettings {
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  webhookUrl: string;
}

interface HealthAlertsProps {
  onCriticalReading: (type: string, value: string, severity: string) => void;
}

const HealthAlerts: React.FC<HealthAlertsProps> = ({ onCriticalReading }) => {
  const { toast } = useToast();
  const [alertSettings, setAlertSettings] = useState<AlertSettings>({
    smsEnabled: false,
    whatsappEnabled: false,
    webhookUrl: 'https://hooks.zapier.com/hooks/catch/24522567/udiksrk/'
  });

  const checkBloodPressure = (systolic: number, diastolic: number): string => {
    if (systolic >= 140 || diastolic >= 90) {
      return 'Stage 2 Hypertension - CRITICAL';
    } else if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
      return 'Stage 1 Hypertension';
    } else if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
      return 'Elevated';
    } else if (systolic < 120 && diastolic < 80) {
      return 'Normal';
    }
    return 'Unknown';
  };

  const checkBloodSugar = (glucose: number): string => {
    if (glucose < 55) {
      return 'Severe Hypoglycemia - CRITICAL';
    } else if (glucose < 70) {
      return 'Hypoglycemia - WARNING';
    } else if (glucose >= 600) {
      return 'Hyperosmolar Hyperglycemic State - CRITICAL';
    } else if (glucose >= 240) {
      return 'Diabetic Ketoacidosis Risk - CRITICAL';
    } else if (glucose >= 180) {
      return 'Hyperglycemia';
    } else if (glucose >= 70 && glucose <= 140) {
      return 'Normal';
    }
    return 'Unknown';
  };

  const triggerEmergencyAlert = async (type: string, value: string, severity: string) => {
    // If critical, trigger webhook for SMS/WhatsApp integration
    if (severity.includes('CRITICAL') && alertSettings.webhookUrl) {
      try {
        await fetch(alertSettings.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          mode: 'no-cors',
          body: JSON.stringify({
            type: 'medical_emergency',
            patient_condition: type,
            reading: value,
            severity: severity,
            timestamp: new Date().toISOString(),
            message: `MEDICAL ALERT: Patient has ${severity}. ${type}: ${value}. Immediate medical attention required.`
          })
        });

        toast({
          title: "Emergency Alert Sent",
          description: `Critical ${type} reading detected. Alert sent to healthcare provider.`,
          variant: "destructive"
        });
      } catch (error) {
        console.error('Failed to send emergency alert:', error);
        toast({
          title: "Alert Failed",
          description: "Failed to send emergency alert. Please contact your doctor immediately.",
          variant: "destructive"
        });
      }
    }

    onCriticalReading(type, value, severity);
  };

  const analyzeHealthReading = (recordType: string, value: string) => {
    const numValue = parseFloat(value);
    
    if (recordType === 'blood_pressure') {
      // Assuming format like "140/90"
      const parts = value.split('/');
      if (parts.length === 2) {
        const systolic = parseInt(parts[0]);
        const diastolic = parseInt(parts[1]);
        const severity = checkBloodPressure(systolic, diastolic);
        
        if (severity.includes('CRITICAL')) {
          triggerEmergencyAlert('Blood Pressure', value, severity);
        }
        
        return severity;
      }
    } else if (recordType === 'blood_sugar') {
      const severity = checkBloodSugar(numValue);
      
      if (severity.includes('CRITICAL')) {
        triggerEmergencyAlert('Blood Sugar', value, severity);
      }
      
      return severity;
    }
    
    return 'Normal';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Emergency Alert Settings
        </CardTitle>
        <CardDescription>
          Configure automatic alerts for critical health readings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="webhook_url">Zapier Webhook URL</Label>
            <Input
              id="webhook_url"
              type="url"
              placeholder="https://hooks.zapier.com/hooks/catch/..."
              value={alertSettings.webhookUrl}
              onChange={(e) => setAlertSettings(prev => ({ ...prev, webhookUrl: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">
              Connect Zapier webhook to send SMS/WhatsApp alerts to your doctor
            </p>
          </div>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Critical Thresholds
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Blood Pressure (Stage 2):</strong>
              <ul className="list-disc list-inside text-muted-foreground ml-2">
                <li>Systolic: ≥140 mmHg</li>
                <li>Diastolic: ≥90 mmHg</li>
              </ul>
            </div>
            <div>
              <strong>Blood Sugar:</strong>
              <ul className="list-disc list-inside text-muted-foreground ml-2">
                <li>Severe Low: &lt;55 mg/dL</li>
                <li>DKA Risk: ≥240 mg/dL</li>
                <li>HHS: ≥600 mg/dL</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <p className="text-sm text-amber-800">
            Critical readings will automatically trigger emergency alerts to your configured contacts.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export { HealthAlerts, type HealthAlertsProps };
export default HealthAlerts;

// Export the analysis functions for direct use
export const analyzeBloodPressure = (systolic: number, diastolic: number): string => {
  if (systolic >= 140 || diastolic >= 90) {
    return 'Stage 2 Hypertension - CRITICAL';
  } else if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return 'Stage 1 Hypertension';
  } else if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return 'Elevated';
  } else if (systolic < 120 && diastolic < 80) {
    return 'Normal';
  }
  return 'Unknown';
};

export const analyzeBloodSugar = (glucose: number): string => {
  if (glucose < 55) {
    return 'Severe Hypoglycemia - CRITICAL';
  } else if (glucose < 70) {
    return 'Hypoglycemia - WARNING';
  } else if (glucose >= 600) {
    return 'Hyperosmolar Hyperglycemic State - CRITICAL';
  } else if (glucose >= 240) {
    return 'Diabetic Ketoacidosis Risk - CRITICAL';
  } else if (glucose >= 180) {
    return 'Hyperglycemia';
  } else if (glucose >= 70 && glucose <= 140) {
    return 'Normal';
  }
  return 'Unknown';
};

export const triggerEmergencyAlert = async (type: string, value: string, severity: string, webhookUrl: string) => {
  if (severity.includes('CRITICAL') && webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'no-cors',
        body: JSON.stringify({
          type: 'medical_emergency',
          patient_condition: type,
          reading: value,
          severity: severity,
          timestamp: new Date().toISOString(),
          message: `MEDICAL ALERT: Patient has ${severity}. ${type}: ${value}. Immediate medical attention required.`
        })
      });
      return { success: true };
    } catch (error) {
      console.error('Failed to send emergency alert:', error);
      return { success: false, error };
    }
  }
  return { success: false, reason: 'Not critical or no webhook URL' };
};