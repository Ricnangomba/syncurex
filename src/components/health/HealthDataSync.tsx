
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  Smartphone, 
  Watch, 
  Activity, 
  Heart, 
  Link2, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  Plus
} from 'lucide-react';

interface HealthDataSource {
  id: string;
  source_type: string;
  source_name: string;
  is_connected: boolean;
  last_sync_at: string | null;
}

const healthSources = [
  {
    type: 'google_fit',
    name: 'Google Fit',
    description: 'Sync steps, heart rate, and activity data',
    icon: Smartphone,
    color: 'text-blue-600'
  },
  {
    type: 'apple_health',
    name: 'Apple Health',
    description: 'Connect Apple Watch and iPhone health data',
    icon: Watch,
    color: 'text-gray-800'
  },
  {
    type: 'fitbit',
    name: 'Fitbit',
    description: 'Heart rate, sleep, and activity tracking',
    icon: Activity,
    color: 'text-green-600'
  },
  {
    type: 'garmin',
    name: 'Garmin',
    description: 'Advanced GPS and fitness tracking',
    icon: Watch,
    color: 'text-blue-800'
  },
  {
    type: 'samsung_health',
    name: 'Samsung Health',
    description: 'Comprehensive health and fitness data',
    icon: Heart,
    color: 'text-blue-500'
  }
];

const HealthDataSync = () => {
  const { user } = useAuth();
  const [dataSources, setDataSources] = useState<HealthDataSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  useEffect(() => {
    fetchDataSources();
  }, [user]);

  const fetchDataSources = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('health_data_sources')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setDataSources(data || []);
    } catch (error) {
      console.error('Error fetching data sources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const connectDataSource = async (sourceType: string, sourceName: string) => {
    if (!user) return;
    
    setIsConnecting(sourceType);
    try {
      // Call edge function to initiate OAuth flow
      const { data, error } = await supabase.functions.invoke('health-data-auth', {
        body: { 
          action: 'connect',
          source_type: sourceType,
          source_name: sourceName,
          user_id: user.id
        }
      });

      if (error) throw error;
      
      if (data?.auth_url) {
        // Open OAuth flow in new window
        window.open(data.auth_url, '_blank', 'width=500,height=600');
        
        // Listen for OAuth completion
        const messageHandler = (event: MessageEvent) => {
          if (event.data?.type === 'HEALTH_AUTH_SUCCESS') {
            fetchDataSources();
            window.removeEventListener('message', messageHandler);
          }
        };
        window.addEventListener('message', messageHandler);
      }
    } catch (error) {
      console.error('Error connecting data source:', error);
    } finally {
      setIsConnecting(null);
    }
  };

  const syncDataSource = async (sourceId: string, sourceType: string) => {
    setIsSyncing(sourceId);
    try {
      const { data, error } = await supabase.functions.invoke('health-data-sync', {
        body: { 
          source_id: sourceId,
          source_type: sourceType
        }
      });

      if (error) throw error;
      
      // Update last sync time
      await fetchDataSources();
    } catch (error) {
      console.error('Error syncing data:', error);
    } finally {
      setIsSyncing(null);
    }
  };

  const disconnectDataSource = async (sourceId: string) => {
    try {
      const { error } = await supabase
        .from('health_data_sources')
        .delete()
        .eq('id', sourceId);

      if (error) throw error;
      await fetchDataSources();
    } catch (error) {
      console.error('Error disconnecting data source:', error);
    }
  };

  const getConnectedSource = (sourceType: string) => {
    return dataSources.find(ds => ds.source_type === sourceType);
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
      <div>
        <h3 className="text-lg font-semibold text-primary mb-2">Connected Health Data Sources</h3>
        <p className="text-gray-600 text-sm">Sync your health data from various devices and platforms</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {healthSources.map((source) => {
          const Icon = source.icon;
          const connectedSource = getConnectedSource(source.type);
          const isConnected = !!connectedSource;
          
          return (
            <Card key={source.type} className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${source.color}`} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{source.name}</CardTitle>
                      {isConnected && (
                        <Badge variant="outline" className="text-xs mt-1">
                          <CheckCircle2 className="w-3 h-3 mr-1 text-green-600" />
                          Connected
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <CardDescription className="text-sm">{source.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {isConnected && connectedSource?.last_sync_at && (
                    <p className="text-xs text-gray-500">
                      Last sync: {new Date(connectedSource.last_sync_at).toLocaleDateString()}
                    </p>
                  )}
                  
                  <div className="flex space-x-2">
                    {isConnected ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => syncDataSource(connectedSource.id, source.type)}
                          disabled={isSyncing === connectedSource.id}
                          className="flex-1"
                        >
                          {isSyncing === connectedSource.id ? (
                            <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3 h-3 mr-1" />
                          )}
                          Sync
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="destructive">
                              Disconnect
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Disconnect {source.name}?</DialogTitle>
                              <DialogDescription>
                                This will remove the connection and stop syncing data from {source.name}. 
                                Previously synced data will remain in your account.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-end space-x-2 mt-4">
                              <Button variant="outline" size="sm">Cancel</Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => disconnectDataSource(connectedSource.id)}
                              >
                                Disconnect
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => connectDataSource(source.type, source.name)}
                        disabled={isConnecting === source.type}
                        className="w-full bg-primary hover:bg-primary/90"
                      >
                        {isConnecting === source.type ? (
                          <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                        ) : (
                          <Link2 className="w-3 h-3 mr-1" />
                        )}
                        Connect
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {dataSources.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sync Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dataSources.map((source) => (
                <div key={source.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">{source.source_name}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {source.last_sync_at 
                      ? `Last: ${new Date(source.last_sync_at).toLocaleDateString()}`
                      : 'Never synced'
                    }
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default HealthDataSync;
