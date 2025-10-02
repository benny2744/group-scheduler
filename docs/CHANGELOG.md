
# Changelog

All notable changes to the Group Scheduler application will be documented in this file.

## [1.1.1] - 2025-10-02

### Fixed
- **Critical Guest Interaction Bug**: Fixed issue where guest participants couldn't select times after ~3 seconds
  - Root cause: Polling updates were fetching participant data without `guestToken` field
  - Initial page load included `guestToken`, but subsequent polls omitted it
  - After first poll (3 seconds), participant matching failed for guests
  - Solution: Added `guestToken` field to details API endpoint for consistent data structure
  - Guests can now reliably select and modify availability throughout their session

### Technical Details
- Updated `/api/rooms/[code]/details` route to include `guestToken` in participant data
- Ensures data consistency between SSR and client-side polling
- No breaking changes to existing functionality

---

## [1.1.0] - 2025-10-01

### Added

#### Calendar Improvements
- **24-Hour Time Format**: Times are now displayed in 24-hour format (HH:mm) to ensure proper chronological sorting
- **Collapsible Time Sections**: Added ability to show/hide early morning (00:00-06:00) and late night (22:00-24:00) time slots
  - Default behavior: These time ranges are hidden to reduce visual clutter
  - Toggle buttons in calendar legend to expand/collapse these sections
- **Timezone Support**: Participants can now select their preferred timezone
  - Timezone selector in the room header with common timezones
  - Times displayed according to each participant's selected timezone
  - Timezone preference is saved in browser localStorage
  - Auto-detects browser timezone as default

#### User Experience Enhancements
- **Auto-Save**: Removed manual "Save" button in favor of automatic saving
  - Changes are saved automatically 500ms after user stops selecting
  - Visual feedback with "Saving..." and "✓ Auto-saved" indicators
  - Eliminates need to remember to save changes
- **Improved Drag Selection**: Enhanced drag-to-select functionality
  - First click determines mode (add or remove)
  - Consistent behavior while dragging
  - Better visual feedback during selection
- **Reduced Block Size**: Time block height reduced from 50px to 25px for more compact display

#### Developer Features
- **Debug Logging**: Added console logging for participant identification
  - Helps troubleshoot issues with guest users
  - Logs participant matching logic
  - Can be easily removed for production

### Changed
- Time labels now use 24-hour format (e.g., "14:00" instead of "2:00 PM")
- Calendar is more compact with smaller time blocks
- Improved button styling for time range toggles

### Fixed
- **Participant Lockout Issue**: Fixed issue where participants couldn't interact with calendar
  - Enhanced participant identification logic
  - Better guest token matching
  - Added debugging to identify root cause
- Time sorting now works correctly (no longer groups 7am and 7pm together)
- Calendar no longer briefly shows "Please join the room" message for valid participants

### Technical Changes
- Added `date-fns-tz` dependency for timezone handling
- Updated `WeeklyCalendar` component to accept `userTimeZone` prop
- Enhanced `room-client` component with timezone state management
- Improved save debouncing with proper cleanup

---

## [1.0.0] - 2025-10-01

### Initial Release

#### Core Features
- **Room Management**
  - Create rooms with 6-digit codes
  - Set scheduling windows (date range)
  - Configure time slot granularity (15, 30, 60 minutes)
  - Room expiration 5 days after last date in window
  
- **Participant Management**
  - Join rooms as authenticated users or guests
  - Guest token-based identification
  - Real-time participant list
  - Track participant activity (last seen)

- **Availability Selection**
  - Interactive weekly calendar grid
  - Click/drag to select available time slots
  - Visual heatmap showing participant overlap
  - Real-time updates via polling (3s interval)

- **Dashboard Features**
  - View all created rooms
  - See participant counts
  - Quick access to room details
  - Delete rooms functionality

- **Host Controls**
  - View aggregated availability across all participants
  - See top overlapping time slots
  - Finalize meeting time
  - Delete rooms

- **Authentication**
  - Email/password authentication via NextAuth
  - User registration and login
  - Secure session management
  - Guest user support without authentication

- **Database**
  - PostgreSQL with Prisma ORM
  - Efficient schema design
  - Proper indexing for performance
  - Automatic cleanup of expired rooms

- **UI/UX**
  - Responsive design for all screen sizes
  - Gradient backgrounds and modern aesthetics
  - Toast notifications for user feedback
  - Accessible color scheme
  - Loading states and error handling

---

## Version History

- **v1.1.1** (2025-10-02): Fixed critical guest participant interaction bug
- **v1.1.0** (2025-10-01): Timezone support, auto-save, and calendar improvements
- **v1.0.0** (2025-10-01): Initial release with core scheduling features
