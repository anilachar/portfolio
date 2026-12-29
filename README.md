# Anil Achar portfolio site

One page, plain HTML, CSS and JavaScript. No build step, no framework. Every file sits in this folder exactly as it should be uploaded.

```
index.html      the page (all the work is written into it)
styles.css      all styling
app.js          hover previews, tap to play, film filters
assets/         thumbnails, hero still, og image, grain tile, Anton font
```

## Look at it before you upload

Double-click `index.html`. It opens in the browser and works offline except the video players, which need internet.

## Put it on Vercel

You need two free accounts: GitHub (stores the files) and Vercel (serves the site). Vercel builds the page from the GitHub copy, so every time you change a file on GitHub, the live site updates by itself.

Do this on a laptop or a desktop, not a phone. If you don't have one, use the office or studio system, or send this folder to someone who has a machine. It takes about ten minutes.

### 1. GitHub account

1. Go to github.com and click Sign up.
2. Enter your email, a password and a username (for example `anilachar`). The username becomes part of the repo address, so pick something clean.
3. Verify the email code GitHub sends you. Answer the "how many teammates" question with whatever fits; the free plan is enough.
4. Skip the paid plans if it offers them.

A GitHub account is just storage for code with a web page in front of it. Nothing here is public that isn't already public: your videos are on YouTube, and the repo only holds this page and its images.

### 2. Put the files on GitHub

1. Click the + at the top right, then New repository.
2. Name it `portfolio`. Keep it Public (Vercel's free plan works with private repos too, but public is simpler). Don't add a README.
3. Click Create repository.
4. On the empty repo page click "uploading an existing file".
5. Drag in everything inside this folder: `index.html`, `styles.css`, `app.js` and the `assets` folder. Not the folder itself, the contents. The `assets` folder must keep its name, because the page looks for the images and the font inside it.
6. Click Commit changes.

### 3. Vercel

1. Go to vercel.com and click Sign up, then Continue with GitHub. Approve the access it asks for.
2. Click Add New, then Project.
3. Find `portfolio` in the list and click Import.
4. Framework Preset: Other. Build Command: leave empty. Output Directory: leave empty. Root Directory: leave as is.
5. Click Deploy. It takes about 30 seconds.

You get a link like `portfolio-anil.vercel.app`. Open it on your phone before you send it to anyone.

### 4. Make the link look better (optional)

In the project, go to Settings, then Domains. You can type a name you like, for example `anilachar.vercel.app`, and it will be yours if it's free. A custom domain like `anilachar.com` costs money; skip it for now.

### 5. Adding a music video or a film card

Copy one card block in `index.html` (the whole `<article class="card" ...>` element), paste it where you want it in the grid, and change three things: the YouTube ID in `data-video`, the title, and the film/label line. Also change `data-film` if it belongs to a film that already has a filter chip, or add a new chip above the grid with a matching name. The thumbnail is fetched from YouTube by ID if you use the pattern in `assets/work/`, or you can screenshot a frame and save it there yourself.

### 6. Changing the site later

Edit the file in GitHub (pencil icon), commit, and Vercel redeploys in about 30 seconds. To add a video: copy a card block in `index.html`, change the YouTube ID, the title and the film/label line, and add the matching thumbnail to `assets/work/`.

## What's in the work grid

Twelve lyrical videos from the Adobe portfolio: Maddane (3), My Name is KD (2), Love 2 Lassi (3), Salaga Suri Anna (2) and DHPM (2). No view counts are shown, because the numbers on the old pages disagree and they go stale.

The block above the grid is Loop (2026), a Kannada feature from HM Films, directed by Yashwantha, with Anil as editor. It plays the official trailer from A2 Music Official, whose description lists "Editor : Anil Achar". Film listings (Moviebuff, nowrunning) and a Cinema Express piece name him as editor too. The trailer is 2:21 and public; it is labelled "Official trailer" on the card so nobody mistakes it for his own cut.

Film editing, music videos and rough cuts are listed as services in the About column. There are no cards for them because he has no music video or rough cut sample yet. When he has a link, add it as a card the same way as the lyricals.

One video from the old portfolio, Permission Endhuko (Vedasya Music, Telugu), is no longer available on YouTube, so it is not in the grid. The poster design credit for it is in the About text. If it goes back up, add it as a card with its YouTube ID.
