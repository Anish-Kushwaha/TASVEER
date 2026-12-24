# TASVEER Privacy Principles

TASVEER is designed to process photographs locally in the user's browser.

## Product commitments
- TASVEER will not upload photographs, thumbnails, filenames, project files, or message text to a TASVEER backend.
- TASVEER will not include accounts, advertising, analytics, telemetry, or tracking.
- Image editing and export will run client-side.
- Saving editable projects will be opt-in and local to the device.

## Browser behaviour
The website host necessarily serves static application files. The browser may request static assets needed to run the app. The application must not send user photo content or project data in those requests.

If a user chooses an operating-system share target, prints, or saves a file, that action is controlled by the user and the selected OS/application. Browser extensions, device backups, and other installed software are outside TASVEER's control.

This document describes intended architecture and must be reviewed against the actual implementation before release.
