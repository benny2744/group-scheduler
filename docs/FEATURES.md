
# Group Scheduler - Feature Documentation

## Overview

Group Scheduler is a collaborative scheduling tool designed to help groups find the best time for meetings across different time zones and availability constraints.

---

## Core Features

### 1. Room Management

#### Creating Rooms
- **6-Digit Room Code**: Each room gets a unique, memorable code
- **Customizable Window**: Set start and end dates for scheduling
- **Granularity Options**: Choose between 15, 30, or 60-minute time slots
- **Optional Description**: Add context about the meeting
- **Automatic Expiration**: Rooms expire 5 days after the last date in the scheduling window

#### Joining Rooms
- **Simple Join Process**: Enter 6-digit code and your name
- **Guest Support**: No account required to participate
- **Persistent Identity**: Guest tokens stored in browser
- **Rate Limiting**: Protection against code guessing (10 attempts per hour)

### 2. Availability Selection

#### Interactive Calendar
- **Weekly Grid View**: See all days in scheduling window
- **24-Hour Time Format**: Times displayed as HH:mm for clarity
- **Click & Drag**: Select multiple time slots at once
- **Auto-Save**: Changes saved automatically after 500ms of inactivity
- **Visual Feedback**: Selected slots shown in green with ring border

#### Time Management
- **Collapsible Sections**: 
  - Early morning (00:00-06:00) hidden by default
  - Late night (22:00-24:00) hidden by default
  - Toggle buttons to show/hide these sections
- **Timezone Support**:
  - Select your preferred timezone from dropdown
  - Times automatically converted to your timezone
  - Preference saved in browser
  - Auto-detect browser timezone as default

#### Smart Selection
- **Drag Mode**: First click determines add or remove mode
- **Consistent Behavior**: All dragged cells follow initial action
- **Clear All**: Quickly remove all selections
- **Undo-Friendly**: Easy to modify selections

### 3. Collaboration Features

#### Real-Time Updates
- **Polling System**: Updates every 3 seconds
- **Live Participant List**: See who's joined the room
- **Activity Tracking**: Last seen timestamps
- **Heatmap Visualization**: See where participants overlap

#### Availability Heatmap
- **Color-Coded**: 
  - Gray: No availability
  - Light blue: Low availability (< 33%)
  - Medium blue: Moderate availability (33-66%)
  - Dark blue: High availability (> 66%)
- **Participant Count**: Shows number of available participants per slot
- **Your Selection**: Green highlight for your selections
- **Finalized Slot**: Yellow highlight with border

### 4. Host Dashboard

#### Room Overview
- **All Rooms**: View list of all rooms you've created
- **Quick Stats**: Participant counts at a glance
- **Status Indicators**: See finalized vs. active rooms
- **Easy Navigation**: Click to enter any room

#### Analytics
- **Top Overlaps**: See best times sorted by participant count
- **Participant Details**: View all participants and their names
- **Time Slot Analysis**: Understand group availability patterns

#### Host Actions
- **Finalize Meeting**: Lock in a specific time slot
- **Delete Rooms**: Remove rooms you no longer need
- **Share Room**: Easy sharing via room code

### 5. Timezone Features

#### Automatic Detection
- **Browser Timezone**: Automatically detected on first visit
- **Smart Defaults**: Falls back to sensible default if detection fails
- **Persistent Preference**: Timezone choice saved in localStorage

#### Timezone Selector
- **Common Timezones**: Pre-populated list of major timezones:
  - Americas: New York, Chicago, Denver, Los Angeles, Anchorage, Honolulu
  - Europe: London, Paris, Berlin
  - Asia: Dubai, Kolkata, Shanghai, Tokyo
  - Pacific: Sydney, Auckland
- **User-Friendly Display**: Underscores replaced with spaces
- **Quick Access**: Dropdown in room header

#### Time Conversion
- **Automatic Conversion**: All times shown in your selected timezone
- **Consistent Display**: Calendar and overlaps use same timezone
- **Host Timezone Reference**: Original host timezone still visible

### 6. User Experience

#### Visual Design
- **Modern UI**: Gradient backgrounds and clean layouts
- **Responsive**: Works on desktop, tablet, and mobile
- **Accessible Colors**: High contrast for readability
- **Smooth Animations**: Subtle transitions for better UX

#### Feedback & Notifications
- **Toast Messages**: 
  - Success confirmations
  - Error messages
  - Auto-save indicators
- **Loading States**: 
  - Skeleton screens
  - Spinner animations
  - Disabled states during operations
- **Visual Indicators**:
  - "Saving..." during auto-save
  - "✓ Auto-saved" when complete
  - Participant count badges

#### Navigation
- **Breadcrumbs**: Easy back navigation
- **Quick Actions**: Copy room code, share room
- **Clear Hierarchy**: Logical page structure

### 7. Security Features

#### Authentication
- **NextAuth Integration**: Secure session management
- **Email/Password**: Simple authentication method
- **Guest Support**: Optional authentication for participants
- **Rate Limiting**: Prevents abuse of room join attempts

#### Data Protection
- **Guest Tokens**: Unique identifiers for anonymous users
- **Session Validation**: Secure server-side checks
- **Input Sanitization**: Protection against injection attacks

#### Privacy
- **Minimal Data Collection**: Only essential information
- **No Email Required**: For guest participants
- **Token-Based**: Guest identity via browser storage

---

## Feature Roadmap

### Planned Features
- **Email Notifications**: Alert participants when room is finalized
- **Export Options**: Download results as CSV or calendar events
- **Recurring Meetings**: Support for repeating schedules
- **Integration**: Google Calendar, Outlook, etc.
- **Custom Branding**: Personalize room appearance
- **Advanced Analytics**: More detailed availability insights

### Under Consideration
- **Video Call Integration**: Direct link to Zoom/Meet
- **Mobile App**: Native iOS and Android apps
- **Team Management**: Organize participants into teams
- **Templates**: Save and reuse common scheduling patterns
- **API Access**: Programmatic room creation and management

---

## Technical Specifications

### Performance
- **Auto-Save Debounce**: 500ms delay
- **Polling Interval**: 3 seconds for updates
- **Room Expiration**: 5 days after last date
- **Rate Limit**: 10 join attempts per hour per IP

### Browser Support
- **Modern Browsers**: Chrome, Firefox, Safari, Edge (latest versions)
- **JavaScript Required**: For interactive features
- **LocalStorage**: For guest tokens and timezone preference
- **Responsive Design**: Adapts to screen sizes 320px and up

### Data Limits
- **Room Code**: 6 digits
- **Room Title**: 100 characters max
- **Description**: 500 characters max
- **Participant Name**: 50 characters max
- **Scheduling Window**: No specific limit, but practical range is weeks to months

---

## Best Practices

### For Hosts
1. Choose appropriate time granularity (30 min recommended)
2. Set a reasonable scheduling window (1-2 weeks works well)
3. Add clear description explaining the meeting purpose
4. Share room code through multiple channels
5. Finalize the meeting once you have enough responses

### For Participants
1. Select your correct timezone before marking availability
2. Be generous with your availability initially
3. Mark all times you could make work, not just preferred times
4. Update availability if your schedule changes
5. Check back for finalized meeting time

### For Everyone
1. Use descriptive room titles
2. Respond within a few days while room is fresh
3. Consider time zones when scheduling
4. Use the heatmap to find optimal times
5. Communicate outside the tool if needed (the tool complements, doesn't replace communication)

---

## Troubleshooting

### Common Issues

**Can't interact with calendar**
- Ensure you've joined the room (entered name and code)
- Check browser console for error messages
- Try refreshing the page
- Clear browser cache and rejoin

**Times look wrong**
- Verify your timezone selection in the dropdown
- Check if your browser timezone is correct
- Remember times are in YOUR timezone, not the host's

**Changes not saving**
- Wait for "✓ Auto-saved" indicator
- Check internet connection
- Verify room hasn't expired
- Ensure room isn't finalized

**Room code not working**
- Verify all 6 digits are correct
- Check if room has expired
- Ensure you're not rate limited (wait an hour)

**Guest token issues**
- Don't use incognito/private mode
- Enable cookies and localStorage
- Use same browser to return to room
- Clear and rejoin if needed

---

For more detailed technical documentation, see:
- [Architecture Guide](ARCHITECTURE.md)
- [API Documentation](API.md)
- [Development Guide](DEVELOPMENT.md)
- [Database Schema](DATABASE.md)
