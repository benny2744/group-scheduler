
# GroupScheduler User Guide 📖

Complete guide for both hosts and participants using GroupScheduler.

## Table of Contents
- [For Hosts](#for-hosts)
- [For Participants](#for-participants)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)

---

## For Hosts

### 1. Creating an Account

1. Navigate to the homepage at `/`
2. Click **"Sign Up"** or **"Get Started"**
3. Fill in the registration form:
   - Email address
   - Password (minimum 8 characters)
   - First name (optional)
4. Click **"Create Account"**
5. You'll be automatically logged in

### 2. Logging In

1. Go to `/login`
2. Enter your email and password
3. Click **"Sign In"**
4. You'll be redirected to your dashboard

### 3. Creating a Room

1. From your dashboard, click **"Create Room"**
2. Fill in the room details:
   
   **Required Fields:**
   - **Room Title**: Give your meeting a descriptive name
   - **Time Zone**: Select your local time zone
   - **Start Date & Time**: When availability selection begins
   - **End Date & Time**: When availability selection ends (max 14 days from start)

   **Optional Fields:**
   - **Description**: Add context about the meeting

3. Click **"Create Room"**
4. Your room code will be automatically generated (6 digits)
5. Copy and share the code with participants

**Example:**
```
Room Title: "Q1 Planning Meeting"
Description: "Strategy session for next quarter"
Time Zone: America/New_York
Window: Jan 15, 2025 9:00 AM - Jan 20, 2025 5:00 PM
Generated Code: 123456
```

### 4. Sharing Your Room

Multiple ways to share:

**Option 1: Share Code**
- Copy the 6-digit code
- Send via email, Slack, Teams, etc.
- Participants join at `/join`

**Option 2: Share Link**
- Copy the room URL: `https://yourapp.com/room/123456`
- Send directly to participants

**Option 3: Use Share Button** (Mobile)
- Click the share icon in the room
- Select your preferred sharing method

### 5. Managing Your Room

#### Dashboard Overview

When you enter your room, you'll see:

**Left Panel: Weekly Calendar**
- Days displayed as columns
- Time slots as rows (30-minute intervals)
- Your availability in blue
- Other participants' availability shown as heatmap

**Right Panel: Dashboard Metrics**
- **Top Overlaps**: Best times ranked by participant count
- **Participants List**: Who's joined and their status
- **Conflict View**: Shows who's unavailable for each slot

#### Selecting Your Availability

1. **Drag to Select**: Click and drag across time blocks
2. **Click to Toggle**: Single-click to add/remove individual slots
3. **Clear Selection**: Use "Clear All" button to reset
4. **Auto-Save**: Changes are saved automatically after 500ms of inactivity

**Visual Feedback:**
- "Saving..." indicator appears while saving
- "✓ Auto-saved" shows when complete
- No need to click a save button!

**Time Display:**
- Times shown in 24-hour format (e.g., 14:00 instead of 2:00 PM)
- Collapsible sections for early morning (00:00-06:00) and late night (22:00-24:00)
- Click chevron buttons to show/hide these time ranges

#### Monitoring Participant Availability

**Heatmap Visualization:**
- Light colors: Few participants available
- Dark colors: Many participants available
- Hover over slots to see exact participant count

**Top Overlaps List:**
Shows time slots sorted by availability:
```
1. Jan 16, 2:00 PM - 2:30 PM (8/10 participants)
   Available: Alice, Bob, Carol, Dave, Eve, Frank, Grace, Henry
   
2. Jan 17, 10:00 AM - 10:30 AM (7/10 participants)
   Available: Alice, Bob, Carol, Dave, Eve, Frank, Grace
```

### 6. Finalizing a Time

When you've found the best time:

1. Review the **Top Overlaps** in the dashboard
2. Consider conflicts (unavailable participants)
3. Click **"Finalize"** next to your chosen time slot
4. Confirm your selection in the dialog
5. The room becomes **read-only** for all users
6. All participants receive an in-app notification

**⚠️ Important:** Finalization cannot be undone!

### 7. Managing Rooms

#### View All Rooms
- Go to `/dashboard`
- See all your hosted rooms
- Filter by active, finalized, or expired

#### Delete a Room
1. Open the room
2. Click **"Delete Room"** (host-only button)
3. Confirm deletion
4. All data is permanently removed

#### Archive a Room
Rooms are automatically archived:
- 5 days after the window end date
- When manually deleted
- Archived rooms are hidden from the dashboard

---

## For Participants

### 1. Joining a Room

**No account required!**

1. Get the 6-digit code from the host
2. Go to `/join`
3. Enter the room code
4. Provide your name
5. Click **"Join Room"**

**Guest Token:**
A unique token is stored in your browser, allowing you to return to the room without re-entering your name.

### 2. Selecting Your Availability

#### Set Your Timezone First!
Before marking availability, select your timezone:
1. Look for the globe icon (🌐) in the room header
2. Click the timezone dropdown
3. Select your current timezone
4. All times will now display in your timezone

#### Using the Calendar

**Desktop:**
- Click and drag to select multiple time blocks
- First click determines mode (add or remove)
- All dragged cells follow the initial action
- Click individual slots to toggle
- Changes save automatically after 500ms

**Mobile:**
- Tap and drag to select
- Tap individual slots to toggle
- Scroll horizontally for different days
- Scroll vertically for different times

**Time Display:**
- 24-hour format (14:00 instead of 2:00 PM)
- Early morning (00:00-06:00) hidden by default
- Late night (22:00-24:00) hidden by default
- Click chevron buttons to show these times

#### Keyboard Navigation
- **Tab**: Navigate between time slots
- **Space/Enter**: Toggle slot selection
- **Arrow Keys**: Move between slots
- **Escape**: Cancel current drag

### 3. Editing Your Availability

You can change your availability anytime before finalization:

**Add Times:**
- Drag across new time blocks
- Click additional slots

**Remove Times:**
- Click selected slots to deselect
- Drag over selected slots to remove them
- Use "Clear All" to remove all selections

**Clear Everything:**
1. Click **"Clear All"** button in the calendar header
2. All selections removed instantly
3. Changes auto-save after 500ms

**Auto-Save Indicators:**
- "Saving..." shows when changes are being saved
- "✓ Auto-saved" appears when complete
- No need to manually save!

**💡 Tip:** Wait for "✓ Auto-saved" before closing the page to ensure changes are saved!

### 4. Viewing Other Participants

**Participants List:**
Shows everyone in the room with:
- Name or initials
- Avatar (colored circle)
- Online status (green dot if active in last 5 minutes)

**Heatmap Overlay:**
The calendar shows aggregated availability:
- Darker colors = more people available
- Lighter colors = fewer people available
- Your own selection is highlighted in blue

### 5. Time Zone Handling

**Automatic Detection:**
- Your browser's timezone is detected automatically on first visit
- Preference is saved in browser localStorage

**Timezone Selector:**
1. Find the timezone dropdown in the room header (next to the globe icon)
2. Select your preferred timezone from the list
3. All times update instantly to show in your timezone
4. Your selection is remembered for future visits

**Available Timezones:**
- Americas: New York, Chicago, Denver, Los Angeles, Anchorage, Honolulu
- Europe: London, Paris, Berlin
- Asia: Dubai, Kolkata, Shanghai, Tokyo
- Pacific: Sydney, Auckland

**How It Works:**
- Times are stored in UTC on the server
- Displayed in your selected timezone
- Everyone sees times in their own timezone
- Host's original timezone shown for reference

**Example:**
```
Host creates room in: America/New_York (EST)
You select: Asia/Tokyo (JST)

Host sees: 14:00 EST
You see: 04:00 JST (next day)
Both referring to the same moment in time!
```

### 6. Returning to a Room

**Registered Users:**
- Log in with your account
- Your availability persists across sessions

**Guest Users:**
- Open the room link/code
- Your browser recognizes you via stored token
- Your previous availability is loaded
- **Note:** Clearing browser data removes your token

---

## Common Tasks

### Changing Time Zones

**For Hosts (when creating room):**
1. Select your current time zone from dropdown
2. The window dates/times apply to this zone

**For All Users (when viewing room):**
1. Find the time zone toggle button
2. Switch between local and host time zones
3. Selection persists throughout your session

### Handling Conflicts

When not everyone can attend a slot:

**For Hosts:**
1. View the **Conflicts** section in dashboard
2. See which participants are unavailable
3. Consider:
   - Choosing a slot with fewer conflicts
   - Contacting unavailable participants directly
   - Splitting into multiple meetings

**For Participants:**
1. Try to mark as many times as possible
2. Include backup times
3. Check the dashboard for consensus

### Mobile Usage Tips

**Touch Gestures:**
- Single tap: Toggle individual slot
- Tap and drag: Select multiple slots
- Two-finger scroll: Navigate calendar
- Pinch to zoom: Adjust view (if enabled)

**Orientation:**
- Portrait: Vertical scrolling through times
- Landscape: Better week-at-a-glance view

**Performance:**
- The app polls every 3 seconds for updates
- Minimize battery usage by closing other apps

### Accessibility Features

**Screen Readers:**
- All time slots are labeled with day and time
- Selection state is announced ("selected" / "not selected")
- Dashboard metrics are read in order of relevance

**Keyboard Navigation:**
- Tab through all interactive elements
- Focus indicators show current position
- Escape key closes dialogs

**Visual:**
- High contrast mode supported
- Color is not the only indicator (patterns used)
- Zoom up to 200% without loss of functionality

---

## Troubleshooting

### "Room code invalid"
**Causes:**
- Code entered incorrectly (check all 6 digits)
- Room has expired (>5 days after window end)
- Room was deleted by host

**Solution:**
- Double-check the code with the host
- Request a new room code

### "Too many attempts"
**Cause:**
Rate limiting triggered (10 attempts per hour)

**Solution:**
- Wait 1 hour before trying again
- Ensure you're entering the correct code
- Check with host if code has changed

### "Availability not saving"
**Causes:**
- Network connection issues
- Browser blocking localStorage
- Room has been finalized

**Solutions:**
- Check internet connection
- Disable browser privacy mode
- Refresh the page
- Verify room is still active

### "Can't interact with calendar / Can't select time slots"
**Causes:**
- Not properly joined the room
- Guest token not recognized
- Browser localStorage disabled
- Room is finalized

**Solutions:**
1. Check browser console for error messages (F12)
2. Verify you've joined the room (entered name and code)
3. Try refreshing the page
4. Rejoin the room if needed
5. Enable localStorage/cookies in browser
6. Don't use incognito/private mode
7. Check if room has been finalized (read-only)

### "Can't see other participants"
**Causes:**
- Still loading
- No one else has joined yet
- Network polling failed

**Solutions:**
- Wait 3-5 seconds for update
- Refresh the page
- Check if others have actually joined

### "Times showing wrong time zone"
**Causes:**
- Browser time zone detection issue
- Wrong timezone selected in dropdown
- Browser timezone setting incorrect

**Solutions:**
1. Check the timezone dropdown in room header (globe icon)
2. Select your correct timezone manually
3. Times will update immediately
4. Preference is saved for next visit
5. If still wrong, check browser timezone settings

### "Guest token lost"
**Causes:**
- Cleared browser data
- Using incognito/private mode
- Different browser/device

**Solutions:**
- Rejoin with the same name
- Host can verify your identity
- Use a registered account instead

### "Room expired"
**Cause:**
Room automatically expires 5 days after window end date

**Solution:**
- Contact host to create a new room
- Finalize meetings before expiry

### Mobile scroll issues
**Solutions:**
- Use single-finger vertical scroll for times
- Use horizontal scroll for days
- Avoid diagonal scrolling
- Try landscape orientation

---

## Best Practices

### For Hosts

✅ **DO:**
- Create rooms with clear, descriptive titles
- Set realistic time windows (don't rush)
- Allow time for everyone to submit availability
- Consider time zones when choosing final time
- Finalize quickly once consensus is reached

❌ **DON'T:**
- Create windows longer than necessary (max 14 days)
- Finalize before everyone has responded
- Share room codes publicly (security risk)
- Delete rooms with pending participants

### For Participants

✅ **DO:**
- Submit availability as soon as possible
- Mark all times you're genuinely available
- Include backup/flexible times
- Check back periodically for updates
- Respond to finalization notifications

❌ **DON'T:**
- Mark times you can't actually attend
- Submit only one time slot (be flexible)
- Ignore conflict warnings
- Assume your time zone is obvious

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Tab` | Navigate forward |
| `Shift + Tab` | Navigate backward |
| `Space` / `Enter` | Toggle slot selection |
| `Arrow Keys` | Move between slots |
| `Escape` | Close dialogs |
| `Ctrl/Cmd + K` | Copy room code |

---

## FAQ

**Q: Do participants need accounts?**
A: No, participants can join as guests with just a name.

**Q: Can I create multiple rooms?**
A: Yes, hosts can create unlimited rooms.

**Q: How long do rooms last?**
A: Rooms expire 5 days after the window end date.

**Q: Can I change the finalized time?**
A: No, finalization is permanent. Create a new room if needed.

**Q: What happens to my data?**
A: Guest data is deleted when rooms expire. Registered users retain their account data.

**Q: Can I export availability data?**
A: Currently not supported, but planned for future release.

**Q: Is there a participant limit?**
A: No hard limit, but performance is optimized for <50 participants.

**Q: Can I use this for recurring meetings?**
A: Not yet - each meeting needs a separate room.

---

For additional help, refer to the [API Documentation](./API.md) or [Architecture Guide](./ARCHITECTURE.md).
