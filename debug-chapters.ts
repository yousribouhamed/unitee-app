
import { createClient } from '@supabase/supabase-js';

// Hardcoded for debug purposes, taken from previous context/env
const supabaseUrl = 'https://peivwxqpbjoekruqjeys.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugChapters() {
    console.log('Fetching chapters...');

    // 1. Fetch all without filtering
    const { data: allChapters, error: error1 } = await supabase
        .from('chapters')
        .select('*');

    if (error1) {
        console.error('Error fetching all chapters:', error1);
    } else {
        console.log(`Found ${allChapters?.length} total chapters.`);
        if (allChapters && allChapters.length > 0) {
            console.log('Sample chapter:', allChapters[0]);
        }
    }

    // 2. Fetch with filter used in app
    const { data: visibleChapters, error: error2 } = await supabase
        .from('chapters')
        .select('*')
        .neq('visible', false)
        .order('created_at', { ascending: false });

    if (error2) {
        console.error('Error fetching visible chapters:', error2);
    } else {
        console.log(`Found ${visibleChapters?.length} visible chapters.`);
    }
}

debugChapters();
