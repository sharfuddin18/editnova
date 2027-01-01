# EditNova for HATO

[![EditNova: from one ring to a whole campaign](share.jpg)](https://sharfuddin18.github.io/editnova/)

**[Open the live page](https://sharfuddin18.github.io/editnova/)**

EditNova is HATO The Ring Studio's own studio for photos, videos and designs. It runs in any modern browser, on a phone or computer. As you scroll, one thread of gold passes through a ring, leads to a photo shoot and links every part of the story.

## What is here

The front page, and EditNova's free web edition in `studio/`. The laptop edition, with logins and larger AI models, is private and is not here.

```text
editnova/
├── index.html, style.css, page.js, welcome.js   The front page and its gold thread
├── welcome/, logo/, vendor/                      Pictures, official logos, three.js 0.170
└── studio/                                       The editor
    ├── app.js, render.js, tools.js, extras.js    The editor itself
    ├── lite.js                                   Keeps work in the browser; photos, sound and video
    ├── ai.js, ort/, models/                      Photo AI that runs on the visitor's device
    ├── fonts/, img/                              Free fonts and HATO's pictures
    ├── sw.js, app.webmanifest                    Home-screen app and offline use
    └── LICENCES.md                               Every free part and its licence
```

## Privacy

There is no server, login, cookie, form or tracking code. Designs, photos, videos and recordings stay in the visitor's own browser, and the page is not allowed to contact any other website. Clearing the browser's data also clears the designs, so use **My work > Keep a copy of my work**.

## Run it on your computer

You need [Python 3](https://www.python.org/downloads/) or any other small web server. Opening `index.html` directly will not work, because browsers block modules from local files.

```sh
git clone https://github.com/sharfuddin18/editnova.git
cd editnova
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Changes

The files are built from the private EditNova repository, so edits made here would be replaced by the next build. Please open an issue instead. GitHub Pages publishes the `main` branch within a minute or two.

## Rights and credits

The HATO name, logo and ring photos belong to Serene Facets Private Limited. Please don't copy or reuse them, or this page's design. HATO: [hatoringstudio.com](https://www.hatoringstudio.com) · Indiranagar · Commercial Street, Bengaluru

[three.js](https://threejs.org/) is used under the MIT licence, included in `vendor/three-LICENSE.txt`. The editor's free parts and fonts are listed in `studio/LICENCES.md` and `studio/fonts/README.md`.

Developed by CodeMaster AI / Sharfuddin 18.
