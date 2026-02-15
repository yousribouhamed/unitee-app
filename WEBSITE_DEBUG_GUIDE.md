# Debug Website Chapter Creation

## Step 1: Add Logging to Your Website

Find your chapter creation code on the website and add console.log:

```javascript
// BEFORE the supabase insert, log what you're sending
console.log('Form data:', {
  city: formData.city,
  country: formData.country,
  chapterName: formData.chapterName
});

const { data, error } = await supabase
  .from('chapters')
  .insert({
    name: formData.chapterName,
    chapter_name: formData.chapterName,
    city: formData.city,
    country: formData.country,
    // ... other fields
  });

// AFTER the insert, log the result
console.log('Insert result:', data);
console.log('Insert error:', error);
```

## Step 2: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Create a new chapter
4. Look for the logged output

**What you should see:**
```
Form data: {city: "New York", country: "USA", chapterName: "NYC Chapter"}
Insert result: [{id: "...", city: "New York", country: "USA", ...}]
```

**If you see this, the problem is fixed!**

**If you see this:**
```
Form data: {city: undefined, country: undefined, chapterName: "NYC Chapter"}
```
Then your form fields are not correctly bound to `formData.city` and `formData.country`.

## Step 3: Common Website Issues

### Issue A: Form field names don't match
```javascript
// ❌ WRONG - Using different property names
const formData = {
  chapterName: 'NYC Chapter',
  chapterCity: 'New York',      // Wrong name!
  chapterCountry: 'USA'         // Wrong name!
};

// ✅ CORRECT
const formData = {
  chapterName: 'NYC Chapter',
  city: 'New York',             // Must be 'city'
  country: 'USA'                // Must be 'country'
};
```

### Issue B: Not including in insert
```javascript
// ❌ WRONG - Missing city/country
await supabase.from('chapters').insert({
  name: formData.chapterName,
  chapter_name: formData.chapterName
  // city and country are missing!
});

// ✅ CORRECT
await supabase.from('chapters').insert({
  name: formData.chapterName,
  chapter_name: formData.chapterName,
  city: formData.city,           // INCLUDED
  country: formData.country      // INCLUDED
});
```

### Issue C: Using wrong Supabase client
```javascript
// ❌ WRONG - Different Supabase instance
import { createClient } from '@supabase/supabase-js';
const wrongSupabase = createClient('different-url', 'different-key');

// ✅ CORRECT - Use the SAME Supabase as the app
const supabase = createClient(
  'https://peivwxqpbjoekruqjeys.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8'
);
```

## Step 4: Working Example

Here's a complete working example for your website:

```javascript
import { createClient } from '@supabase/supabase-js';

// Use the SAME Supabase as the mobile app
const supabase = createClient(
  'https://peivwxqpbjoekruqjeys.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaXZ3eHFwYmpvZWtydXFqZXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1OTIxMDQsImV4cCI6MjA4NTE2ODEwNH0.7v9R6VE4DpXt1lLDZoKKbdIAzQTewJ7QAEMMk6it8-8'
);

async function createChapter(formData) {
  // Log what we're about to send
  console.log('Creating chapter with:', formData);
  
  const chapterData = {
    name: formData.name,
    chapter_name: formData.name,
    city: formData.city,              // Make sure this exists!
    country: formData.country,        // Make sure this exists!
    description: formData.description || '',
    cover_image: formData.coverImage || '',
    visible: true,
    is_main: false,
    team_member_count: 0
  };
  
  console.log('Sending to Supabase:', chapterData);
  
  const { data, error } = await supabase
    .from('chapters')
    .insert(chapterData)
    .select();
  
  if (error) {
    console.error('Error creating chapter:', error);
    return { success: false, error };
  }
  
  console.log('Chapter created:', data);
  console.log('City saved:', data[0]?.city);
  console.log('Country saved:', data[0]?.country);
  
  return { success: true, data };
}

// Usage
const result = await createChapter({
  name: 'Dubai Chapter',
  city: 'Dubai',
  country: 'UAE',
  description: 'A chapter in Dubai'
});
```

## Step 5: Verify in Database

After creating a chapter, run this in Supabase SQL Editor:

```sql
SELECT 
    id,
    chapter_name,
    city,
    country,
    created_at
FROM chapters
ORDER BY created_at DESC
LIMIT 1;
```

If city and country are still NULL, the website is NOT sending them.

## Need More Help?

Share your website's chapter creation code (the part that calls `supabase.from('chapters').insert()`) and I can tell you exactly what's wrong.
