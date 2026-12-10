# Publish on GitHub Pages

The build and preview are local until you push the source. Follow these steps when you are ready for the site to be public.

1. Sign in to GitHub. Click **+ → New repository**. Set the owner to your account and name the repository `<username>.github.io`, using your exact GitHub username. Choose **Public** and leave the README, license, and gitignore initialization boxes unchecked. Click **Create repository**. If that name already exists, inspect it before proceeding.
2. Open Terminal in the supplied `site/` folder. This folder is the repo root. Build locally, then initialize and push the source. Copy the repository URL from the new repo's **Quick setup** panel.
   ```sh
   python3 build5.py
   git init -b main
   git add .
   git status --short
   git commit -m "Build portfolio site"
   git remote add origin https://github.com/<username>/<username>.github.io.git
   git push -u origin main
   ```
   Before committing, check the staged list for private material, credentials, and scratch images. The build outputs are ignored. The existing workflow builds from this repository root.
3. In the repo, click **Settings → Pages**. Under **Build and deployment → Source**, select **GitHub Actions**. The repository already has `.github/workflows/deploy.yml`, so skip the suggested templates. [GitHub Pages source settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
4. Click **Actions → Build and publish the site** and open the first run. Wait for **build** and **deploy** to turn green. If the first run happened before Pages was enabled, select the workflow and click **Run workflow**, choose `main`, then click **Run workflow** again.
5. Set `SITE_URL` in `content.json` to `https://<username>.github.io/`, then commit and push. This makes link previews on LinkedIn and Slack show the painting.
6. In **Settings → Pages**, click **Visit site**, or open `https://<username>.github.io/`. Check the site on desktop and phone, including the email-app handoff.
7. Optional later: in your GitHub account **Settings → Pages**, verify the domain. In the repository **Settings → Pages → Custom domain**, enter it and click **Save**. Add the required records with your DNS provider and turn on **Enforce HTTPS** when available. [GitHub custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
8. Once the new URL works, replace the old Vercel link in your LinkedIn profile, GitHub profile README, CV header, and Overleaf source. Rebuild or re-export the CV and any Overleaf documents that display the link. Leave the old Vercel deployment and its repository as they are.
