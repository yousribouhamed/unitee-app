# Debug Guide: Chapters Not Appearing in App

## Quick Diagnostic Steps

### Step 1: Verify Website is Using the SAME Supabase Database

**This is the #1 cause of this issue!** The website must insert chapters into the SAME Supabase project as the app.

**App's Supabase URL:** `https://peivwxqpbjoekruqjeys.supabase.co`

**Check your website's environment variables:**
```bash
# On the website codebase, check:
NEXT_PUBLIC_SUPABASE_URL=https://peivwxqpbjoekruqjeys.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

If the website is using a different Supabase URL, the chapters will never appear in the app!

---

### Step 2: Run Database Diagnostics

Go to your Supabase Dashboard → SQL Editor → New Query, and run:

```sql
-- Check chapters table structure and data
SELECT 
    'Total chapters' as check_type,
    COUNT(*)::text as result
FROM chapters

UNION ALL

SELECT 
    'Chapters with visible=true' as check_type,
    COUNT(*)::text
FROM chapters 
WHERE visible = true

UNION ALL

SELECT 
    'Chapters with visible=false' as check_type,
    COUNT(*)::text
FROM chapters 
WHERE visible = false

UNION ALL

SELECT 
    'Chapters with visible=NULL' as check_type,
    COUNT(*)::text
FROM chapters 
WHERE visible IS NULL;
```

**Expected Result:**
- Total chapters: Should be > 0
- Chapters with visible=true or NULL: Should include your new chapter

---

### Step 3: Check Column Names Match

Run this in Supabase SQL Editor:

```sql
-- Check columns in chapters table
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'chapters' 
AND table_schema = 'public'
ORDER BY ordinal_position;
```

**Required columns:**
- `id` (uuid)
- `name` or `chapter_name` (text)
- `visible` (boolean, defaults to true)

**The website must insert using the correct column names.**

---

### Step 4: Check RLS Policies

Run this in Supabase SQL Editor:

```sql
-- Check RLS is enabled and policies exist
SELECT 
    tablename,
    rowsecurity,
    (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'chapters') as policy_count
FROM pg_tables
WHERE tablename = 'chapters' AND schemaname = 'public';
```

**Expected:**
- `rowsecurity`: true
- `policy_count`: >= 1

---

### Step 5: Check Realtime is Enabled

Run this in Supabase SQL Editor:

```sql
-- Check if chapters is in realtime publication
SELECT pubname, tablename
FROM pg_publication_tables
WHERE tablename = 'chapters';
```

**Expected:** Should return `supabase_realtime, chapters`

If not, run:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.chapters;
```

---

### Step 6: Test Insert from SQL Editor

Try inserting a test chapter directly:

```sql
-- Insert a test chapter
INSERT INTO chapters (
    name,
    chapter_name,
    description,
    city,
    country,
    visible,
    is_main,
    cover_image
) VALUES (
    'Test Chapter from SQL',
    'Test Chapter from SQL',
    'This is a test chapter inserted directly',
    'Test City',
    'Test Country',
    true,
    false,
    'https://via.placeholder.com/300'
)
RETURNING *;
```

**Then check if it appears in the app immediately.**

---

### Step 7: Check Website Insert Code

On your website codebase, find where chapters are inserted and verify:

```javascript
// ❌ WRONG - Wrong Supabase client
const { data, error } = await websiteSupabase
  .from('chapters')
  .insert({
    name: 'New Chapter',
    // ...
  });

// ✅ CORRECT - Must use the SAME Supabase as the app
const { data, error } = await supabase
  .from('chapters')
  .insert({
    name: 'New Chapter',
    chapter_name: 'New Chapter',  // Include both for compatibility
    description: 'Chapter description',
    city: 'City Name',
    country: 'Country Name',
    visible: true,  // IMPORTANT: Must be true to show in app
    is_main: false,
    cover_image: 'https://...'
  });
```

---

## Common Issues and Fixes

### Issue 1: Website Uses Different Database
**Symptom:** Chapters appear in website admin but not in app database.
**Fix:** Update website to use the same `EXPO_PUBLIC_SUPABASE_URL` as the app.

### Issue 2: Missing `visible` Column
**Symptom:** App shows 0 chapters even though they exist.
**Fix:** Run in SQL Editor:
```sql
ALTER TABLE public.chapters ADD COLUMN IF NOT EXISTS visible BOOLEAN DEFAULT true;
UPDATE chapters SET visible = true WHERE visible IS NULL;
```

### Issue 3: RLS Blocking Reads
**Symptom:** App cannot fetch chapters, error in console.
**Fix:** Run in SQL Editor:
```sql
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read access" ON public.chapters;
CREATE POLICY "Allow public read access"
ON public.chapters
FOR SELECT
TO anon, authenticated
USING (true);
```

### Issue 4: Realtime Not Enabled
**Symptom:** Chapters appear after app refresh but not immediately.
**Fix:** Run in SQL Editor:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE public.chapters;
```

### Issue 5: Column Name Mismatch
**Symptom:** Chapters appear but names are blank.
**Fix:** The website must set both `name` AND `chapter_name` columns, or the app code needs updating.

---

## Verification Checklist

- [ ] Website uses `https://peivwxqpbjoekruqjeys.supabase.co`
- [ ] Website's Supabase Anon Key matches the app's
- [ ] Chapters table exists in database
- [ ] `visible` column exists and is `true` for new chapters
- [ ] RLS is enabled with a public read policy
- [ ] Realtime is enabled for chapters table
- [ ] Website inserts with correct column names (`name` or `chapter_name`)

---

## Need More Help?

Run the diagnostic script in Supabase SQL Editor:
1. Copy the contents of `check_chapters_database.sql`
2. Paste into Supabase Dashboard → SQL Editor
3. Run and share the results
