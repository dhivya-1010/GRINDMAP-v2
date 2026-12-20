# TODO: Remove LeetCode, Add GitHub, Integrate Backend and Frontend

## Step 1: Remove LeetCode from Frontend (App.js)

- [x] Remove 'leetcode' from usernames state
- [x] Remove 'leetcode' from platformData state
- [x] Remove LeetCode from platforms array
- [x] Update fetchAll function: Remove LeetCode-specific fetch logic
- [x] Update totalSolved calculation: Remove LeetCode contribution
- [x] Update getPlatformPercentage: Remove LeetCode case
- [x] Update hasSubmittedToday: Remove LeetCode check
- [x] Update rendering: Remove LeetCode details section

## Step 2: Add GitHub to Frontend (App.js)

- [x] Add 'github' to usernames state
- [x] Add 'github' to platformData state
- [x] Add GitHub to platforms array with appropriate color
- [x] Update fetchAll to call backend API for all platforms instead of direct fetches

## Step 3: Integrate Backend and Frontend

- [x] Edit scrape.routes.js to add POST /scrape endpoint that accepts platform and username, calls scraper service, normalizes data, and returns JSON
- [x] Ensure backend server is set up (check app.js and server.js)
- [x] Update frontend fetchAll to POST to backend /api/scrape for each platform
- [x] Handle CORS if necessary (add cors middleware in backend)

## Step 4: Testing and Followup

- [x] Start backend server
- [x] Run frontend and test data fetching
- [x] Verify GitHub data is displayed correctly
- [x] Ensure no errors from removed LeetCode code
