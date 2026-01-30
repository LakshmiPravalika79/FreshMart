# Gemini API Integration Setup

1. Go to https://aistudio.google.com/app/apikey and create a Gemini API key.
2. In your backend `.env` file, add:
   GEMINI_API_KEY=your-gemini-api-key-here
3. Install node-fetch if not already:
   npm install node-fetch@2
4. Restart your backend server after updating the .env file.

Your AI assistant and (soon) recommendations/bundle endpoints will use Gemini for GenAI responses.
