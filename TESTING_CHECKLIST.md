# ✅ Testing Checklist - Location & Live Map Fix

## Pre-Testing Setup

- [ ] Backend server is running on port 8002
  ```bash
  cd backend
  npm start
  ```
- [ ] Frontend is running (if using dev server)
- [ ] Browser location permissions are enabled

## Test 1: Location Capture

### Steps:
1. [ ] Navigate to `/report` page
2. [ ] Click "📍 Use My Location" button
3. [ ] Allow location access when browser prompts
4. [ ] Wait for success message

### Expected Results:
- [ ] Toast appears: "📍 Location detected! (±XXm)"
- [ ] Latitude changes from default (28.6139)
- [ ] Longitude changes from default (77.2090)
- [ ] Accuracy value is shown (e.g., "15 m")

### Browser Console Should Show:
```
(No specific logs for this step)
```

---

## Test 2: Submit Report WITHOUT Image

### Steps:
1. [ ] Fill in title: "Test Location - No Image"
2. [ ] Fill in description: "Testing location capture without image"
3. [ ] Select category: "Garbage"
4. [ ] Ensure location is captured (not default)
5. [ ] Click "📨 Submit Report"

### Expected Results:
- [ ] Toast: "🎉 Report submitted! Check the live map to see it."
- [ ] Success sound plays (if not blocked)
- [ ] Form resets to empty
- [ ] Page redirects to `/map` after 1.5 seconds

### Browser Console Should Show:
```
📤 Submitting report with location: {lat: XX.XXXX, lng: YY.YYYY, accuracy: XX}
📤 Sending without image (JSON): {title: "...", description: "...", ...}
✅ Server response: {success: true, data: {...}, message: "..."}
```

### Server Console Should Show:
```
📥 POST /api/issues - Received body: {title: "...", ...}
📍 Using location object: {lat: XX.XXXX, lng: YY.YYYY}
✅ POST /api/issues - Created issue: {title: "...", location: {...}, totalIssues: X}
```

---

## Test 3: Submit Report WITH Image

### Steps:
1. [ ] Fill in title: "Test Location - With Image"
2. [ ] Fill in description: "Testing location capture with image"
3. [ ] Select category: "Pothole"
4. [ ] Click upload area and select an image (< 5MB)
5. [ ] Ensure location is captured
6. [ ] Click "📨 Submit Report"

### Expected Results:
- [ ] Image preview shows before submission
- [ ] Toast: "🎉 Report submitted! Check the live map to see it."
- [ ] Form resets (image preview clears)
- [ ] Page redirects to `/map`

### Browser Console Should Show:
```
📤 Submitting report with location: {lat: XX.XXXX, lng: YY.YYYY, accuracy: XX}
📤 Sending with image (FormData)
✅ Server response: {success: true, data: {...}, message: "..."}
```

### Server Console Should Show:
```
📥 POST /api/issues - Received body: {title: "...", ...}
📍 Parsed location from string: {lat: XX.XXXX, lng: YY.YYYY}
✅ POST /api/issues - Created issue: {title: "...", location: {...}, totalIssues: X}
```

---

## Test 4: Live Map Display

### Steps:
1. [ ] Navigate to `/map` (or wait for auto-redirect)
2. [ ] Wait for map to load
3. [ ] Look for your new issue markers (red pins)
4. [ ] Click on a marker

### Expected Results:
- [ ] Map loads with all issues as markers
- [ ] Your new issues appear at correct GPS locations
- [ ] Marker popup shows issue details
- [ ] "LIVE MAP" indicator shows in top banner
- [ ] "Last updated" time shows current time

### Browser Console Should Show:
```
🗺️ Map API response: {success: true, count: X, data: [...]}
✅ Parsed issues for map: X
```

---

## Test 5: Map Auto-Refresh

### Steps:
1. [ ] Stay on `/map` page
2. [ ] In another tab, submit a new report
3. [ ] Return to map tab
4. [ ] Wait up to 3 seconds

### Expected Results:
- [ ] New issue appears on map automatically
- [ ] No page refresh needed
- [ ] "Last updated" time updates
- [ ] Toast may show: "🎉 X new issue(s) added to map!"

### Browser Console Should Show:
```
🔄 Page visible, refreshing map (when switching back to tab)
🗺️ Map API response: {success: true, count: X, data: [...]}
✅ Parsed issues for map: X
```

---

## Test 6: Default Location Warning

### Steps:
1. [ ] Navigate to `/report`
2. [ ] Fill in title and description
3. [ ] Do NOT click "Use My Location"
4. [ ] Click "📨 Submit Report"

### Expected Results:
- [ ] Toast warning: "⚠️ Using default location. Click 'Use My Location' for accurate GPS coordinates."
- [ ] Report still submits successfully
- [ ] Issue appears on map at default location (Delhi)

---

## Test 7: Live Tracking

### Steps:
1. [ ] Navigate to `/report`
2. [ ] Click "🟢 Start Live Tracking"
3. [ ] Allow location access
4. [ ] Move around (if on mobile) or wait
5. [ ] Watch location values update

### Expected Results:
- [ ] Toast: "🟢 Live tracking started!"
- [ ] Location updates continuously
- [ ] Small toast notifications: "📡 Updated (±XXm)"
- [ ] Accuracy value updates

---

## Troubleshooting Tests

### If location not captured:
- [ ] Check browser location permissions
- [ ] Try in different browser
- [ ] Check browser console for errors
- [ ] Try "Start Live Tracking" instead

### If report not appearing on map:
- [ ] Check server is running: `curl http://localhost:8002/api/issues`
- [ ] Check server console for "Created issue" log
- [ ] Wait 3 seconds for auto-refresh
- [ ] Manually refresh map page
- [ ] Check browser console for API errors

### If map not loading:
- [ ] Check API URL in frontend config
- [ ] Check CORS settings in backend
- [ ] Check browser console for errors
- [ ] Verify backend is on port 8002

---

## Success Criteria

All tests pass if:
- ✅ Location is captured accurately
- ✅ Reports submit successfully (with and without images)
- ✅ Issues appear on map at correct GPS coordinates
- ✅ Map auto-refreshes every 3 seconds
- ✅ Console logs show expected messages
- ✅ No errors in browser or server console

---

## Performance Checks

- [ ] Map loads within 2 seconds
- [ ] Location capture completes within 5 seconds
- [ ] Report submission completes within 3 seconds
- [ ] Map refresh is smooth (no flickering)
- [ ] No memory leaks (check after 5+ minutes)

---

## Edge Cases to Test

- [ ] Submit report with very long title (100+ chars)
- [ ] Submit report with very long description (1000+ chars)
- [ ] Submit report with large image (4.9 MB)
- [ ] Submit multiple reports quickly (5 in 10 seconds)
- [ ] Leave map page open for 5+ minutes (check auto-refresh)
- [ ] Switch between tabs frequently
- [ ] Test on mobile device
- [ ] Test with slow network (throttle in DevTools)

---

## Final Verification

After all tests:
- [ ] Check total issue count is correct
- [ ] All markers are clickable
- [ ] All issue details are accurate
- [ ] No duplicate issues
- [ ] No console errors
- [ ] Server logs are clean

---

## Notes Section

Use this space to record any issues found:

```
Issue 1:
- Description:
- Steps to reproduce:
- Expected:
- Actual:

Issue 2:
- Description:
- Steps to reproduce:
- Expected:
- Actual:
```
