
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Plus, TrendingUp, Heart, Thermometer, Weight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface HealthRecord {
  id: string;
  metric_type: string;
  value: number;
  unit: string;
  recorded_at: string;
  notes?: string;
}

const HealthTracker = () => {
  const { user } = useAuth();
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingRecord, setIsAddingRecord] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('blood_pressure');
  const [newRecord, setNewRecord] = useState({
    metric_type: 'blood_pressure',
    value: '',
    unit: 'mmHg',
    notes: ''
  });

  const metricTypes = [
    { value: 'blood_pressure', label: 'Blood Pressure', unit: 'mmHg', icon: Heart },
    { value: 'weight', label: 'Weight', unit: 'lbs', icon: Weight },
    { value: 'temperature', label: 'Temperature', unit: '°F', icon: Thermometer },
    { value: 'heart_rate', label: 'Heart Rate', unit: 'bpm', icon: Activity },
  ];

  useEffect(() => {
    fetchHealthRecords();
  }, [user]);

  const fetchHealthRecords = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('health_records')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false });

      if (error) throw error;
      setHealthRecords(data || []);
    } catch (error) {
      console.error('Error fetching health records:', error);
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
          metric_type: newRecord.metric_type,
          value: parseFloat(newRecord.value),
          unit: newRecord.unit,
          notes: newRecord.notes,
          recorded_at: new Date().toISOString()
        }]);

      if (error) throw error;
      
      setNewRecord({
        metric_type: 'blood_pressure',
        value: '',
        unit: 'mmHg',
        notes: ''
      });
      setIsAddingRecord(false);
      fetchHealthRecords();
    } catch (error) {
      console.error('Error adding health record:', error);
    }
  };

  const getChartData = (metricType: string) => {
    return healthRecords
      .filter(record => record.metric_type === metricType)
      .slice(0, 10)
      .reverse()
      .map(record => ({
        date: new Date(record.recorded_at).toLocaleDateString(),
        value: record.value
      }));
  };

  const getLatestValue = (metricType: string) => {
    const latest = healthRecords.find(record => record.metric_type === metricType);
    return latest ? latest.value : null;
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
              <DialogDescription>Record a new health metric</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="metric">Metric Type</Label>
                <Select value={newRecord.metric_type} onValueChange={(value) => {
                  const metric = metricTypes.find(m => m.value === value);
                  setNewRecord({...newRecord, metric_type: value, unit: metric?.unit || ''});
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
          const chartData = getChartData(metric.value);
          
          if (chartData.length === 0) return null;
          
          return (
            <Card key={`chart-${metric.value}`} className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-lg text-primary">{metric.label} Trend</CardTitle>
                <CardDescription>Last 10 readings</CardDescription>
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

      {healthRecords.length === 0 && (
        <div className="text-center py-12">
          <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No health records yet</h3>
          <p className="text-gray-500 mb-6">Start tracking your health metrics today</p>
          <Button onClick={() => setIsAddingRecord(true)} className="bg-accent hover:bg-accent/90 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add First Record
          </Button>
        </div>
      )}
    </div>
  );
};

export default HealthTracker;
