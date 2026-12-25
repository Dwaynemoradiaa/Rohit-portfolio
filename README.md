# Rohit Moradiya · Engineering portfolio

In the downloadable ZIP, open `dist/index.html` to explore the site on your computer. For a local web preview, run `python -m http.server 8000 --directory dist` from the extracted folder and open `http://localhost:8000`.

## Edit in a browser

1. Open **Site information & source** in the footer, then **Open editing desk**.
2. Choose **Profile & contact**, **Work experience**, **Technical skills**, **Projects** or **Journal notes**. Type your changes. **Preview draft** opens a separate preview.
3. Choose **Download content.js**. Replace `dist/content.js` with that file and reload to see the changes in the main site. If the site is hosted on GitHub and Render, commit the replacement in GitHub.

The editing desk saves drafts in the current browser. **Download draft backup** and **Import draft backup** let you move a draft between devices. A public visitor's draft stays in their browser. Published changes come from the account that controls the site or its repository. When opening local files directly, browser storage policies vary. Use the local web preview if the editing desk reports that storage is unavailable.

## Shared music

Every fresh visit starts with the same published playlist. City of Stars, The Flower Garden, Young and Beautiful (Antonin Charvat, 0:48–1:48), and Agape stream through the YouTube player. If the YouTube player cannot load a recording, the site tries the same song in Spotify. Spotify may supply a shorter preview, including for the one-minute selection. Visitors can listen without uploading any files. Use an HTTP or HTTPS address for playback. The recordings require internet access and availability in the listener’s region.

The player requests playback when the page is visible. If the browser blocks sound, it retries on an interaction. Use the play button or click a track title to open the playlist. Closing a playing video pauses it. The site remembers volume and mute preferences for YouTube and local audio. Spotify has its own controls.

To add more recordings, open **Music desk** in the footer. Choose an audio file up to 32 MB, enter a title and optional artist, then select **Add song**. Use the arrows to reorder the playlist. These changes stay on this device. To share them with everyone, choose **Export playlist**, replace `dist/playlist.js` with the download and commit it to GitHub. Only publish audio you have permission to distribute. You can also edit the video IDs and optional start/end times in that file directly.

## Publish on Render

1. Extract the ZIP. Upload `dist`, `scripts`, `render.yaml` and `README.md` to a GitHub repository. The repository's top level should show `render.yaml`.
2. In Render choose **New → Blueprint**, connect the repository and review the static site. The included Blueprint supplies the build command and publish directory. Choose an available service name if prompted.
3. For manual setup, choose **New → Static Site**. Leave Root Directory blank, enter `python3 scripts/package_source.py --render` as the Build Command, and enter `render-static` as the Publish Directory. Environment Variables can stay empty.
4. Deploy, then open the site's assigned Render URL. With auto-deploy enabled, new commits publish the updated site.

## Where to make changes

| File | Content |
| --- | --- |
| `dist/content.js` | Work experience, technical skills, projects, journal articles, profile links, credentials and fallback contribution data |
| `dist/index.html` | Personal profile, education and listening room layout |
| `dist/assets/Rohit-Moradiya-Resume.pdf` | Downloadable public résumé |
| `dist/style.css` | Colors, typography, responsive layouts and themes |
| `dist/art.js` | Motion and pointer interactions for the sculpture |
| `dist/app.js` | Archive, reader, labs, calendar, contact and navigation |
| `dist/playlist.js`, `dist/player.js` | Shared tracks and playback controls |
| `dist/editor.html`, `dist/editor.js`, `dist/drafts.js` | Browser editing desk and local draft preview |

Provide a real booking link in the editing desk to enable direct scheduling. With that field empty, the contact form prepares a time-zone-aware email request. Add a credential with its issuer-provided public verification URL when one is available.

The contribution calendar tries to refresh from the public GitHub Contributions API and keeps the most recent successful result. A dated, bundled calendar is available offline. The fonts, older original instrumentals, project images and résumé are bundled. The source ZIP contains links to the shared recordings.

Run `python scripts/package_source.py` after local edits to refresh the site's source-download ZIP. The archive omits its own nested ZIP. Render runs the same command during deployment. Hash-based project and journal links work on static hosting.
