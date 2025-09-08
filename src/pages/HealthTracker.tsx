
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Plus, TrendingUp, Heart, Thermometer, Weight, Smartphone, UserCheck, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import HealthDataSync from '@/components/health/HealthDataSync';
import DoctorProfile from '@/components/health/DoctorProfile';
import HealthAlerts, { analyzeBloodPressure, analyzeBloodSugar, triggerEmergencyAlert } from '@/components/health/HealthAlerts';

interface HealthRecord {
  id: string;
  record_type: string;
  value: string;
  unit: string;
  recorded_at: string;
  notes?: string;
}

interface SyncedHealthData {
  id: string;
  data_type: string;
  value: number;
  unit: string;
  recorded_at: string;
  source_id: string;
}

const HealthTracker = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [syncedData, setSyncedData] = useState<SyncedHealthData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('blood_pressure');
  const [newRecord, setNewRecord] = useState({
    record_type: 'blood_pressure',
    value: '',
    unit: 'mmHg',
    notes: ''
  });

  const metricTypes = [
    { value: 'blood_pressure', label: 'Blood Pressure', unit: 'mmHg', icon: Heart },
    { value: 'blood_sugar', label: 'Blood Sugar', unit: 'mg/dL', icon: Activity },
    { value: 'weight', label: 'Weight', unit: 'lbs', icon: Weight },
    { value: 'temperature', label: 'Temperature', unit: '°F', icon: Thermometer },
    { value: 'heart_rate', label: 'Heart Rate', unit: 'bpm', icon: Activity },
    { value: 'steps', label: 'Steps', unit: 'steps', icon: Activity },
  ];

  useEffect(() => {
    fetchHealthData();
  }, [user]);

  const fetchHealthData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Fetch manual health records
      const { data: records, error: recordsError } = await supabase
        .from('health_records')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false });

      if (recordsError) throw recordsError;

      // Fetch synced health data
      const { data: synced, error: syncedError } = await supabase
        .from('synced_health_data')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false });

      if (syncedError) throw syncedError;

      setHealthRecords(records || []);
      setSyncedData(synced || []);
    } catch (error) {
      console.error('Error fetching health data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addHealthRecord = async () => {
    if (!user || !newRecord.value) return;

    try {
      const { error } = await supabase
        .from('health_records')
        .insert([{
          user_id: user.id,
          record_type: newRecord.record_type,
          value: newRecord.value,
          unit: newRecord.unit,
          notes: newRecord.notes,
          recorded_at: new Date().toISOString()
        }]);

      if (error) throw error;
      
      // Check for critical readings
      await checkCriticalReading(newRecord.record_type, newRecord.value);
      
      setNewRecord({
        record_type: 'blood_pressure',
        value: '',
        unit: 'mmHg',
        notes: ''
      });
      setIsAddingRecord(false);
      fetchHealthData();
    } catch (error) {
      console.error('Error adding health record:', error);
    }
  };

  const checkCriticalReading = async (recordType: string, value: string) => {
    if (recordType === 'blood_pressure') {
      // Parse blood pressure value like "140/90"
      const parts = value.split('/');
      if (parts.length === 2) {
        const systolic = parseInt(parts[0]);
        const diastolic = parseInt(parts[1]);
        const severity = analyzeBloodPressure(systolic, diastolic);
        
        if (severity.includes('CRITICAL')) {
          await triggerEmergencyAlert('Blood Pressure', value, severity, 'https://hooks.zapier.com/hooks/catch/24522567/udiksrk/');
          toast({
            title: "🚨 Emergency Alert Sent",
            description: `Critical blood pressure detected: ${value}. Emergency contacts have been notified.`,
            variant: "destructive"
          });
        } else if (severity !== 'Normal') {
          toast({
            title: "⚠️ Blood Pressure Alert",
            description: `${severity}: ${value} mmHg. Monitor closely.`,
            variant: "default"
          });
        }
      }
    } else if (recordType === 'blood_sugar') {
      const numValue = parseFloat(value);
      const severity = analyzeBloodSugar(numValue);
      
      if (severity.includes('CRITICAL')) {
        await triggerEmergencyAlert('Blood Sugar', value, severity, 'https://hooks.zapier.com/hooks/catch/24522567/udiksrk/');
        toast({
          title: "🚨 Emergency Alert Sent",
          description: `Critical blood sugar detected: ${value} mg/dL. Emergency contacts have been notified.`,
          variant: "destructive"
        });
      } else if (severity !== 'Normal') {
        toast({
          title: "⚠️ Blood Sugar Alert", 
          description: `${severity}: ${value} mg/dL. Monitor closely.`,
          variant: "default"
        });
      }
    }
  };

  const handleCriticalReading = (type: string, value: string, severity: string) => {
    // This will be called by HealthAlerts component for webhook integration
    console.log(`Critical reading: ${type} - ${value} - ${severity}`);
  };

  const getCombinedChartData = (recordType: string) => {
    // Combine manual records and synced data
    const manualData = healthRecords
      .filter(record => record.record_type === recordType)
      .map(record => ({
        date: new Date(record.recorded_at).toLocaleDateString(),
        value: parseFloat(record.value),
        source: 'manual'
      }));

    const syncedDataFiltered = syncedData
      .filter(data => data.data_type === recordType)
      .map(data => ({
        date: new Date(data.recorded_at).toLocaleDateString(),
        value: data.value,
        source: 'synced'
      }));

    return [...manualData, ...syncedDataFiltered]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10); // Last 10 readings
  };

  const getLatestValue = (recordType: string) => {
    const manualLatest = healthRecords.find(record => record.record_type === recordType);
    const syncedLatest = syncedData.find(data => data.data_type === recordType);
    
    if (!manualLatest && !syncedLatest) return null;
    
    // Return the most recent between manual and synced
    const manualTime = manualLatest ? new Date(manualLatest.recorded_at).getTime() : 0;
    const syncedTime = syncedLatest ? new Date(syncedLatest.recorded_at).getTime() : 0;
    
    if (manualTime > syncedTime) {
      return manualLatest?.value;
    } else {
      return syncedLatest?.value.toString();
    }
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
          <h1 className="text-3xl font-bold tracking-tight text-primary">Health Tracker</h1>
          <p className="text-gray-500 mt-1">Monitor your vital signs and health metrics</p>
        </div>
        <Dialog open={isAddingRecord} onOpenChange={setIsAddingRecord}>
          <DialogTrigger asChild>
            <Button className="bg-accent hover:bg-accent/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Health Record</DialogTitle>
              <DialogDescription>Record a new health metric manually</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="metric">Metric Type</Label>
                <Select value={newRecord.record_type} onValueChange={(value) => {
                  const metric = metricTypes.find(m => m.value === value);
                  setNewRecord({...newRecord, record_type: value, unit: metric?.unit || ''});
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {metricTypes.map(metric => (
                      <SelectItem key={metric.value} value={metric.value}>
                        {metric.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="value">Value</Label>
                <div className="flex space-x-2">
                  <Input
                    id="value"
                    type="number"
                    value={newRecord.value}
                    onChange={(e) => setNewRecord({...newRecord, value: e.target.value})}
                    placeholder="Enter value"
                    className="flex-1"
                  />
                  <div className="flex items-center px-3 border rounded-md bg-gray-50">
                    <span className="text-sm text-gray-500">{newRecord.unit}</span>
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({...newRecord, notes: e.target.value})}
                  placeholder="Any additional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddingRecord(false)}>Cancel</Button>
              <Button onClick={addHealthRecord} className="bg-accent hover:bg-accent/90 text-white">Add Record</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sync">
            <Smartphone className="w-4 h-4 mr-2" />
            Device Sync
          </TabsTrigger>
          <TabsTrigger value="doctor">
            <UserCheck className="w-4 h-4 mr-2" />
            Doctor Info
          </TabsTrigger>
          <TabsTrigger value="alerts">
            <AlertTriangle className="w-4 h-4 mr-2" />
            Alerts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metricTypes.map((metric) => {
              const Icon = metric.icon;
              const latestValue = getLatestValue(metric.value);
              
              return (
                <Card key={metric.value} className="hover:shadow-lg transition-all duration-300 border border-accent/10 hover:border-accent/20">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 bg-gradient-to-br from-accent to-accent/80 rounded-lg flex items-center justify-center">
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <TrendingUp className="h-4 w-4 text-accent" />
                    </div>
                    <CardTitle className="text-sm font-medium text-gray-600">{metric.label}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">
                      {latestValue ? `${latestValue} ${metric.unit}` : 'No data'}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metricTypes.map((metric) => {
              const chartData = getCombinedChartData(metric.value);
              
              if (chartData.length === 0) return null;
              
              return (
                <Card key={`chart-${metric.value}`} className="hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <CardTitle className="text-lg text-primary">{metric.label} Trend</CardTitle>
                    <CardDescription>Last 10 readings (manual + synced)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#efb673" 
                          strokeWidth={2}
                          dot={{ fill: '#efb673' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="sync">
          <HealthDataSync />
        </TabsContent>

        <TabsContent value="doctor">
          <DoctorProfile />
        </TabsContent>

        <TabsContent value="alerts">
          <HealthAlerts onCriticalReading={handleCriticalReading} />
        </TabsContent>
      </Tabs>

      {healthRecords.length === 0 && syncedData.length === 0 && (
        <div className="text-center py-12">
          <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No health data yet</h3>
          <p className="text-gray-500 mb-6">Start tracking your health metrics manually or connect your devices</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => setIsAddingRecord(true)} className="bg-accent hover:bg-accent/90 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Add First Record
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthTracker;
