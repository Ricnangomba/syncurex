
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Phone, MapPin, Calendar, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  phone?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  medical_conditions?: string;
  allergies?: string;
  blood_type?: string;
  insurance_provider?: string;
  insurance_number?: string;
}

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('med_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      if (data) {
        setProfile(data);
        setEditedProfile(data);
      } else {
        // Create a new profile if it doesn't exist
        const newProfile = { id: user.id };
        setProfile(newProfile);
        setEditedProfile(newProfile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!user || !editedProfile) return;

    try {
      const { error } = await supabase
        .from('med_profiles')
        .upsert([editedProfile]);

      if (error) throw error;
      
      setProfile(editedProfile);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const cancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getInitials = () => {
    if (profile?.first_name && profile?.last_name) {
      return `${profile.first_name[0]}${profile.last_name[0]}`;
    }
    return user?.email?.[0]?.toUpperCase() || 'U';
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Profile</h1>
          <p className="text-gray-500 mt-1">Manage your personal and medical information</p>
        </div>
        {isEditing ? (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={cancelEdit}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={saveProfile} className="bg-primary hover:bg-primary/90 text-white">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsEditing(true)} className="bg-primary hover:bg-primary/90 text-white">
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto mb-4">
                <AvatarImage src="" />
                <AvatarFallback className="text-2xl bg-primary text-white">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-primary">
                {profile?.first_name && profile?.last_name 
                  ? `${profile.first_name} ${profile.last_name}`
                  : 'Your Name'
                }
              </CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Mail className="h-4 w-4 mr-2" />
                {user?.email}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  {isEditing ? (
                    <Input
                      id="first_name"
                      value={editedProfile?.first_name || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, first_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.first_name || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  {isEditing ? (
                    <Input
                      id="last_name"
                      value={editedProfile?.last_name || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, last_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.last_name || 'Not provided'}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date_of_birth">Date of Birth</Label>
                  {isEditing ? (
                    <Input
                      id="date_of_birth"
                      type="date"
                      value={editedProfile?.date_of_birth || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, date_of_birth: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.date_of_birth || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={editedProfile?.phone || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, phone: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.phone || 'Not provided'}</p>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                {isEditing ? (
                  <Textarea
                    id="address"
                    value={editedProfile?.address || ''}
                    onChange={(e) => setEditedProfile({...editedProfile!, address: e.target.value})}
                  />
                ) : (
                  <p className="text-sm text-gray-600 mt-1">{profile?.address || 'Not provided'}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Medical Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="blood_type">Blood Type</Label>
                  {isEditing ? (
                    <Select value={editedProfile?.blood_type || ''} onValueChange={(value) => setEditedProfile({...editedProfile!, blood_type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select blood type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.blood_type || 'Not provided'}</p>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="medical_conditions">Medical Conditions</Label>
                {isEditing ? (
                  <Textarea
                    id="medical_conditions"
                    value={editedProfile?.medical_conditions || ''}
                    onChange={(e) => setEditedProfile({...editedProfile!, medical_conditions: e.target.value})}
                    placeholder="List any medical conditions..."
                  />
                ) : (
                  <p className="text-sm text-gray-600 mt-1">{profile?.medical_conditions || 'None listed'}</p>
                )}
              </div>
              <div>
                <Label htmlFor="allergies">Allergies</Label>
                {isEditing ? (
                  <Textarea
                    id="allergies"
                    value={editedProfile?.allergies || ''}
                    onChange={(e) => setEditedProfile({...editedProfile!, allergies: e.target.value})}
                    placeholder="List any allergies..."
                  />
                ) : (
                  <p className="text-sm text-gray-600 mt-1">{profile?.allergies || 'None listed'}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Emergency Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="emergency_contact_name">Contact Name</Label>
                  {isEditing ? (
                    <Input
                      id="emergency_contact_name"
                      value={editedProfile?.emergency_contact_name || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, emergency_contact_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.emergency_contact_name || 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="emergency_contact_phone">Contact Phone</Label>
                  {isEditing ? (
                    <Input
                      id="emergency_contact_phone"
                      value={editedProfile?.emergency_contact_phone || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, emergency_contact_phone: e.target.value})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.emergency_contact_phone || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
