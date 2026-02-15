// Chat Backend Test Script
// Run with: node test-chat.js

const SUPABASE_URL = 'https://peivwxqpbjoekruqjeys.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

// Replace with actual values after login
const JWT_TOKEN = process.env.JWT_TOKEN || 'YOUR_JWT_TOKEN_HERE';

async function testChat() {
  console.log('🧪 Testing Chat Backend...\n');
  
  const headers = {
    'Authorization': `Bearer ${JWT_TOKEN}`,
    'Content-Type': 'application/json'
  };

  // Test 1: Get Conversations
  console.log('📋 Test 1: Get Conversations');
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action: 'get_conversations' })
    });
    const data = await res.json();
    console.log('✅ Result:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.log('❌ Error:', e.message);
  }
  console.log('');

  // Test 2: Send Message (if you have a conversation_id)
  // Uncomment and add conversation_id:
  /*
  console.log('💬 Test 2: Send Message');
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'send',
        conversation_id: 'YOUR_CONVERSATION_ID',
        content: 'Hello World!',
        message_type: 'text'
      })
    });
    const data = await res.json();
    console.log('✅ Result:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.log('❌ Error:', e.message);
  }
  */
}

testChat();
