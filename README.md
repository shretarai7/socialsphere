# SocialSphere
A mini social networking app built with the MERN stack.

## Features
JWT signup/login, public feed with Load more, text and/or image posts, edit/delete own posts, likes, comments (author or post owner can delete), editable profiles, Explore with people and post search, suggested users, liked-by list, Most Liked and Most Commented tabs, trending hashtags, delete confirmations, responsive layout.

## Stack
React, Vite, React Router, Axios, CSS3, Lucide / Node, Express, Mongoose / MongoDB Atlas / Cloudinary

## Structure
`backend/` config, controllers, middleware, models, routes, utils
`frontend/src/` components, pages, context, hooks, services, styles

## Run locally (Node 20+)
```
cd backend && npm install && cp .env.example .env && npm run dev
cd frontend && npm install && cp .env.example .env && npm run dev
```

## Environment variables
| Variable | Where to get it |
|---|---|
| MONGO_URI | Atlas: create a cluster and database user, Connect > Drivers. Add `/socialsphere` as the database name |
| JWT_SECRET | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| CLOUDINARY_* | Cloudinary dashboard, API keys |
| CLIENT_URL | Frontend origin, no trailing slash (comma-separate several) |
| VITE_API_URL | Backend URL ending in `/api` |

## API
All routes need `Authorization: Bearer <token>` except register and login.

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/posts/trending`, `GET /api/users/search?q=`, `GET /api/users/suggested`
- `GET /api/posts?before=<lastPostId>&user=&q=&sort=liked|commented&skip=`, `POST /api/posts` (multipart `text`, `image`)
- `GET|PUT|DELETE /api/posts/:id`
- `POST /api/posts/:id/like` (toggles)
- `POST /api/posts/:id/comments`, `DELETE /api/posts/:id/comments/:commentId`
- `GET /api/users/:id`, `PUT /api/users/profile` (multipart)

## Database (two collections)
**users:** fullName, username, email, password (bcrypt), profileImage, bio, createdAt

**posts:** user, username, text, image, likes[{user, username}], comments[{_id, user, username, text, createdAt}], createdAt, updatedAt

## Deployment
1. **Atlas:** under Network Access, allow your Render service's outbound IPs (or `0.0.0.0/0` for a demo).
2. **Render:** Web Service, root `backend`, build `npm install`, start `npm start`, add the backend variables.
3. **Vercel:** import the repo, root `frontend`, preset Vite, set `VITE_API_URL`.
4. Set Render `CLIENT_URL` to the Vercel URL and redeploy.

## Security notes
The token is kept in localStorage ("keep me logged in") or sessionStorage. This is simple across two domains but readable by injected scripts; httpOnly cookies are the stronger option.

## Tests
`cd backend && npm test` uses a throwaway in-memory MongoDB (downloaded on first run) and a mocked Cloudinary. It never reads `MONGO_URI`. See TEST_REPORT.md.

## Screenshots
Taken locally with demo accounts.

![Signup](screenshots/signup.png) ![Feed](screenshots/feed.png) ![Explore](screenshots/explore.png) ![Profile](screenshots/profile.png) ![Mobile](screenshots/mobile.png)

## Future improvements
Follow system, indexed search, httpOnly cookie sessions, removing unused images from Cloudinary.

## Live demo
- App: https://socialsphere-rouge.vercel.app
- API: https://socialsphere-54s6.onrender.com/api

The backend runs on Render's free plan, so the first request can take about a minute.
