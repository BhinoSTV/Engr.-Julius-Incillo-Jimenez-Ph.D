# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/620f7631-f4f9-4f1a-ac35-0d14907ee6c6

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/620f7631-f4f9-4f1a-ac35-0d14907ee6c6) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/620f7631-f4f9-4f1a-ac35-0d14907ee6c6) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Names in the games: rules, reports and blocking

Google Play requires this of apps where people can see what others typed.

- **Rules** (`/games/rules`, `src/pages/GameRules.tsx`): agreed to once, before choosing a player name or making or joining a class ladder. After a change people must agree to again, raise `RULES` in `worker/moderation.js`.
- **Report or hide**: the flag beside a name. Hiding stays on that device. `/report` is for anything else. Who sent a report is not stored.
- **Review**: the administrator opens **Reports** in the LMS (`/ADAL/reports`), which asks this Worker through the `ClassRanking` entrypoint. A name can be kept or replaced, or the player suspended. Scores stay.
- **Class ladders**: the teacher can remove a student and block them from joining again.

Deploy this Worker before the LMS when both change.
