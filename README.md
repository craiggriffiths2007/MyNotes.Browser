# MyNotes.Browser

MyNotes is a personal note-taking application for Android, with a browser companion for viewing notes synchronised through Google Drive.

[**Open MyNotes in your browser**](https://mynotes.craiggriffiths.co.uk/) · [**Get MyNotes on Google Play**](https://play.google.com/store/apps/details?id=com.craiggriffiths.mynotes)

## Features

- Browse notes by date or search by title.
- View formatted reports, photographs, drawings and videos.
- Browse media using the individual media counters and navigation controls.
- Download individual attachments or all items of a selected media type as a ZIP archive.
- Export drawings as PNG images and note data as JSON.
- Print notes or save them as PDF using your browser.

## Getting started

1. Install [MyNotes for Android](https://play.google.com/store/apps/details?id=com.craiggriffiths.mynotes).
2. In the app's Settings, select Google Drive synchronisation and connect your Google account.
3. Synchronise your notes.
4. Open [mynotes.craiggriffiths.co.uk](https://mynotes.craiggriffiths.co.uk/) and connect using the same Google account.

The browser companion is read-only: create and edit notes in the Android app.

## Your notes, your storage

The Google Drive integration uses Google's application data folder (`appDataFolder`) rather than a separate MyNotes storage server. The browser requests access to that application-specific data, not general access to your personal Drive files.

Google access tokens are held in browser memory by the application and are not persisted by it. Media downloads and exports are generated locally in the browser. Disconnecting clears the application's active session.

[Privacy policy](https://craiggriffiths.co.uk/MyNotesPrivicyPolicy.html)

## About this repository

This public repository contains the published static assets of the MyNotes browser companion, built with C#, .NET and Blazor WebAssembly and hosted using GitHub Pages. It is a deployment repository, not the full Android or server-side application source repository.

The Google OAuth client ID used by the browser is a public application identifier, not a client secret. Google account authorisation is still required to access a user's notes.

## Links

- [MyNotes browser companion](https://mynotes.craiggriffiths.co.uk/)
- [MyNotes on Google Play](https://play.google.com/store/apps/details?id=com.craiggriffiths.mynotes)
- [Developer website](https://craiggriffiths.co.uk/)
