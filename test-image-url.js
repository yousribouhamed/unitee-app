/**
 * Test script to validate an image URL
 * Usage: node test-image-url.js "https://your-image-url-here.png"
 */

const url = process.argv[2];

if (!url) {
  console.log('Usage: node test-image-url.js "<url>"');
  console.log('\nExample:');
  console.log('  node test-image-url.js "https://example.com/logo.png"');
  process.exit(1);
}

console.log('Testing image URL:', url);
console.log('');

// Check URL format
console.log('1. URL Format Check:');
console.log('   - Is valid URL:', isValidUrl(url) ? '✅' : '❌');
console.log('   - Contains image extension:', hasImageExtension(url) ? '✅' : '⚠️ (might still be valid)');
console.log('   - Is Supabase URL:', isSupabaseUrl(url) ? '✅' : '❌');
console.log('   - Has token (signed URL):', hasToken(url) ? '✅ (might be expired)' : '❌');
console.log('');

// Check if it's a Supabase URL
if (isSupabaseUrl(url)) {
  console.log('2. Supabase Storage Analysis:');
  const analysis = analyzeSupabaseUrl(url);
  console.log('   - Project ID:', analysis.projectId);
  console.log('   - Bucket:', analysis.bucket);
  console.log('   - Path:', analysis.path);
  console.log('   - Type:', analysis.isSigned ? 'Signed URL (temporary)' : 'Public URL');
  console.log('');
  
  if (analysis.isSigned) {
    console.log('   ⚠️  WARNING: This is a signed URL which may have expired!');
    console.log('   To fix: Remove the token parameter or regenerate the URL');
  }
}

console.log('3. HTTP Request Test:');
fetch(url, { method: 'HEAD' })
  .then(response => {
    console.log('   - Status:', response.status, response.ok ? '✅' : '❌');
    console.log('   - Content-Type:', response.headers.get('content-type') || 'Not specified');
    console.log('   - Content-Length:', response.headers.get('content-length') || 'Not specified');
    
    const contentType = response.headers.get('content-type');
    if (contentType) {
      if (contentType.startsWith('image/')) {
        console.log('   ✅ URL returns an image');
      } else if (contentType.includes('html')) {
        console.log('   ❌ URL returns HTML (likely an error page)');
        console.log('      The stored URL is not a direct image URL.');
      } else if (contentType.includes('json')) {
        console.log('   ❌ URL returns JSON (likely an API error)');
      } else {
        console.log('   ⚠️  URL returns unexpected content type');
      }
    }
    
    console.log('');
    console.log('Summary:');
    if (response.ok && contentType && contentType.startsWith('image/')) {
      console.log('✅ This URL should work for the app logo!');
    } else {
      console.log('❌ This URL will NOT work. Please check the fixes above.');
    }
  })
  .catch(error => {
    console.log('   ❌ Request failed:', error.message);
    console.log('');
    console.log('Summary:');
    console.log('❌ This URL is not accessible. Possible causes:');
    console.log('   - URL is incorrect');
    console.log('   - Server is down');
    console.log('   - CORS restrictions');
    console.log('   - Network issues');
  });

// Helper functions
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}

function hasImageExtension(url) {
  return /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url);
}

function isSupabaseUrl(url) {
  return url.includes('.supabase.co/storage/') || url.includes('.supabase.in/storage/');
}

function hasToken(url) {
  return url.includes('token=');
}

function analyzeSupabaseUrl(url) {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    
    // Extract project ID from subdomain
    const projectId = urlObj.hostname.split('.')[0];
    
    // Find bucket and path
    const storageIndex = pathParts.indexOf('storage');
    let bucket = null;
    let path = null;
    let isSigned = false;
    
    if (storageIndex !== -1 && pathParts[storageIndex + 1] === 'v1') {
      const objectIndex = pathParts.indexOf('object', storageIndex);
      const signIndex = pathParts.indexOf('sign', storageIndex);
      
      if (signIndex !== -1) {
        isSigned = true;
        bucket = pathParts[signIndex + 1];
        path = pathParts.slice(signIndex + 2).join('/');
      } else if (objectIndex !== -1) {
        bucket = pathParts[objectIndex + 2]; // object/public/bucket-name
        path = pathParts.slice(objectIndex + 3).join('/');
      }
    }
    
    return { projectId, bucket, path, isSigned };
  } catch {
    return { projectId: null, bucket: null, path: null, isSigned: false };
  }
}
