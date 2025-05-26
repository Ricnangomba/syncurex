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
  gender?: string;
  height?: number;
  weight?: number;
  allergies?: string[];
  conditions?: string[];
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
    if (!user) {
      console.log('No user found, cannot fetch profile');
      setIsLoading(false);
      return;
    }
    
    console.log('Fetching profile for user:', user.id);
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('med_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      console.log('Profile fetch result:', { data, error });

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error);
        throw error;
      }
      
      if (data) {
        console.log('Profile data found:', data);
        setProfile(data);
        setEditedProfile(data);
      } else {
        console.log('No profile found, creating new profile object');
        // Create a new profile if it doesn't exist
        const newProfile = { id: user.id };
        setProfile(newProfile);
        setEditedProfile(newProfile);
      }
    } catch (error) {
      console.error('Error in fetchProfile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!user || !editedProfile) {
      console.log('Cannot save: no user or edited profile');
      return;
    }

    console.log('Attempting to save profile:', editedProfile);
    console.log('Current user:', user);

    try {
      const { data, error } = await supabase
        .from('med_profiles')
        .upsert([editedProfile], { 
          onConflict: 'id',
          ignoreDuplicates: false 
        })
        .select();

      console.log('Save profile result:', { data, error });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Profile saved successfully:', data);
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

  const handleArrayFieldChange = (field: 'allergies' | 'conditions', value: string) => {
    if (!editedProfile) return;
    
    const arrayValue = value.split(',').map(item => item.trim()).filter(item => item.length > 0);
    setEditedProfile({
      ...editedProfile,
      [field]: arrayValue
    });
  };

  const getArrayFieldValue = (field: 'allergies' | 'conditions') => {
    const value = editedProfile?.[field];
    return Array.isArray(value) ? value.join(', ') : '';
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
          <h1 className="text-3xl font-bold tracking-tight text-gradient">Profile</h1>
          <p className="text-gray-500 mt-1">Manage your personal and medical information</p>
        </div>
        {isEditing ? (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={cancelEdit}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={saveProfile} className="gradient-primary text-white button-glow">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        ) : (
          <Button onClick={() => setIsEditing(true)} className="gradient-primary text-white button-glow">
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="card-hover">
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto mb-4">
                <AvatarImage src="" />
                <AvatarFallback className="text-2xl gradient-secondary text-white">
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
          <Card className="card-hover">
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
                  <Label htmlFor="gender">Gender</Label>
                  {isEditing ? (
                    <Select value={editedProfile?.gender || ''} onValueChange={(value) => setEditedProfile({...editedProfile!, gender: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.gender || 'Not provided'}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="height">Height (cm)</Label>
                  {isEditing ? (
                    <Input
                      id="height"
                      type="number"
                      value={editedProfile?.height || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, height: parseFloat(e.target.value) || undefined})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.height ? `${profile.height} cm` : 'Not provided'}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  {isEditing ? (
                    <Input
                      id="weight"
                      type="number"
                      value={editedProfile?.weight || ''}
                      onChange={(e) => setEditedProfile({...editedProfile!, weight: parseFloat(e.target.value) || undefined})}
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{profile?.weight ? `${profile.weight} kg` : 'Not provided'}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="text-secondary">Medical Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="conditions">Medical Conditions</Label>
                {isEditing ? (
                  <Textarea
                    id="conditions"
                    value={getArrayFieldValue('conditions')}
                    onChange={(e) => handleArrayFieldChange('conditions', e.target.value)}
                    placeholder="Enter conditions separated by commas..."
                  />
                ) : (
                  <p className="text-sm text-gray-600 mt-1">
                    {profile?.conditions && profile.conditions.length > 0 
                      ? profile.conditions.join(', ') 
                      : 'None listed'
                    }
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="allergies">Allergies</Label>
                {isEditing ? (
                  <Textarea
                    id="allergies"
                    value={getArrayFieldValue('allergies')}
                    onChange={(e) => handleArrayFieldChange('allergies', e.target.value)}
                    placeholder="Enter allergies separated by commas..."
                  />
                ) : (
                  <p className="text-sm text-gray-600 mt-1">
                    {profile?.allergies && profile.allergies.length > 0 
                      ? profile.allergies.join(', ') 
                      : 'None listed'
                    }
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
