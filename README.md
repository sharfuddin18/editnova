# EditNova for HATO: front page

[![EditNova: from one ring to a whole campaign](share.jpg)](https://sharfuddin18.github.io/editnova/)

**[Open the live page](https://sharfuddin18.github.io/editnova/)**

The animated front page of EditNova, HATO The Ring Studio's own studio for photos, videos and designs. As you scroll, one thread of gold passes through a ring, leads to a photo shoot and links every part of the story.

## What is here

This repository holds only the front page. EditNova itself, with its editor and logins, is private and does not run here.

```text
editnova/
├── index.html     The page and its words
├── style.css      Colours, type and layout
├── welcome.js     The gold thread, drawn with three.js
├── welcome/       Pictures made with EditNova
├── logo/          Official HATO logos
├── vendor/        three.js 0.170
├── share.jpg      Preview picture for shared links
└── icon.png       Browser tab icon
```

## How it works

- A curve is laid out from the positions of the text and pictures, then turned into a ribbon of metal lit by soft studio lights.
- Scrolling decides how far the gold may run. It passes in front of some pictures and behind others, so it feels like one scene.
- The layout is measured again when the window changes, on laptops and phones.
- If a device can't draw the animation, a still picture takes its place. The "reduce motion" setting is respected.
- There is no framework, no build step, no form and no tracking code. Fonts come from Google Fonts.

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

[three.js](https://threejs.org/) is used under the MIT licence, included in `vendor/three-LICENSE.txt`. Bodoni Moda and Comfortaa are open fonts, served by Google Fonts.
