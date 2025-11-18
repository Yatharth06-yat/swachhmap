# 🔧 FormData Upload Fix - 400 Error Resolved

## Problem
When submitting a report with an image, the server returned a 400 Bad Request error:

```
Failed to load resource: the server responded with a status of 400 (Bad Request)
❌ Error submitting report: AxiosError
```

## Root Cause
The backend server was not configured to handle `multipart/form-data` (file uploads). 

When you upload an image, the frontend sends data as FormData:
```javascript
const submitData = new FormData();
submitData.append('title', formData.title);
submitData.append('description', formData.description);
submitData.append('category', formData.category);
submitData.append('location', JSON.stringify({...}));
submitData.append('image', image); // ← File upload
```

But the server only had:
```javascript
app.use(express.json());        // Only handles JSON
app.use(express.urlencoded());  // Only handles URL-encoded data
```

These middleware cannot parse `multipart/form-data`, so the request body was empty or malformed, causing validation errors.

## Solution Applied

### 1. Added Multer Middleware
Multer is a Node.js middleware for handling `multipart/form-data`, which is primarily used for uploading files.

```javascript
const multer = require('multer');

// Configure multer for file uploads (in-memory storage)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});
```

### 2. Updated POST Endpoint
Added multer middleware to the `/api/issues` endpoint:

```javascript
// Before
app.post('/api/issues', (req, res) => {
  // Could not parse FormData
});

// After
app.post('/api/issues', upload.single('image'), (req, res) => {
  // Now can parse FormData with file
  console.log('📥 File received:', req.file ? req.file.originalname : 'No file');
});
```

### 3. Handle Image Upload
Convert uploaded image to base64 for in-memory storage:

```javascript
// Handle image upload (convert to base64 for in-memory storage)
let imageUrl = '';
if (req.file) {
  // Convert buffer to base64 data URL
  const base64Image = req.file.buffer.toString('base64');
  imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;
  console.log('📸 Image uploaded:', req.file.originalname, `(${Math.round(req.file.size / 1024)}KB)`);
}

const newIssue = {
  _id: Date.now().toString(),
  title: req.body.title.trim(),
  description: req.body.description.trim(),
  category: req.body.category || 'Other',
  location: {
    lat: Number(location.lat),
    lng: Number(location.lng)
  },
  imageUrl: imageUrl, // ← Store base64 image
  status: 'Reported',
  reportedBy: { 
    name: req.body.reportedBy?.name || 'Anonymous User',
    email: req.body.reportedBy?.email || 'anonymous@example.com'
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};
```

## How It Works Now

### Without Image (JSON)
```javascript
// Frontend sends JSON
POST /api/issues
Content-Type: application/json
{
  "title": "Test Issue",
  "description": "Testing",
  "category": "Garbage",
  "location": {"lat": 28.6150, "lng": 77.2100}
}

// Backend receives
req.body = {
  title: "Test Issue",
  description: "Testing",
  category: "Garbage",
  location: {"lat": 28.6150, "lng": 77.2100}
}
req.file = undefined
```

### With Image (FormData)
```javascript
// Frontend sends FormData
POST /api/issues
Content-Type: multipart/form-data
FormData {
  title: "Test Issue",
  description: "Testing",
  category: "Garbage",
  location: '{"lat":28.6150,"lng":77.2100}',
  image: File
}

// Backend receives
req.body = {
  title: "Test Issue",
  description: "Testing",
  category: "Garbage",
  location: '{"lat":28.6150,"lng":77.2100}' // ← String (needs parsing)
}
req.file = {
  fieldname: 'image',
  originalname: 'photo.jpg',
  mimetype: 'image/jpeg',
  buffer: <Buffer ...>,
  size: 123456
}
```

## Multer Configuration

### Memory Storage
```javascript
const storage = multer.memoryStorage();
```
- Stores files in memory as Buffer objects
- Good for small files and temporary storage
- Files are lost when server restarts (in-memory only)

### File Size Limit
```javascript
limits: { fileSize: 5 * 1024 * 1024 } // 5MB
```
- Rejects files larger than 5MB
- Prevents server memory issues

### Single File Upload
```javascript
upload.single('image')
```
- Accepts one file with field name 'image'
- File is available as `req.file`

## Image Storage Strategy

### Current: Base64 In-Memory
```javascript
const base64Image = req.file.buffer.toString('base64');
imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;
```

**Pros:**
- Simple implementation
- No external dependencies
- Works immediately

**Cons:**
- Images lost on server restart
- Increases memory usage
- Not suitable for production

### Production: Cloud Storage (Recommended)
For production, use cloud storage like Cloudinary:

```javascript
const cloudinary = require('cloudinary').v2;

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload to cloudinary
if (req.file) {
  const result = await cloudinary.uploader.upload_stream(
    { folder: 'swachhmap' },
    (error, result) => {
      if (error) throw error;
      imageUrl = result.secure_url;
    }
  ).end(req.file.buffer);
}
```

## Testing

### Test 1: Submit Without Image
1. Go to `/report`
2. Capture location
3. Fill title and description
4. Do NOT upload image
5. Click Submit

**Expected:**
```
✅ Success: "🎉 Report submitted! Check the live map to see it."
→ Issue created without imageUrl
```

### Test 2: Submit With Image
1. Go to `/report`
2. Capture location
3. Fill title and description
4. Upload an image (< 5MB)
5. Click Submit

**Expected:**
```
✅ Success: "🎉 Report submitted! Check the live map to see it."
→ Issue created with base64 imageUrl
→ Image displays on map popup
```

### Test 3: Submit Large Image
1. Go to `/report`
2. Try to upload image > 5MB

**Expected:**
```
❌ Error: "Image must be < 5MB"
```

### Test 4: Check Server Logs
When submitting with image, server should log:
```
📥 POST /api/issues - Received body: {...}
📥 File received: photo.jpg
📍 Parsed location from string: {lat: 28.6150, lng: 77.2100}
📸 Image uploaded: photo.jpg (123KB)
✅ POST /api/issues - Created issue: {...}
```

## Error Handling

### File Too Large
```javascript
// Multer automatically rejects files > 5MB
Error: File too large
```

### Invalid File Type
Currently accepts all file types. To restrict:
```javascript
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Accept only images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});
```

### No File Uploaded
```javascript
if (req.file) {
  // File was uploaded
  imageUrl = ...;
} else {
  // No file uploaded - this is OK
  imageUrl = '';
}
```

## Files Modified
- ✅ `backend/server.js`
  - Added multer import
  - Configured multer storage
  - Added upload middleware to POST endpoint
  - Added image handling logic

## Dependencies Required
Make sure multer is installed:
```bash
cd backend
npm install multer
```

Check `package.json`:
```json
{
  "dependencies": {
    "multer": "^1.4.5-lts.1"
  }
}
```

## Summary

**Before:**
- ❌ Server couldn't parse FormData
- ❌ Image uploads failed with 400 error
- ❌ Only JSON requests worked

**After:**
- ✅ Server parses FormData with multer
- ✅ Image uploads work correctly
- ✅ Both JSON and FormData requests work
- ✅ Images stored as base64 in memory
- ✅ Images display on map

## Next Steps

1. ✅ Test report submission without image
2. ✅ Test report submission with image
3. ✅ Verify images display on map
4. 📝 Consider migrating to cloud storage (Cloudinary)
5. 📝 Add file type validation
6. 📝 Add image compression
7. 📝 Add image preview before upload
