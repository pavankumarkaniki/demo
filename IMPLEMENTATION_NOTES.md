# X2-iDoc – UI refresh notes

This project update applies the requested light-theme and learning-path polish while retaining the existing application structure and services.

## Changes
- Standardized the application on the CAD Paper light theme and removed theme-switch controls from the main and authentication headers.
- Refined module workspace surfaces, cards, progress nodes, buttons and badges with restrained purple/violet/cyan gradients, softer borders and shadows.
- Removed the `Unlock All Modules` progression bypass. Modules now follow the existing guided completion rules in each learning track.
- Updated the Playground command bar to use the refined workspace surface styling while preserving the existing Illustrator and Authoring tools.
- Kept existing authentication, API, Directus, module content and progress services intact.

## Run locally

1. Install the frontend dependencies in `UI_4` with `npm install`.
2. Start the frontend with `npm run dev`.
3. Install backend dependencies in `backend` with `npm install` and configure `backend/.env` from `backend/.env.example`.
4. Start the backend with `npm run dev` from `backend`.

Generated `node_modules`, build output, Git metadata and the local `backend/.env` file are intentionally not included in this source ZIP. Recreate dependencies with the package lockfiles and create your own local environment file from the example.
