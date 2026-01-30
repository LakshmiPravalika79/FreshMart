// Gemini API integration helper
import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + GEMINI_API_KEY;

export async function geminiChat(prompt) {
  const body = {
    contents: [{ parts: [{ text: prompt }] }]
  };
  console.log('Gemini API URL:', GEMINI_API_URL);
  const res = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error('Gemini API error: ' + err);
  }
  const data = await res.json();
  // Extract the text response
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}
