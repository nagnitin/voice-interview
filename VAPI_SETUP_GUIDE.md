# Vapi API Key Setup Guide

## Current Issue
The current API key `403b339f-18f7-4a6c-b958-6cc710661d5d` is returning:
```
"Invalid Key. Hot tip, you may be using the private key instead of the public key, or vice versa."
```

## How to Get the Correct Vapi API Key

### 1. Log into Vapi Dashboard
- Go to [https://dashboard.vapi.ai](https://dashboard.vapi.ai)
- Sign in to your account

### 2. Navigate to API Keys Section
- Look for "API Keys", "Provider Keys", or "Authentication" section
- You should see options for both Public and Private keys

### 3. Get the Correct Key Type
For our use case (creating assistants and making calls), you likely need:
- **Private Key**: For server-side operations (creating assistants, managing calls)
- **Public Key**: For client-side operations (making calls from browser)

### 4. Copy the Correct Key
- Copy the key that matches your use case
- The key should look similar to the current one but may be different

### 5. Update Environment Variables
Replace the current key in `.env.local`:
```env
# Replace with your correct Vapi API key
VAPI_API_KEY=your-correct-vapi-api-key
NEXT_PUBLIC_VAPI_API_KEY=your-correct-vapi-api-key
```

### 6. Test the Key
You can test if the key works by running:
```bash
curl -H "Authorization: Bearer YOUR_NEW_API_KEY" https://api.vapi.ai/assistant
```

If it returns a successful response (not 401), then the key is correct.

## Alternative: Check Key Permissions
If you have the correct key type but it's still not working:
1. Check if the key has the right permissions in the Vapi dashboard
2. Make sure the key is not expired
3. Verify that your account has access to the assistant creation features

## Once You Have the Correct Key
1. Update the `.env.local` file with the new key
2. Restart the development server: `npm run dev`
3. The voice agent will automatically start working with the real Vapi API

## Current Demo Mode
Until you get the correct API key, the application is running in demo mode with:
- Realistic voice conversation simulation
- Intelligent AI responses
- Full interview setup and conducting workflow
- Interactive demo buttons for testing

The demo mode provides the complete user experience while you resolve the API key issue.
