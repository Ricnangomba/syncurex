import fetch from 'node-fetch';

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || 'SK6cc1fa6cc6061bfb4e0a9b28373421c1';
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || 'bwfrVuYS5gXJfyAgWx9MDTrX47zwsrpr';
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || '+19786345219';

export const sendAlert = async ({ to, body }: { to: string; body: string }) => {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
  const params = new URLSearchParams();
  params.append('To', to);
  params.append('From', TWILIO_PHONE_NUMBER);
  params.append('Body', body);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });

  if (!response.ok) {
    throw new Error('Twilio SMS failed');
  }
  return response.json();
};