/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    VAPI_API_KEY: process.env.VAPI_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  },
}

module.exports = nextConfig
