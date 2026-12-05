# NutriHealth AI — APK and web companion

This repository contains the **compiled Android APK** supplied for the project and a separate, static web companion. The original Flutter source code was not supplied and cannot be rebuilt from these files.

## Contents

- [APK release asset](https://github.com/Devanshsinghhh/NutriHealth-AI-App/releases/download/v1.0.0-apk/base.apk) — original Android package (49,025,744 bytes; SHA-256 `9e4f668fd513cd57dbe357cc6dd7001ec3bd382525c968a4d0cd53d47e553a53`). GitHub stores this large binary as a release asset, rather than a tracked repository file.
- `index.html`, `styles.css`, `app.js` — local web page with a searchable food explorer and APK download.
- `foods.json` — valid nutrition rows extracted from the CSV packaged in the APK. Six malformed CSV rows were skipped by the web companion.

## Run the web companion locally

From this directory:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/>. The webpage runs in a browser; the APK runs on Android. Serving the APK on localhost does not make the Flutter app run in the browser.

## Android installation

Download `base.apk` from the [release](https://github.com/Devanshsinghhh/NutriHealth-AI-App/releases/tag/v1.0.0-apk) or the web companion and install it on a compatible Android device if you trust the APK and its origin. This repository does not contain a source build or a verified release pipeline.

Nutrition values come from the APK's bundled dataset and are shown for project demonstration. They are not medical advice.
