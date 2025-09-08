import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserCheck, Phone, Mail, Edit, Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface DoctorInfo {
  doctor_name?: string;
  doctor_phone?: string;
  doctor_email?: string;
  doctor_specialty?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_relationship?: string;
}

const DoctorProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [doctorInfo, setDoctorInfo] = useState<DoctorInfo>({});

  useEffect(() => {
    fetchDoctorInfo();
  }, [user]);

  const fetchDoctorInfo = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('med_profiles')
        .select('doctor_name, doctor_phone, doctor_email, doctor_specialty, emergency_contact_name, emergency_contact_phone, emergency_contact_relationship')
        .eq('id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      
      setDoctorInfo(data || {});
    } catch (error) {
      console.error('Error fetching doctor info:', error);
      toast({
        title: "Error",
        description: "Failed to load doctor information",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveDoctorInfo = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('med_profiles')
        .upsert({
          id: user.id,
          ...doctorInfo
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Doctor information updated successfully"
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving doctor info:', error);
      toast({
        title: "Error", 
        description: "Failed to save doctor information",
        variant: "destructive"
      });
    }
  };

  const updateField = (field: keyof DoctorInfo, value: string) => {
    setDoctorInfo(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-primary">Doctor & Emergency Contacts</h2>
          <p className="text-muted-foreground">Manage your healthcare provider information</p>
        </div>
        <Button 
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? "default" : "outline"}
        >
          {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
          {isEditing ? 'Save Changes' : 'Edit Information'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Doctor Information Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-primary" />
              Primary Doctor/GP
            </CardTitle>
            <CardDescription>Your primary healthcare provider</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="doctor_name">Doctor Name</Label>
              <Input
                id="doctor_name"
                value={doctorInfo.doctor_name || ''}
                onChange={(e) => updateField('doctor_name', e.target.value)}
                disabled={!isEditing}
                placeholder="Dr. John Smith"
              />
            </div>
            <div>
              <Label htmlFor="doctor_specialty">Specialty</Label>
              <Select 
                value={doctorInfo.doctor_specialty || ''} 
                onValueChange={(value) => updateField('doctor_specialty', value)}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select specialty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general_practitioner">General Practitioner</SelectItem>
                  <SelectItem value="cardiologist">Cardiologist</SelectItem>
                  <SelectItem value="endocrinologist">Endocrinologist</SelectItem>
                  <SelectItem value="neurologist">Neurologist</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="doctor_phone">Phone Number</Label>
              <Input
                id="doctor_phone"
                type="tel"
                value={doctorInfo.doctor_phone || ''}
                onChange={(e) => updateField('doctor_phone', e.target.value)}
                disabled={!isEditing}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div>
              <Label htmlFor="doctor_email">Email</Label>
              <Input
                id="doctor_email"
                type="email"
                value={doctorInfo.doctor_email || ''}
                onChange={(e) => updateField('doctor_email', e.target.value)}
                disabled={!isEditing}
                placeholder="doctor@clinic.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Emergency Contact Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-destructive" />
              Emergency Contact
            </CardTitle>
            <CardDescription>Person to contact in medical emergencies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="emergency_contact_name">Contact Name</Label>
              <Input
                id="emergency_contact_name"
                value={doctorInfo.emergency_contact_name || ''}
                onChange={(e) => updateField('emergency_contact_name', e.target.value)}
                disabled={!isEditing}
                placeholder="Jane Smith"
              />
            </div>
            <div>
              <Label htmlFor="emergency_contact_relationship">Relationship</Label>
              <Select 
                value={doctorInfo.emergency_contact_relationship || ''} 
                onValueChange={(value) => updateField('emergency_contact_relationship', value)}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spouse">Spouse</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="child">Child</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="emergency_contact_phone">Phone Number</Label>
              <Input
                id="emergency_contact_phone"
                type="tel"
                value={doctorInfo.emergency_contact_phone || ''}
                onChange={(e) => updateField('emergency_contact_phone', e.target.value)}
                disabled={!isEditing}
                placeholder="+1 (555) 987-6543"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {isEditing && (
        <div className="flex justify-end space-x-4">
          <Button variant="outline" onClick={() => {
            setIsEditing(false);
            fetchDoctorInfo(); // Reset changes
          }}>
            Cancel
          </Button>
          <Button onClick={saveDoctorInfo}>
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
};

export default DoctorProfile;