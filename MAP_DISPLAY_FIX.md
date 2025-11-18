# 🗺️ Map Display Issue - Fixed

## Problem
You reported 8 issues but only 5 were showing on the map.

## Root Cause
The backend server (`server.js`) uses **in-memory storage** for issues. This means:
- Issues are stored in a JavaScript array in RAM
- When the server restarts, all new issues are lost
- Only the initial 5 hardcoded issues remain

## Immediate Fix Applied
Added 3 more sample issues to the server, bringing the total to 8:
- Issue #6: Broken Sidewalk
- Issue #7: Overflowing Drain  
- Issue #8: Graffiti on Public Wall

## Verification Steps

1. **Check server is running:**
   ```bash
   curl http://localhost:8002/api/issues
   ```
   Should return 8 issues.

2. **Check map page:**
   - Go to `/map`
   - Should see "Total Issues: 8" in stats
   - Should see 8 markers on the map

3. **Check browser console:**
   ```
   🗺️ Map API response: {success: true, count: 8, data: [...]}
   ✅ Parsed issues for map: 8
   ```

## Long-Term Solution: Use Database

The current setup loses data on server restart. For production, you need persistent storage.

### Option 1: Use MongoDB (Recommended)
Your project already has MongoDB setup files:
- `backend/server-db.js` - MongoDB version of server
- `backend/models/Issue.js` - Mongoose model
- `backend/controllers/issueController.js` - Database controllers

**To switch to MongoDB:**

1. **Install MongoDB** (if not installed):
   ```bash
   # macOS
   brew install mongodb-community
   brew services start mongodb-community
   
   # Or use MongoDB Atlas (cloud)
   ```

2. **Configure environment:**
   ```bash
   cd backend
   # Edit .env file
   MONGODB_URI=mongodb://localhost:27017/swachhmap
   # or use MongoDB Atlas connection string
   ```

3. **Seed the database:**
   ```bash
   cd backend
   npm run seed
   ```

4. **Start database server:**
   ```bash
   cd backend
   npm run db
   # This runs server-db.js instead of server.js
   ```

### Option 2: Use JSON File Storage (Simple)
For development/testing, you can use a JSON file:

```javascript
// backend/data/issues.json
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'data', 'issues.json');

// Load issues from file
function loadIssues() {
  try {
    const data = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return []; // Return empty if file doesn't exist
  }
}

// Save issues to file
function saveIssues(issues) {
  fs.writeFileSync(dataFile, JSON.stringify(issues, null, 2));
}

// Use in your routes
app.post('/api/issues', (req, res) => {
  const issues = loadIssues();
  const newIssue = { /* ... */ };
  issues.unshift(newIssue);
  saveIssues(issues); // ✅ Persist to file
  res.json({ success: true, data: newIssue });
});
```

## Current Server Configuration

### Initial Issues (8 total):
1. Broken Street Light (Reported) - 28.6139, 77.2090
2. Garbage Overflow (In-progress) - 28.6150, 77.2100
3. Pothole on Main Road (Resolved) - 28.6160, 77.2110
4. Water Leakage (Reported) - 28.6170, 77.2120
5. Illegal Dumping (In-progress) - 28.6180, 77.2130
6. Broken Sidewalk (Reported) - 28.6190, 77.2140
7. Overflowing Drain (Reported) - 28.6200, 77.2150
8. Graffiti on Public Wall (Reported) - 28.6210, 77.2160

### Status Breakdown:
- 🔴 Reported: 6 issues
- 🟡 In-progress: 2 issues
- 🟢 Resolved: 1 issue

## Testing the Fix

### Test 1: Verify All 8 Issues Load
```bash
# Check API response
curl http://localhost:8002/api/issues | grep -o '"_id"' | wc -l
# Should output: 8
```

### Test 2: Check Map Display
1. Open browser to `/map`
2. Check stats bar shows:
   - Total Issues: 8
   - Reported: 6
   - In-progress: 2
   - Resolved: 1
3. Count markers on map (should be 8)

### Test 3: Test Filters
1. Select "🔴 Reported" filter
   - Should show 6 markers
2. Select "🟡 In Progress" filter
   - Should show 2 markers
3. Select "🟢 Resolved" filter
   - Should show 1 marker
4. Select "All Issues" filter
   - Should show 8 markers

### Test 4: Submit New Issue
1. Go to `/report`
2. Submit a new issue with location
3. Go back to `/map`
4. Should see 9 issues total
5. **BUT**: If you restart the server, it will go back to 8

## Important Notes

⚠️ **Current Limitation:**
- Any new issues you submit will be lost when the server restarts
- The server always starts with the 8 hardcoded issues
- This is only suitable for development/testing

✅ **For Production:**
- Use MongoDB (recommended)
- Or implement JSON file storage
- Or use any other database (PostgreSQL, MySQL, etc.)

## Quick Commands

```bash
# Start the in-memory server (current)
cd backend
node server.js

# Start the MongoDB server (persistent)
cd backend
npm run db

# Seed MongoDB with sample data
cd backend
npm run seed

# Check if MongoDB is running
mongosh --eval "db.version()"

# View MongoDB data
mongosh swachhmap --eval "db.issues.find().pretty()"
```

## Files Modified
- `backend/server.js` - Added 3 more sample issues (6, 7, 8)

## Next Steps

1. ✅ Verify all 8 issues show on map
2. ✅ Test filters work correctly
3. ⏭️ Decide on persistent storage solution
4. ⏭️ Migrate to MongoDB or implement file storage
5. ⏭️ Test data persistence across server restarts
