# Website to App Chapter Integration Guide

## Problem: City and Country are NULL

When you create a chapter on the website, the city and country fields are not being saved to the database.

## Solution

### Step 1: Verify Website API Call

Your website must use the **exact column names** from the database. Here's the correct insert code:

```javascript
// ✅ CORRECT - Using exact column names
const { data, error } = await supabase
  .from('chapters')
  .insert({
    // Required fields
    name: 'Chapter Name',           // or 'chapter_name'
    chapter_name: 'Chapter Name',   // Set both for compatibility
    
    // Location fields - MUST match these exact names
    city: 'New York',               // NOT 'City', 'chapter_city', etc.
    country: 'USA',                 // NOT 'Country', 'chapter_country', etc.
    
    // Optional fields
    description: 'Chapter description',
    cover_image: 'https://...',
    visible: true,                  // Must be true to show in app
    is_main: false,
    team_member_count: 0,
    follower_count: 0,
    match_count: 0
  });
```

### Step 2: Common Mistakes to Avoid

```javascript
// ❌ WRONG - Using wrong case
{
  City: 'New York',      // Should be 'city' (lowercase)
  Country: 'USA'         // Should be 'country' (lowercase)
}

// ❌ WRONG - Using prefixed names
{
  chapter_city: 'New York',
  chapter_country: 'USA'
}

// ❌ WRONG - Using different field names
{
  location_city: 'New York',
  location_country: 'USA'
}
```

### Step 3: Debug Your Website Insert

Add this logging to your website's chapter creation code:

```javascript
async function createChapter(chapterData) {
  console.log('Inserting chapter with data:', chapterData);
  
  const { data, error } = await supabase
    .from('chapters')
    .insert(chapterData)
    .select(); // Add .select() to return the inserted row
  
  if (error) {
    console.error('Insert error:', error);
  } else {
    console.log('Inserted chapter:', data);
    // Check if city/country are in the returned data
    console.log('City:', data[0]?.city);
    console.log('Country:', data[0]?.country);
  }
}
```

### Step 4: Run Diagnostics

Run this SQL in Supabase Dashboard to see the actual column names:

```sql
-- Show all columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'chapters' AND table_schema = 'public';

-- Show last inserted chapter
SELECT * FROM chapters ORDER BY created_at DESC LIMIT 1;
```

## Database Schema (for reference)

The chapters table expects these columns:

| Column | Type | Required |
|--------|------|----------|
| `id` | uuid | Auto-generated |
| `name` | text | Yes |
| `chapter_name` | text | Yes (app uses this) |
| `city` | text | No |
| `country` | text | No |
| `description` | text | No |
| `cover_image` | text | No |
| `visible` | boolean | Yes (default true) |
| `is_main` | boolean | No |
| `team_member_count` | integer | No |
| `follower_count` | integer | No |
| `match_count` | integer | No |
| `created_at` | timestamptz | Auto-generated |

## Quick Fix Test

Try inserting directly in Supabase SQL Editor:

```sql
INSERT INTO chapters (
  name,
  chapter_name,
  city,
  country,
  description,
  visible
) VALUES (
  'Test Chapter',
  'Test Chapter',
  'Test City',
  'Test Country',
  'Test description',
  true
)
RETURNING *;
```

If this works, then your website is using wrong field names.
