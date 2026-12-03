// Applies this app's Android settings to the generated android/ project: background-playback permissions,
// notification permission prompt, and a fixed signing key (so updates install over the old app and keep your books).
import { readFileSync, writeFileSync } from 'node:fs';

function edit(path, fn) {
  const before = readFileSync(path, 'utf8');
  const after = fn(before);
  if (after === before) throw new Error('Patch did not change ' + path);
  writeFileSync(path, after);
}
function swap(s, from, to) {
  if (!s.includes(from)) throw new Error('Pattern not found: ' + from.slice(0, 40));
  return s.replace(from, to);
}

edit('android/app/build.gradle', s => {
  s = swap(s, 'versionCode 1\n        versionName "1.0"', 'versionCode 2\n        versionName "1.1"');
  return swap(s, '    buildTypes {\n        release {', `    signingConfigs {
        debug {
            storeFile file('../../signing/debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        release {`);
});

edit('android/app/src/main/AndroidManifest.xml', s => swap(s,
  '    <uses-permission android:name="android.permission.INTERNET" />',
  `    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />`));

writeFileSync('android/app/src/main/java/com/mrtaco/pocketaudiobooks/MainActivity.java', `package com.mrtaco.pocketaudiobooks;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Android 13+ needs permission to show the now-playing notification that keeps audio alive in the background.
        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
        }
    }
}
`);
console.log('android project patched');
