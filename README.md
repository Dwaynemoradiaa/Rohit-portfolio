# Rohit Moradiya · Engineering portfolio

In the downloadable ZIP, open `dist/index.html` to explore the site on your computer. For a local web preview, run `python -m http.server 8000 --directory dist` from the extracted folder and open `http://localhost:8000`.

## Edit in a browser

1. Open **Site information & source** in the footer, then **Open editing desk**.
2. Choose **Profile & contact**, **Projects** or **Journal notes**. Type your changes. **Preview draft** opens a separate preview.
3. Choose **Download content.js**. Replace `dist/content.js` with that file and reload to see the changes in the main site. If the site is hosted on GitHub and Render, commit the replacement in GitHub. You can also upload the file in your portfolio chat to update the hosted copy.

In the hosted source repository, the same editable web files live under `web/`. The hosted worker serves that site and the music API.

The editing desk saves drafts in the current browser. **Download draft backup** and **Import draft backup** let you move a draft between devices. A public visitor's draft stays in their browser. Published changes come from the account that controls the site or its repository. When opening local files directly, browser storage policies vary. Use the local web preview if the editing desk reports that storage is unavailable.

## Music desk

Open **Manage songs** in the listening room, choose an audio file (up to 32 MB), enter the title and optional artist, and select **Add song**. The hosted portfolio saves the audio to the signed-in owner’s playlist. Use the arrow buttons to change the playback order or **Edit** to correct a title or artist.

This portable static edition stores uploads in the current browser. To include the same songs on GitHub and Render, select **Export playlist**, replace `dist/playlist.js` in the repository with the download, and commit the change. A fresh browser loads that published playlist. The hosted desk can also export its songs to the portable edition.

## Publish on Render

1. Extract the ZIP. Upload `dist`, `scripts`, `render.yaml` and `README.md` to a GitHub repository. The repository's top level should show `render.yaml`.
2. In Render choose **New → Blueprint**, connect the repository and review the static site. The included Blueprint supplies the build command and publish directory. Choose an available service name if prompted.
3. For manual setup, choose **New → Static Site**. Leave Root Directory blank, enter `python3 scripts/package_source.py --render` as the Build Command, and enter `render-static` as the Publish Directory. Environment Variables can stay empty.
4. Deploy, then open the site's assigned Render URL. With auto-deploy enabled, new commits publish the updated site.

## Where to make changes

| File | Content |
| --- | --- |
| `dist/content.js` | Projects, journal articles, profile links, credentials, music playlist and fallback contribution data |
| `dist/index.html` | Personal profile, education and listening room layout |
| `dist/assets/Rohit-Moradiya-Resume.pdf` | Downloadable public résumé |
| `dist/style.css` | Colors, typography, responsive layouts and themes |
| `dist/art.js` | Interactive copper sculpture |
| `dist/app.js` | Archive, reader, labs, calendar, contact and sound desk |
| `dist/editor.html`, `dist/editor.js`, `dist/drafts.js` | Browser editing desk and local draft preview |

Provide a real booking link in the editing desk to enable direct scheduling. With that field empty, the contact form prepares a time-zone-aware email request. Add a credential with its issuer-provided public verification URL when one is available.

The contribution calendar tries to refresh from the public GitHub Contributions API and keeps the most recent successful result. A dated, bundled calendar is available offline. Three original instrumental tracks, the font, project dashboard captures and the résumé are bundled.

Run `python scripts/package_source.py` after local edits to refresh the site's source-download ZIP. The archive omits its own nested ZIP. Render runs the same command during deployment. Hash-based project and journal links work on static hosting.
