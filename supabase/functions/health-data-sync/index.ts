
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { source_id, source_type } = await req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the data source details
    const { data: dataSource, error: sourceError } = await supabase
      .from('health_data_sources')
      .select('*')
      .eq('id', source_id)
      .single();

    if (sourceError || !dataSource) {
      throw new Error('Data source not found');
    }

    const lastSyncDate = dataSource.last_sync_at ? new Date(dataSource.last_sync_at) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
    const endDate = new Date();
    
    let healthData: any[] = [];

    switch (source_type) {
      case 'google_fit':
        healthData = await syncGoogleFitData(dataSource.access_token, lastSyncDate, endDate);
        break;
      case 'fitbit':
        healthData = await syncFitbitData(dataSource.access_token, lastSyncDate, endDate);
        break;
      default:
        throw new Error(`Sync not implemented for ${source_type}`);
    }

    // Store the synced data
    if (healthData.length > 0) {
      const { error: insertError } = await supabase
        .from('synced_health_data')
        .insert(healthData.map(item => ({
          user_id: dataSource.user_id,
          source_id: source_id,
          data_type: item.data_type,
          value: item.value,
          unit: item.unit,
          recorded_at: item.recorded_at,
          raw_data: item.raw_data
        })));

      if (insertError) throw insertError;
    }

    // Update last sync time
    const { error: updateError } = await supabase
      .from('health_data_sources')
      .update({ last_sync_at: new Date().toISOString() })
      .eq('id', source_id);

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({ 
        success: true, 
        synced_records: healthData.length,
        message: `Successfully synced ${healthData.length} health records`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );

  } catch (error) {
    console.error('Error in health-data-sync:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});

async function syncGoogleFitData(accessToken: string, startDate: Date, endDate: Date) {
  const healthData: any[] = [];
  
  const startTimeNanos = startDate.getTime() * 1000000;
  const endTimeNanos = endDate.getTime() * 1000000;
  
  // Sync different data types
  const dataTypes = [
    { type: 'com.google.step_count.delta', healthType: 'steps', unit: 'steps' },
    { type: 'com.google.heart_rate.bpm', healthType: 'heart_rate', unit: 'bpm' },
    { type: 'com.google.weight', healthType: 'weight', unit: 'kg' },
    { type: 'com.google.sleep.segment', healthType: 'sleep', unit: 'minutes' }
  ];

  for (const dataType of dataTypes) {
    try {
      const response = await fetch(
        `https://www.googleapis.com/fitness/v1/users/me/dataSources/derived:${dataType.type}:com.google.android.gms/datasets/${startTimeNanos}-${endTimeNanos}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        if (data.point && data.point.length > 0) {
          for (const point of data.point) {
            const value = point.value && point.value[0] ? point.value[0].fpVal || point.value[0].intVal : 0;
            const recordedAt = new Date(parseInt(point.startTimeNanos) / 1000000);
            
            healthData.push({
              data_type: dataType.healthType,
              value: value,
              unit: dataType.unit,
              recorded_at: recordedAt.toISOString(),
              raw_data: point
            });
          }
        }
      }
    } catch (error) {
      console.error(`Error syncing ${dataType.type}:`, error);
    }
  }

  return healthData;
}

async function syncFitbitData(accessToken: string, startDate: Date, endDate: Date) {
  const healthData: any[] = [];
  
  const startDateStr = startDate.toISOString().split('T')[0];
  const endDateStr = endDate.toISOString().split('T')[0];
  
  // Sync different data types
  const endpoints = [
    { url: `activities/steps/date/${startDateStr}/${endDateStr}.json`, type: 'steps', unit: 'steps' },
    { url: `activities/heart/date/${startDateStr}/${endDateStr}.json`, type: 'heart_rate', unit: 'bpm' },
    { url: `body/weight/date/${startDateStr}/${endDateStr}.json`, type: 'weight', unit: 'kg' },
    { url: `sleep/date/${startDateStr}/${endDateStr}.json`, type: 'sleep', unit: 'minutes' }
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(
        `https://api.fitbit.com/1/user/-/${endpoint.url}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // Process Fitbit data based on endpoint type
        if (endpoint.type === 'steps' && data['activities-steps']) {
          for (const item of data['activities-steps']) {
            healthData.push({
              data_type: 'steps',
              value: parseInt(item.value),
              unit: 'steps',
              recorded_at: new Date(item.dateTime).toISOString(),
              raw_data: item
            });
          }
        } else if (endpoint.type === 'heart_rate' && data['activities-heart']) {
          for (const item of data['activities-heart']) {
            if (item.value && item.value.restingHeartRate) {
              healthData.push({
                data_type: 'heart_rate',
                value: item.value.restingHeartRate,
                unit: 'bpm',
                recorded_at: new Date(item.dateTime).toISOString(),
                raw_data: item
              });
            }
          }
        }
        // Add similar processing for weight and sleep data
      }
    } catch (error) {
      console.error(`Error syncing ${endpoint.type}:`, error);
    }
  }

  return healthData;
}
