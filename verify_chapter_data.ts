
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

// Use values from .env or hardcode if needed (but prefer env)
const supabaseUrl = 'https://peivwxqpbjoekruqjeys.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkChapters() {
    console.log('Checking chapters...');

    const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching chapters:', error);
        return;
    }

    console.log(`Found ${data.length} chapters.`);

    data.forEach((ch, index) => {
        console.log(`\nChapter ${index + 1}:`);
        console.log(`ID: ${ch.id}`);
        console.log(`Name (name): ${ch.name}`);
        console.log(`Chapter Name (chapter_name): ${ch.chapter_name}`);
        console.log(`Cover Image: ${ch.cover_image}`); // Check this column specifically
        console.log(`Image: ${ch.image}`);
        console.log(`Image URL: ${ch.image_url}`);

        // Check if any other image field is used
        const keys = Object.keys(ch).filter(k => k.toLowerCase().includes('image'));
        console.log('Image-related columns:', keys);
    });
}

checkChapters();
