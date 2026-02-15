
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://peivwxqpbjoekruqjeys.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const supabase = createClient(supabaseUrl, supabaseKey);

const sampleChapters = [
    {
        name: 'Tokyo Chapter',
        description: 'A growing network in the bustling metropolis.',
        member_count: 980,
        event_count: 4,
        // followers and matches removed
        cover_image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', // Tokyo image
        is_main: true,
        visible: true,
    },
    {
        name: 'New York Chapter',
        description: 'Connecting innovators in the Big Apple.',
        member_count: 1540,
        event_count: 8,
        cover_image: 'https://images.unsplash.com/photo-1496442226666-8d4a0e62e6e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', // NY image
        is_main: false,
        visible: true,
    }
];

async function seedChapters() {
    console.log('Seeding chapters...');

    for (const chapter of sampleChapters) {
        const { data, error } = await supabase
            .from('chapters')
            .insert(chapter)
            .select();

        if (error) {
            console.error(`Error inserting ${chapter.name}:`, error.message);
        } else {
            console.log(`Inserted ${chapter.name}`);
        }
    }
}

seedChapters();
