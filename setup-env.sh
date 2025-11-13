#!/bin/bash

# Create .env.local file with API keys
cat > .env.local << EOF
# Simple Authentication
# No external services required for basic functionality

# Vapi Configuration
VAPI_API_KEY=403b339f-18f7-4a6c-b958-6cc710661d5d
NEXT_PUBLIC_VAPI_API_KEY=403b339f-18f7-4a6c-b958-6cc710661d5d

# Gemini AI Configuration
GEMINI_API_KEY=AIzaSyBkkDMj2yGmpqZrW31YEi4lVIbSMBMrjSA

# Next.js Configuration
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
EOF

echo "✅ Environment file created with your API keys!"
echo "🚀 You can now run 'npm run dev' to start the application"