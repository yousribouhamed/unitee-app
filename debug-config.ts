
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://peivwxqpbjoekruqjeys.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function parseColorMap(raw: unknown): Record<string, unknown> {
    if (!raw) return {};
    if (typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
    if (typeof raw !== 'string') return {};

    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return parsed as Record<string, unknown>;
        }
    } catch {
        return {};
    }

    return {};
}

function deepFindString(
    input: unknown,
    targetKeys: string[],
    depth = 0
): string | null {
    if (depth > 8 || !input || typeof input !== 'object') return null;

    const targetSet = new Set(targetKeys);
    const record = input as Record<string, unknown>;

    for (const [key, value] of Object.entries(record)) {
        if (targetSet.has(key) && typeof value === 'string' && value.trim().length > 0) {
            return value.trim();
        }
    }

    for (const value of Object.values(record)) {
        if (value && typeof value === 'object') {
            const nested = deepFindString(value, targetKeys, depth + 1);
            if (nested) return nested;
        } else if (typeof value === 'string' && value.trim().startsWith('{')) {
            const parsed = parseColorMap(value);
            const nested = deepFindString(parsed, targetKeys, depth + 1);
            if (nested) return nested;
        }
    }

    return null;
}

async function debugConfig() {
    console.log('--- DEBUGGING LOGIC SIMULATION ---');
    try {
        const { data: profileData, error } = await supabase
            .from('business_profiles')
            .select('*')
            .order('updated_at', { ascending: false })
            .limit(1)
            .single();

        if (error) {
            console.error('Error fetching config:', error);
            return;
        }

        if (profileData) {
            console.log('Profile Data Found');
            const parsedColors = parseColorMap(profileData.colors);
            console.log('Parsed Colors Keys:', Object.keys(parsedColors));
            console.log('Direct Check (get_started_logo):', parsedColors.get_started_logo);

            const found = deepFindString(parsedColors, ['getStartedLogo', 'get_started_logo']);
            console.log('Deep Find Result:', found);
        }

    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

debugConfig();
