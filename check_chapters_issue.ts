/**
 * Diagnostic script to check chapters table issues
 * Run this in your terminal with: npx ts-node check_chapters_issue.ts
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://peivwxqpbjoekruqjeys.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function diagnoseChapters() {
  console.log('=== DIAGNOSING CHAPTERS ISSUE ===\n');
  
  // 1. Check if we can connect to Supabase
  console.log('1. Testing Supabase connection...');
  const { data: healthCheck, error: healthError } = await supabase.from('chapters').select('count', { count: 'exact', head: true });
  if (healthError) {
    console.error('   ❌ Connection failed:', healthError.message);
    return;
  }
  console.log('   ✅ Connected to Supabase');
  
  // 2. Get all chapters (no filter)
  console.log('\n2. Fetching ALL chapters (no filter)...');
  const { data: allChapters, error: allError } = await supabase
    .from('chapters')
    .select('*');
    
  if (allError) {
    console.error('   ❌ Error:', allError.message);
  } else {
    console.log(`   ✅ Found ${allChapters?.length || 0} total chapters`);
    if (allChapters && allChapters.length > 0) {
      console.log('\n   First chapter data:');
      console.log('   ', JSON.stringify(allChapters[0], null, 2));
    }
  }
  
  // 3. Get chapters with visible != false (what the app uses)
  console.log('\n3. Fetching chapters with visible != false (app filter)...');
  const { data: visibleChapters, error: visibleError } = await supabase
    .from('chapters')
    .select('*')
    .neq('visible', false)
    .order('name', { ascending: true });
    
  if (visibleError) {
    console.error('   ❌ Error:', visibleError.message);
    if (visibleError.message.includes('column')) {
      console.error('   💡 The "visible" column does not exist!');
    }
  } else {
    console.log(`   ✅ Found ${visibleChapters?.length || 0} visible chapters`);
  }
  
  // 4. Check column names
  console.log('\n4. Checking chapters table columns...');
  const { data: columns, error: colError } = await supabase
    .rpc('get_chapter_columns');
    
  if (colError) {
    console.log('   ⚠️  Could not get columns via RPC (this is expected if the function does not exist)');
    // Try to infer from data
    if (allChapters && allChapters.length > 0) {
      console.log('   Columns from first chapter:', Object.keys(allChapters[0]).join(', '));
    }
  }
  
  // 5. Check realtime is enabled
  console.log('\n5. Checking if realtime is enabled for chapters...');
  try {
    const channel = supabase.channel('test-chapters');
    console.log('   ✅ Can create realtime channel');
    supabase.removeChannel(channel);
  } catch (e) {
    console.error('   ❌ Realtime error:', e);
  }
  
  console.log('\n=== SUMMARY ===');
  console.log(`Total chapters: ${allChapters?.length || 0}`);
  console.log(`Visible chapters: ${visibleChapters?.length || 0}`);
  
  if ((allChapters?.length || 0) === 0) {
    console.log('\n⚠️  No chapters found in the database!');
    console.log('   The website might be inserting into a different database.');
  }
  
  if ((visibleChapters?.length || 0) < (allChapters?.length || 0)) {
    console.log('\n⚠️  Some chapters are hidden due to the "visible" filter.');
    console.log('   Chapters with visible=false are being filtered out.');
  }
}

diagnoseChapters().catch(console.error);
