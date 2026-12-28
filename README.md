# GameForge Studio

![GameForge Studio logo](editor/logo.svg)

GameForge Studio is an experimental cross-platform 3D scene editor starter for Android, tablets, and desktop browsers.

## Current MVP
- Interactive 3D viewport with grid, camera orbit, and primitive creation
- Hierarchy and object selection
- Inspector for transform editing
- Play/stop preview mode
- Save and load scenes as JSON
- Responsive layout for touch and desktop
- Android APK wrapper using Android WebView
- GitHub Actions debug APK build

> This is an early-stage original engine/editor project, not a feature-complete Unity replacement. Physics, animation, scripting, asset pipeline, native rendering, and desktop installers are planned future milestones.

## Run on desktop
Open `editor/index.html` in a modern browser with internet access (Three.js is loaded from a CDN), or serve the repository root with any static HTTP server and open `editor/`.

## Build Android APK
Push to GitHub. The workflow **Android Debug APK** builds a debug APK and uploads it as an artifact. You can also run it manually from Actions.

## Requirements
- Android Studio / Android SDK (compile SDK 35)
- JDK 17
- Gradle 8.9 (GitHub Actions installs Gradle)

## Project layout
- `editor/index.html` — shared responsive 3D editor
- `android/` — Android WebView application wrapper
- `.github/workflows/android.yml` — APK build workflow

## License
MIT
