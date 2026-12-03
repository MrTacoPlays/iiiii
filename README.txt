POCKET AUDIOBOOKS - ANDROID APP (version 1.1)

What changed: background playback (audio keeps going with the screen off, with a
lock-screen / notification player), progress saved natively, and a fixed signing
key so new versions install OVER the old one.

UPDATE YOUR EXISTING REPO
1. Unzip this. Open your repo on github.com, Add file > Upload files.
2. Drag in all of these: package.json, package-lock.json, capacitor.config.json,
   build-web.mjs, patch-android.mjs, and the src, assets and signing folders.
   Files with the same name are replaced. Click Commit changes.
3. Replace the build file: in the repo open .github/workflows/build-apk.yml,
   click the pencil icon, select all, paste the text from WORKFLOW-build-apk.yml.txt,
   Commit changes.
4. Actions tab > wait for the green check > download Pocket-Audiobooks-apk.

INSTALLING
The FIRST time you install this version, uninstall the old app first (it was signed
with a different key, so Android won't update it; your old books will be removed).
From then on every new version installs over the top and keeps your books and progress.
On Android 13+, tap Allow when it asks about notifications: that is what keeps audio
playing in the background.
