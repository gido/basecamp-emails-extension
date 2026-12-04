# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.1.1] - 2026-12-04

### Removed
- Removed the unused `activeTab` permission from the manifest (Chrome Web Store rejection "Purple Potassium": requested but not used). The content script is injected through `content_scripts` matches and only makes same-origin requests, so no extra permission is needed

## [2.1.0] - 2026-12-04

### Added
- Support for `app.basecamp.com` in addition to `3.basecamp.com` (manifest host permissions and content script matches)

- Keyboard navigation in the emails modal: Up/Down arrows move the selection and Enter copies the selected email

### Changed
- Emails modal now reuses the markup of Basecamp's own "Go, jump, or search" menu (native People rows with avatar, "Name • email" on one line, native selected/hover highlight) and opens from the top of the page like the native menu, without the dark backdrop
- API requests now use relative URLs so they stay on whichever Basecamp host the page is served from
- Removed CSRF token extraction, which the new read-only endpoint does not need

### Fixed
- Fixed emails showing as "No email": Basecamp's autocompletables endpoint no longer returns email addresses, so team members are now loaded from the project people endpoint (`/projects/{id}/people.json`), following pagination for large projects

## [2.0.0] - 2026-05-28

### Changed
- Updated extension for Basecamp 5 redesign: button now injects into `.perma-toolbar__project-people` next to the project people link, and the modal is rebuilt on Basecamp 5's `.nav-menu__sheet--jump` classes (the v4 `.jump-menu__*` and `.modal-sheet--jump-menu` classes were removed in the redesign)
- Replaced the "See Emails" text-only button with an envelope-icon button matching the visual language of Basecamp 5's perma-toolbar (`btn--icon btn--round btn--sm`)

### Fixed
- Fixed ESC key not closing the modal (was checking for `display: block` but modal uses `display: flex`)

### Removed
- Removed dependency on Basecamp's old `.jump-menu__*` and `.modal-sheet--*` classes (no longer styled in v5)
- Removed unused close button from the modal (overlay click and Esc already close it)

## [1.0.6] - 2025-08-11

### Removed
- Removed unused popup.html file and popup directory
- Removed popup action from manifest.json as extension only uses content scripts

## [1.0.5] - 2024-08-08

### Fixed
- Fixed modal positioning bug where modal would become left-aligned when reopening
- Fixed search field behavior to show all team members when input is cleared instead of empty state
- Fixed duplicate button bug during SPA navigation by adding unique class detection

### Added
- Added automatic focus to search input field when modal opens for immediate typing
- Added unique CSS class `basecamp-email-search-button` for reliable button identification

### Changed
- Improved search performance by removing unnecessary 300ms debounce delay for instant local filtering
- Removed "Searching..." loading indicator since search is now instant on cached data

## [1.0.4] - 2024-08-08

### Fixed
- Fixed Firefox security warnings by replacing all innerHTML usage with safe DOM manipulation methods

### Added
- Added source code packaging script for Firefox Add-ons submission
- Added helper functions for secure DOM operations (createSafeElement, clearElement)

### Changed
- Improved build system with automated source code packaging
- Enhanced XSS protection throughout the extension

## [1.0.3] - 2024-08-07

### Added
- Added avatar photos to team member display with 24px circular avatars
- Added production build system with version management
- Added automated icon generation and screenshot preparation scripts
- Added cross-browser packaging scripts for Chrome and Firefox

### Fixed
- Fixed horizontal alignment issues with avatars by overriding Basecamp's padding
- Fixed avatar fallback to colored icons when no photo available

### Changed
- Updated build pipeline with comprehensive npm scripts
- Updated documentation with production deployment instructions

## [1.0.2] - 2024-08-07

### Fixed
- Removed unused CSS classes and reduced stylesheet size by 60%
- Removed unnecessary console.log statements for production readiness

### Changed
- Cleaned up codebase for better maintainability
- Optimized CSS for production deployment

## [1.0.1] - 2024-08-07

### Changed
- Redesigned popup modal to match Basecamp's native jump menu styling
- Replaced custom HTML elements with standard elements using Basecamp CSS classes
- Improved visual consistency with Basecamp's design system

### Fixed
- Fixed modal closing issues when clicking on email addresses
- Fixed copy feedback mechanism for better user experience

## [1.0.0] - 2024-08-07

### Added
- Initial release of Basecamp Email Search extension
- Modal-based email search interface for Basecamp project pages
- Integration with Basecamp's autocompletables API
- Support for both Chrome and Firefox browsers
- Real-time search and filtering of team members
- One-click email copying to clipboard with visual feedback
- Cross-origin request handling with proper CSRF token management
- SPA navigation support for Basecamp's Turbo transitions
- Responsive design matching Basecamp's UI patterns

### Security
- Implemented proper CSRF token extraction and usage
- Added secure cookie-based authentication
- Followed browser extension security best practices