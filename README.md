# Luca Bonnici’s personal site

This is a standalone website for [dodaflop1.github.io](https://dodaflop1.github.io/). It uses plain HTML, CSS and JavaScript. GitHub Pages serves the files directly. Keep the empty `.nojekyll` file in place. There’s no build command or paid hosting plan to set up.

**Review the site and approve the portrait before publishing.** The first push to a public repository makes the files and their history public, even if you haven’t turned on Pages yet.

## Preview on Windows

1. In File Explorer, open the **Dodaflop1.github.io** folder that contains `index.html`.
2. Double-click `index.html` to open Home in your browser. Scroll through the three projects, try **Say hello** on Fives’ rooftop and switch themes. Follow **Explore Weir** to try the example. Make the browser narrow to check the phone layout.
3. Review the [portrait](assets/photos/luca-800.jpg), bio, school and project descriptions on About. Open the [personal card](assets/social/home.jpg) and [Weir card](assets/social/weir.jpg) to check the artwork for shared links. Social networks can only fetch these cards after publication.
4. For the commands below, right-click a blank area **inside this folder** and choose **Open Git Bash here**. On Windows 11, look under **Show more options**. If the command is missing, install [Git for Windows](https://gitforwindows.org/). Run one line at a time and press Enter after each.

## Change the words or links

| To change | Open |
| --- | --- |
| Introduction, portrait and three project stories | `index.html` |
| Project description and installation | `weir.html` |
| Signal walkthrough | `how-it-works.html` |
| Implementation details and numerical comparison | `technical.html` |
| Bio, projects and portrait description | `about.html` |
| Contact page | `contact.html` |
| Shared links, navigation and footer | `assets/site.js` |
| Shared colours, spacing and layout | `assets/site.css` |
| Homepage portrait and project layout | `assets/portfolio.css` |

1. Right-click the relevant file, then choose **Open with → Notepad**. Use **Ctrl+F** to find a few words from the page.
2. Edit the words between the HTML tags, leaving the angle brackets in place. For a link in JavaScript, change only the web address inside the quotes.
3. For browser tabs and link previews, check the `<title>`, description and `og:` and `twitter:` tags near the top of the HTML file. If you change a repeated fact like Weir’s version, search every HTML file for the old text.
4. Press **Ctrl+S**, then **Ctrl+F5** in your browser. Test any changed links.

## Replace or reuse the portrait

Home and About use the same six files. The browser picks a size and format for each screen. Home adds the black and white treatment and the orange background in CSS. The social card is a separate image.

1. Keep original photos **outside the website folder**. Choose a solo portrait you have permission to publish. Zoom in to check for faces in the background, house numbers, number plates, papers and screens. Check reflections too.
2. In Lightroom, crop upright to **4 × 5**. Export a JPEG, ideally at least 1200 × 1500 pixels, with location and camera metadata excluded. Back up the current `assets/photos/` outside the site before replacing it.
3. In Git Bash, run `ffmpeg -version`. If it says “command not found”, use a Windows build linked from [FFmpeg’s download page](https://ffmpeg.org/download.html). Extract it, locate the folder containing `ffmpeg.exe`, and run `export PATH="/c/Tools/ffmpeg/bin:$PATH"`, replacing the example folder with yours. This lasts for the current Git Bash window.
4. From the website folder, run the command below. Replace the example path with the location of your export. Keep the quotes around the path.

   ```bash
   bash tools/portrait.sh 'C:/Pictures/portrait.jpg'
   ```

5. The script replaces the 400, 800 and 1200 pixel wide versions in `assets/photos/` in both WebP and JPEG. It removes embedded camera and location metadata. Inspect the results and update the `alt` descriptions in both `index.html` and `about.html`.
6. The homepage outline fits the current photo. When you switch to a different shot, open `index.html`, find `class="cover-photo silhouette"` and change it to `class="cover-photo"`. This uses a rounded frame that works with any upright photo. Save, refresh and check both desktop and phone layouts.
7. To replace the image shown when sharing Home, About or Contact, save a **1200 × 630** JPEG over `assets/social/home.jpg`. Export without metadata and check the result for private details. Review `og:image:alt` and `twitter:image:alt` in all three HTML files. Changing the portrait alone leaves the old social card in place.
8. To reuse a photo elsewhere, copy the complete `<picture>…</picture>` block from About. To keep the existing set and add a new one, replace `luca-` with a different prefix in a copy of the portrait script before running it. Use that prefix in the copied picture block, then check its description.

## Publish for the first time

### 1. Create an empty repository

After approval, sign in as **Dodaflop1** and open [New repository](https://github.com/new). Set the owner to **Dodaflop1**, name it **Dodaflop1.github.io** and choose **Public** for free Pages hosting. Leave the README, .gitignore and licence options off. Click **Create repository**. GitHub’s [guide for uploading existing files](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) explains why the repository should start empty.

### 2. Prepare the local files

Open Git Bash in the site folder. This copy already has a local Git repository on `main`. If you copied just the files to a new folder without the hidden `.git` directory, run `git init -b main` there first.

```bash
git rev-parse --show-toplevel
git status --short --branch --untracked-files=all
```

The first line should end with `/Dodaflop1.github.io`. Check that the list contains only files you want public. Move any private files or backups out of the folder before continuing.

Git records an author for each saved version, called a commit. For privacy, copy the no-reply address from [GitHub’s email settings](https://github.com/settings/emails) and replace the placeholder below before running the commands. These [author settings](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) apply only to this folder.

```bash
git config user.name "Luca Bonnici"
git config user.email "PASTE_YOUR_GITHUB_NOREPLY_ADDRESS_HERE"
git add .
git status --short
```

### 3. Upload the approved site

Review the file list again. The last command below uploads everything in the commit. If prompted, finish signing in to GitHub in your browser.

```bash
git commit -m "Publish Luca Bonnici’s personal site"
git remote add origin https://github.com/Dodaflop1/Dodaflop1.github.io.git
git push -u origin main
```

### 4. Turn on GitHub Pages

1. Open the repository’s [Settings → Pages](https://github.com/Dodaflop1/Dodaflop1.github.io/settings/pages).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**. Select **main** and **/ (root)**, then **Save**. If these settings are already active, leave them in place.
3. Allow [up to ten minutes](https://docs.github.com/en/pages/quickstart), then open [the homepage](https://dodaflop1.github.io/) in a private browser window. If it’s missing, check the repository’s **Actions** tab and confirm that `index.html` is at the top level of `main`. See [GitHub’s Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. In [your GitHub profile settings](https://github.com/settings/profile), enter `https://dodaflop1.github.io/` in the URL field and click **Update profile**.

## Publish later edits

Preview your changes, then open Git Bash in this folder. The commands below include edits to existing files. If you’ve added a new file, run `git add "path/to/file"` with its actual path first. Check the file list before committing. Replace the message with a brief description of your changes.

```bash
git add --update
git status --short
git commit -m "Update the About page"
git push
```

Each push to `main` updates the site automatically.

## Use a custom domain later

Keep the same files and repository. The pages use relative links, so no rebuild is needed. Substitute a domain you own for `yourname.dev`.

1. In your **account** [Pages settings](https://github.com/settings/pages), select **Add a domain**. Enter the domain. Copy GitHub’s TXT record to the DNS settings at your domain provider. Return to GitHub and click **Verify**. Keep the TXT record in place. See [domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
2. In the **repository** under **Settings → Pages → Custom domain**, enter `yourname.dev` without a protocol or slash and save. GitHub adds a `CNAME` file to `main`. Run `git pull --ff-only` locally to bring that file into your copy.
3. At your domain provider, create four **A** records for the root domain (usually called `@`), one each for `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. For `www`, add a **CNAME** pointing to `dodaflop1.github.io`. Check [GitHub’s current DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before making changes. Avoid wildcard records.
4. DNS can take up to 24 hours to update. Once the certificate is ready, select [Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) in the repository’s Pages settings. Test both addresses.
5. Replace `https://dodaflop1.github.io` with your new HTTPS address in the HTML metadata so shared cards point directly to the new domain. Publish these edits using the commands above and update your GitHub profile URL.

## Complete file list

The site contains 32 files. The illustrations run locally in the browser. The points are illustrative and the greeting is a local animation. Neither sends a request to a trading service or to Fives.

| Folder | Files | Purpose |
| --- | --- | --- |
| Top level | `index.html`, `about.html`, `contact.html` | Personal pages |
| Top level | `weir.html`, `how-it-works.html`, `technical.html` | Weir project pages |
| Top level | `README.md`, `.gitattributes`, `.nojekyll` | Instructions, line endings and Pages settings |
| `assets/` | `site.css`, `site.js`, `mark.svg` | Shared styles, navigation, controls and browser icon |
| `assets/` | `portfolio.css`, `grain.png`, `portfolio.js` | Cover design, texture and scrolling |
| `assets/` | `signals.js`, `skyline.js`, `rooftop.js` | Wave, point cloud, town, laptop and bird |
| `assets/` | `example.js`, `walkthrough.js` | Interactive example and signal walkthrough |
| `assets/fonts/` | `geist.woff2`, `geist-mono.woff2`, `OFL.txt` | Local fonts and their licence |
| `assets/photos/` | `luca-400.webp`, `luca-800.webp`, `luca-1200.webp` | Three portrait sizes |
| `assets/photos/` | `luca-400.jpg`, `luca-800.jpg`, `luca-1200.jpg` | Matching JPEG alternatives |
| `assets/social/` | `home.jpg`, `weir.jpg` | Personal and project link previews |
| `tools/` | `portrait.sh` | Photo resizing tool for Git Bash |
