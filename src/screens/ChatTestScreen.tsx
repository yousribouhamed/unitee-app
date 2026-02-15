import React, { useState, useEffect } from 'react';
import { View, Text, Button, TextInput, ScrollView, StyleSheet } from 'react-native';
import { supabase } from '../../App'; // Adjust path to your supabase client

export default function ChatTestScreen() {
  const [results, setResults] = useState<string[]>([]);
  const [userId2, setUserId2] = useState('');
  const [conversationId, setConversationId] = useState('');
  const [message, setMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Get current user on mount
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCurrentUser(user);
      log(`Current user: ${user?.id}`);
    });
  }, []);

  const log = (msg: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${msg}`]);
  };

  const testGetConversations = async () => {
    setIsLoading(true);
    try {
      log('📋 Testing get_conversations...');
      const { data, error } = await supabase.functions.invoke('messages', {
        body: { action: 'get_conversations' }
      });
      if (error) throw error;
      log(`✅ Success! Found ${data.conversations?.length || 0} conversations`);
      if (data.conversations?.length > 0) {
        log(`   First conv: ${data.conversations[0].display_name}`);
      }
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
      if (e.message.includes('token')) {
        log('   💡 Try logging out and back in');
      }
    }
    setIsLoading(false);
  };

  const testCreatePrivateChat = async () => {
    if (!userId2) {
      log('❌ Please enter user_id_2');
      return;
    }
    setIsLoading(true);
    try {
      log(`💬 Creating private chat with ${userId2}...`);
      const { data, error } = await supabase.functions.invoke('private-chat', {
        body: { action: 'get_or_create', user_id_2: userId2 }
      });
      if (error) throw error;
      log(`✅ Created! ID: ${data.conversation_id}`);
      log(`   Is new: ${data.is_new}`);
      setConversationId(data.conversation_id);
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    }
    setIsLoading(false);
  };

  const testSendMessage = async () => {
    if (!conversationId || !message) {
      log('❌ Please enter conversation_id and message');
      return;
    }
    setIsLoading(true);
    try {
      log('📤 Sending message...');
      const { data, error } = await supabase.functions.invoke('messages', {
        body: {
          action: 'send',
          conversation_id: conversationId,
          content: message,
          message_type: 'text'
        }
      });
      if (error) throw error;
      log(`✅ Sent! Message ID: ${data.message_id}`);
      setMessage('');
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    }
    setIsLoading(false);
  };

  const testGetMessages = async () => {
    if (!conversationId) {
      log('❌ Please enter conversation_id');
      return;
    }
    setIsLoading(true);
    try {
      log('📥 Getting messages...');
      const { data, error } = await supabase.functions.invoke('messages', {
        body: {
          action: 'get_messages',
          conversation_id: conversationId,
          limit: 20
        }
      });
      if (error) throw error;
      log(`✅ Got ${data.messages?.length || 0} messages`);
      if (data.messages?.length > 0) {
        log(`   Latest: "${data.messages[0].content?.substring(0, 50)}..."`);
      }
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    }
    setIsLoading(false);
  };

  const testSetTyping = async () => {
    if (!conversationId) {
      log('❌ Please enter conversation_id');
      return;
    }
    setIsLoading(true);
    try {
      log('⌨️ Setting typing...');
      const { data, error } = await supabase.functions.invoke('presence', {
        body: { action: 'set_typing', conversation_id: conversationId }
      });
      if (error) throw error;
      log('✅ Typing indicator set (expires in 10s)');
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    }
    setIsLoading(false);
  };

  const testCreateGroup = async () => {
    if (!userId2) {
      log('❌ Please enter at least one member user_id');
      return;
    }
    setIsLoading(true);
    try {
      log('👥 Creating group chat...');
      const { data, error } = await supabase.functions.invoke('group-chat', {
        body: {
          action: 'create_group',
          group_name: 'Test Group',
          group_description: 'Testing chat backend',
          member_ids: [userId2]
        }
      });
      if (error) throw error;
      log(`✅ Group created! ID: ${data.group_id}`);
      setConversationId(data.group_id);
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    }
    setIsLoading(false);
  };

  const copyToken = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    if (token) {
      log(`📋 Token (first 50 chars): ${token.substring(0, 50)}...`);
      console.log('FULL TOKEN:', token);
    } else {
      log('❌ No token found - user not logged in');
    }
  };

  const clearLogs = () => setResults([]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🧪 Chat Backend Test</Text>
      
      {currentUser && (
        <Text style={styles.userInfo}>Logged in as: {currentUser.id?.slice(0, 8)}...</Text>
      )}

      <View style={styles.buttonRow}>
        <Button title="Copy Token" onPress={copyToken} />
        <Button title="Clear Logs" onPress={clearLogs} />
      </View>

      <View style={styles.section}>
        <Button 
          title="1. Get My Conversations" 
          onPress={testGetConversations}
          disabled={isLoading}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Other User ID (UUID):</Text>
        <TextInput
          style={styles.input}
          placeholder="Paste user UUID here"
          value={userId2}
          onChangeText={setUserId2}
          autoCapitalize="none"
        />
        <View style={styles.buttonRow}>
          <Button 
            title="2. Create Private Chat" 
            onPress={testCreatePrivateChat}
            disabled={isLoading}
          />
          <Button 
            title="Create Group" 
            onPress={testCreateGroup}
            disabled={isLoading}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Conversation ID:</Text>
        <TextInput
          style={styles.input}
          placeholder="Paste conversation ID here"
          value={conversationId}
          onChangeText={setConversationId}
          autoCapitalize="none"
        />
        <View style={styles.buttonRow}>
          <Button 
            title="3. Get Messages" 
            onPress={testGetMessages}
            disabled={isLoading}
          />
          <Button 
            title="Set Typing" 
            onPress={testSetTyping}
            disabled={isLoading}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Message:</Text>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={message}
          onChangeText={setMessage}
        />
        <Button 
          title="4. Send Message" 
          onPress={testSendMessage}
          disabled={isLoading}
        />
      </View>

      <View style={styles.logs}>
        <Text style={styles.logTitle}>📋 Test Results:</Text>
        {results.length === 0 && <Text style={styles.emptyLog}>No tests run yet...</Text>}
        {results.map((r, i) => (
          <Text key={i} style={[styles.log, r.includes('❌') && styles.errorLog]}>
            {r}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#fff' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 10 
  },
  userInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 15
  },
  section: { 
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
    fontSize: 14
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between'
  },
  logs: { 
    marginTop: 20, 
    padding: 15, 
    backgroundColor: '#1e1e1e', 
    borderRadius: 8,
    minHeight: 200
  },
  logTitle: { 
    fontWeight: 'bold', 
    marginBottom: 10,
    color: '#fff'
  },
  emptyLog: {
    color: '#888',
    fontStyle: 'italic'
  },
  log: { 
    fontSize: 12, 
    marginBottom: 5, 
    fontFamily: 'monospace',
    color: '#4caf50'
  },
  errorLog: {
    color: '#f44336'
  }
});
