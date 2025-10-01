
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
3. **Clear Selection**: Use "Clear My Availability" button to reset

Your selections are automatically saved and broadcast to all participants in real-time.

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

#### Using the Calendar

**Desktop:**
- Click and drag to select multiple time blocks
- Click individual slots to toggle
- Hover to preview selection

**Mobile:**
- Tap and drag to select
- Tap individual slots to toggle
- Scroll horizontally for different days
- Scroll vertically for different times

#### Keyboard Navigation
- **Tab**: Navigate between time slots
- **Space/Enter**: Toggle slot selection
- **Arrow Keys**: Move between slots
- **Ctrl+A**: Select all (in focus group)

### 3. Editing Your Availability

You can change your availability anytime before finalization:

**Add Times:**
- Drag across new time blocks
- Click additional slots

**Remove Times:**
- Click selected slots to deselect
- Use "Clear My Availability" to remove all

**Clear Everything:**
1. Click **"Clear My Availability"** button
2. Confirm in the dialog
3. Start fresh with new selections

**💡 Tip:** Changes are saved automatically every 3 seconds!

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

**Default View:**
Times are displayed in your local time zone automatically.

**Toggle to Host Time Zone:**
1. Click the time zone toggle button
2. View times in the host's time zone
3. Toggle back to see your local time

**Example:**
```
Your Time Zone: America/Los_Angeles (PST)
Host Time Zone: America/New_York (EST)

Toggle OFF: Shows "2:00 PM PST" (your local time)
Toggle ON:  Shows "5:00 PM EST" (host's time)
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
**Cause:**
Browser time zone detection issue

**Solution:**
1. Use the time zone toggle
2. Manually set your browser's time zone
3. Clear browser cache and reload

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
