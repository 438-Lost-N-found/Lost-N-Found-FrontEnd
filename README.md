# Lost-N-Found-FrontEnd

## Getting Started

### Clone the Repository

To clone the repository locally, run:

```bash
git clone https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd.git
```

If you have already cloned the repository, skip this step.

## Running the Application Locally

### 1. Install Node.js

First, check if Node.js and npm are already installed:

```bash
node --version
npm --version
```

If they are already installed and compatible with the project,
skip the installation step.

Otherwise, install Node.js using the appropriate terminal
command for your operating system.

**Windows (PowerShell):**

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

**macOS (using Homebrew):**

```bash
brew install node@24
brew link --overwrite node@24
```

**Linux (Ubuntu/Debian, using nvm if installed):**

```bash
nvm install 24
nvm use 24
```

These commands require the corresponding package manager
to already be installed. npm is included with these
Node.js installations.

Restart your terminal and verify the installation:

```bash
node --version
npm --version
```

Successfully tested with:

- Node.js v24.22.1
- npm v11.19.1

### 2. Navigate to the Application Folder

Open a terminal and run:

```bash
cd Lost-N-Found-FrontEnd
cd NatApp
```

### 3. Install Dependencies

From inside the `NatApp` directory, install the required
dependencies:

```bash
npm ci
```

This installs the dependencies using the existing
`package-lock.json` without modifying it.

**Important:** Run this command inside `NatApp`, not the
parent repository directory.

### 4. Start the Application

Launch the Expo development server:

```bash
npx expo start
```

### 5. View the Application

Once the Expo server starts:

- Click the provided web link or press `w` to open the
  application in your browser.
- Scan the QR code using a compatible version of Expo Go
  on your mobile device to run the application on your phone.

If you do not have Expo Go installed, install it from your
device's app store. Expo Go is not required for web testing.

Keep the terminal running while using the application.
Press `Ctrl+C` to stop the server.

## Requirements

- Git
- Node.js (version 24 recommended)
- npm (included with Node.js)
- Expo Go (for mobile testing only)

## Troubleshooting

If dependencies fail to install, ensure that Node.js and
npm are installed correctly:

```bash
node --version
npm --version
```

If either is missing, follow the installation instructions
in Step 1.

Ensure that you are inside the `NatApp` directory before
installing dependencies:

```bash
npm ci
```

If you encounter the following error:

```text
PluginError: Failed to resolve plugin for module "expo-splash-screen"
```

Run the following commands from inside `NatApp`:

```bash
npm ci
npm ls expo-splash-screen
npx expo start --clear
```

You can also clear and reinstall dependencies from inside
`NatApp`:

**Windows (PowerShell):**

```powershell
Remove-Item -Recurse -Force node_modules
npm ci
```

**macOS/Linux:**

```bash
rm -rf node_modules
npm ci
```

Restart the Expo development server:

```bash
npx expo start --clear
```

If security or dependency warnings appear during
installation, review them using:

```bash
npm audit
```

Avoid running `npm audit fix --force` without reviewing
the proposed changes, as it may introduce breaking changes.

## Related Repositories

### Frontend Repository

This repository contains the React Native / Expo frontend application:

https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd

### Backend Repository

The backend API and server-side code can be found here:

https://github.com/438-Lost-N-found/Lost-N-Found-backend

## Operations

See the [operations runbook](docs/runbook.md) for local startup, deployment and rollback guidance, health checks, troubleshooting, and the planned admin-access demonstration.

## Project Status

The frontend and backend are currently being developed independently and are not yet integrated. As a result, neither repository depends on the other at this stage of development.

Both projects can be cloned, installed, and run separately:

- The frontend can be launched independently for UI and user experience development.
- The backend can be run independently for API, database, and server development.

Integration between the frontend and backend will be completed in a future update once the API connection layer is implemented.

## Lost and Found Listing Creation and Image Upload

Users can create LOST and FOUND listings directly from the homepage or their account page.

### Features

- Reusable LOST and FOUND listing creation form.
- Required title and description validation.
- Optional category and location fields.
- Authenticated listing creation.
- Image selection, preview, and removal.
- Support for up to five images per listing.
- JPEG, PNG, and WebP support with a 5 MB limit per image.
- Image upload progress and error handling.
- Retry support for remaining photos without recreating a confirmed listing during the same form session.
- Automatic homepage refresh after publishing.
- Cover photo rendering on the homepage.
- Uploaded photo rendering on the item details screen.
- Placeholder images for listings without photos.
- Accurate listing details retrieved from the backend.

### Environment Configuration

Create a `.env` file inside the `NatApp` directory using `.env.example` as a template.

For local development:

```properties
EXPO_PUBLIC_API_URL=http://localhost:8080
EXPO_PUBLIC_SUPABASE_URL=<supabase-project-url>
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
```

For production deployment, configure the API URL to use the deployed backend:

```properties
EXPO_PUBLIC_API_URL=https://lost-n-found-api-db9e.onrender.com
```

Never include the Supabase service role key in the frontend environment.

### Running Locally

Start the Spring Boot backend on port 8080.

From the `NatApp` directory, run:

```bash
npm ci
npx expo start --web --clear
```

Open http://localhost:8081 in a browser.

### Backend Dependencies

The listing creation and image upload functionality requires the following backend endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/items` | Retrieve listings |
| POST | `/api/v1/items` | Create a listing |
| POST | `/api/v1/items/{id}/photos` | Upload a listing photo |
| GET | `/api/v1/items/{id}/photos` | Retrieve listing photos |

Images are stored in a private Supabase Storage bucket and retrieved through temporary signed URLs generated by the backend.

### Automated Testing

Run the frontend test suite:

```bash
npm test -- --runInBand
```

Verify TypeScript compilation:

```bash
npx tsc --noEmit
```

Verified results:

- 6 test suites passed.
- 122 tests passed.
- 0 test failures.
- TypeScript compilation successful.

### Manual Verification

The following functionality was successfully verified locally:

- Google authentication.
- Listing creation through the homepage.
- Image selection and preview.
- Image upload to Supabase Storage.
- Homepage cover photo rendering.
- Accurate item details and image rendering.
- Listing and image persistence after browser refresh.
- Placeholder rendering for listings without photos.

### Known Limitations

- Native Android image uploads require additional verification.
- Production deployment requires the updated backend.
- Advanced image metadata sanitization is not implemented.
- Upload retry state is maintained during the current form session but does not survive a page reload.
- Full server-side upload idempotency is not implemented.

### Related Issues and Pull Requests

- [Frontend Issue #32 — Listing creation with image upload](https://github.com/438-Lost-N-found/Lost-N-Found-FrontEnd/issues/32)
- [Backend PR #39 — Authenticated listing creation](https://github.com/438-Lost-N-found/Lost-N-Found-backend/pull/39)
- [Backend PR #40 — Supabase image upload](https://github.com/438-Lost-N-found/Lost-N-Found-backend/pull/40)