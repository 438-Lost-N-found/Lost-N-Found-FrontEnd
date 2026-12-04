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