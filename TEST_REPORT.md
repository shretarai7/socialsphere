# Test report (26 Dec 2026)

## Results
| Check | Result |
|---|---|
| Backend integration tests (`npm test`, MongoDB 8.3.18, Cloudinary mocked) | 10 passed, 0 failed |
| Frontend production build | Passed |
| Browser run (Chromium, local MongoDB): signup, text post, like, liked-by, comment, delete comment with confirmation, reload keeps session, search a user, edit bio, 375px feed | Completed, no page errors, no horizontal overflow |

Not tested: MongoDB Atlas, real Cloudinary uploads, submitting an image from the browser, real phones, deployed site.

## Final audit
- Browser at 375px: login, Load more (8 to 11), image preview, remove, cancel, post edit, logout; no overflow on login, feed, Explore or profile.
- Fixed: removing or cancelling a selected image blanked the app (Composer.jsx).
- No Tailwind, no secrets found, two models, `.gitignore` now covers `.env.*`.

## Feature comparison with the assignment
**Complete and tested:** register, login, protected routes, bcrypt, text/image/both posts (API, mocked upload), empty post rejection, like/unlike without duplicates, comments and moderation, owner-only post delete, profile edit, pagination, two collections, user search, post search, suggested users.

**Implemented, only partly tested:** profile picture upload in a browser, loading/error/empty states.

**Pending:** Atlas and Cloudinary setup, live upload check, GitHub push, deployment.

## Known limitations
- Replaced or deleted images remain in Cloudinary.
- The token is stored in web storage.
- All comments load with each post, and a very busy post could approach MongoDB's 16 MB document limit.
- Post and people search are unindexed pattern matches.
- Suggested users are the newest members.
- Login and signup share a limit of 20 attempts per 15 minutes per IP address.

## GitHub submission
Create an empty public repository on GitHub, then from the project folder:

    git init
    git add .
    git status    # confirm no .env or node_modules
    git commit -m "SocialSphere"
    git branch -M main
    git remote add origin <your-repository-url>
    git push -u origin main

## Deployment URLs
Not deployed yet. Follow the Deployment section in README.md, then record:
- Frontend:
- Backend:
- Repository:

## UI redesign check (supersedes counts and gaps above where they differ)
- Backend tests: 11 passed, 0 failed (adds trending hashtags). Frontend build passed.
- Chromium, local MongoDB, Cloudinary replaced by a stand-in: signup, logout, login, text / image / text+image posts, preview cancel and remove, like, unlike, comment, trending-topic search.
- No horizontal overflow on Home, Explore and Profile at 820px and 375px; no page errors.
- Still untested: real Cloudinary uploads, profile picture upload in a browser, real devices, deployment.

## Feed filter tabs
- Added Most Liked and Most Commented. Backend tests: 12 passed, 0 failed.
