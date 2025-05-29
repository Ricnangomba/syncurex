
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
    const { action, source_type, source_name, user_id, auth_code } = await req.json();
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (action === 'connect') {
      // Generate OAuth URL based on source type
      let authUrl = '';
      
      switch (source_type) {
        case 'google_fit':
          const googleClientId = Deno.env.get('GOOGLE_CLIENT_ID');
          const redirectUri = `${Deno.env.get('SUPABASE_URL')}/functions/v1/health-data-auth`;
          const scopes = [
            'https://www.googleapis.com/auth/fitness.activity.read',
            'https://www.googleapis.com/auth/fitness.heart_rate.read',
            'https://www.googleapis.com/auth/fitness.sleep.read',
            'https://www.googleapis.com/auth/fitness.body.read'
          ].join(' ');
          
          authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
            `client_id=${googleClientId}&` +
            `redirect_uri=${encodeURIComponent(redirectUri)}&` +
            `scope=${encodeURIComponent(scopes)}&` +
            `response_type=code&` +
            `access_type=offline&` +
            `state=${user_id}_${source_type}`;
          break;
          
        case 'fitbit':
          const fitbitClientId = Deno.env.get('FITBIT_CLIENT_ID');
          const fitbitRedirectUri = `${Deno.env.get('SUPABASE_URL')}/functions/v1/health-data-auth`;
          const fitbitScopes = [
            'activity',
            'heartrate',
            'sleep',
            'weight'
          ].join('%20');
          
          authUrl = `https://www.fitbit.com/oauth2/authorize?` +
            `client_id=${fitbitClientId}&` +
            `redirect_uri=${encodeURIComponent(fitbitRedirectUri)}&` +
            `scope=${fitbitScopes}&` +
            `response_type=code&` +
            `state=${user_id}_${source_type}`;
          break;
          
        default:
          throw new Error(`Unsupported source type: ${source_type}`);
      }

      return new Response(
        JSON.stringify({ auth_url: authUrl }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200 
        }
      );
    }

    if (action === 'callback') {
      // Handle OAuth callback
      const url = new URL(req.url);
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');
      
      if (!code || !state) {
        throw new Error('Missing authorization code or state');
      }

      const [userId, sourceType] = state.split('_');
      
      // Exchange code for tokens
      let tokenData;
      
      switch (sourceType) {
        case 'google_fit':
          const googleResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              client_id: Deno.env.get('GOOGLE_CLIENT_ID') ?? '',
              client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET') ?? '',
              code,
              grant_type: 'authorization_code',
              redirect_uri: `${Deno.env.get('SUPABASE_URL')}/functions/v1/health-data-auth`
            })
          });
          tokenData = await googleResponse.json();
          break;
          
        case 'fitbit':
          const fitbitAuth = btoa(`${Deno.env.get('FITBIT_CLIENT_ID')}:${Deno.env.get('FITBIT_CLIENT_SECRET')}`);
          const fitbitResponse = await fetch('https://api.fitbit.com/oauth2/token', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/x-www-form-urlencoded',
              'Authorization': `Basic ${fitbitAuth}`
            },
            body: new URLSearchParams({
              code,
              grant_type: 'authorization_code',
              redirect_uri: `${Deno.env.get('SUPABASE_URL')}/functions/v1/health-data-auth`
            })
          });
          tokenData = await fitbitResponse.json();
          break;
      }

      if (tokenData.access_token) {
        // Store the connection in database
        const { error } = await supabase
          .from('health_data_sources')
          .upsert({
            user_id: userId,
            source_type: sourceType,
            source_name: sourceType === 'google_fit' ? 'Google Fit' : 'Fitbit',
            is_connected: true,
            access_token: tokenData.access_token,
            refresh_token: tokenData.refresh_token,
            token_expires_at: tokenData.expires_in ? 
              new Date(Date.now() + tokenData.expires_in * 1000).toISOString() : null
          });

        if (error) throw error;

        // Return success page that posts message to parent window
        return new Response(`
          <html>
            <body>
              <script>
                window.opener.postMessage({ type: 'HEALTH_AUTH_SUCCESS' }, '*');
                window.close();
              </script>
              <p>Authentication successful! You can close this window.</p>
            </body>
          </html>
        `, {
          headers: { 'Content-Type': 'text/html' }
        });
      }
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );

  } catch (error) {
    console.error('Error in health-data-auth:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
