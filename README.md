

# Gather — Event Management & Registration Platform

A MERN full-stack take-home assignment implementation. It includes organization signup/login, organization-scoped event management, editable landing-page sections, dynamic registration fields, free ticket categories/capacity, public event pages, participant registration, attendee search and CSV export.

## Sample video Link 
Link -  https://drive.google.com/drive/folders/1BXqS-mlZFyoFRkVhZAPqaRMelFDOjYJY?usp=drive_link


## Stack
- React 18 + Vite + Tailwind CSS (Shadcn-compatible styling) + Lucide
- React Router DOM, Zustand, Axios
- Node.js + Express + MongoDB/Mongoose
- bcryptjs password hashing + JWT in HTTP-only cookies
- Local filesystem static uploads directory (upload endpoint/UI can be added as a follow-up)

## Requirements
- Node.js 20 or newer
- MongoDB local service or MongoDB Atlas database

## Run locally

1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
2. Install root and app dependencies:

```bash
npm install
npm --prefix server install
npm --prefix client install
```

3. Start both apps from the root:

```bash
npm run dev
```

Or run each independently:

```bash
npm run server
npm run client
```

Frontend: http://localhost:5173  
Backend health check: http://localhost:5000/api/health

To open the app from another device on the same network, start both servers on
the development machine and browse to `http://<development-machine-LAN-IP>:5173`.
The Vite dev server proxies `/api` and `/uploads` to the backend on port 5000, so
the browser does not try to contact its own `localhost`.

## Main workflows
1. Create an organization account at `/signup`.
2. Create an event from the dashboard.
3. Edit event details, landing page sections, form fields and ticket categories.
4. Turn on **Publish event** and save.
5. Open the public URL `/event/<slug>` in a private/incognito browser and register.
6. Return to the event editor and open **Participants** to search attendees and export CSV.

## API overview

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Events (organization cookie required unless marked public)
- `GET /api/events` — list current organization's events
- `POST /api/events` — create event
- `GET /api/events/stats` — dashboard metrics
- `GET /api/events/:id` — get owned event
- `PUT /api/events/:id` — update owned event
- `DELETE /api/events/:id` — delete owned event and registrations
- `GET /api/events/:id/registrations` — list attendees
- `GET /api/events/:id/export` — download CSV
- `GET /api/events/public/:slug` — public event (published only)
- `POST /api/events/public/:slug/register` — public registration

## Data model
- **Organization** owns events and stores hashed credentials.
- **Event** references its organization and embeds landing-page sections, dynamic form field definitions and ticket categories.
- **Registration** references event + organization and stores a unique registration ID, selected ticket and participant answers.

## Security notes
- Passwords are hashed using bcrypt.
- JWT is stored in an HTTP-only cookie; it is not exposed to frontend JavaScript or persisted in LocalStorage.
- Every private event query is scoped by the authenticated organization's MongoDB ObjectId.
- Public registration validates required fields and email format on the server.
- Ticket category capacity is incremented with a conditional atomic update to reduce overselling risk.
- For production, add CSRF protection, stricter rate limiting, stronger schema validation, HTTPS, secure cookie settings, and a proper transactional strategy for event-wide maximum capacity.

## LocalStorage usage
The event editor saves an in-progress **new event draft** in browser LocalStorage. It is not used for passwords, JWTs, registrations or authoritative event data.

## Known limitations / next improvements
This is a functional MVP, not a production-hardened service. The assignment's optional admin panel, QR tickets, drag-and-drop section ordering, multi-template builder, analytics charts, file-upload registration fields and SMTP confirmation email are not implemented. Event banner/logo fields are represented in the data model and public page, but a file upload UI/API still needs to be connected; local `/uploads` static serving is configured. The `SMTP_*` variables are placeholders for the email extension. A deployment must use persistent file storage or object storage because ephemeral hosting disks can lose uploaded files.

## Git history
Commit in small logical steps while developing; this archive is a starter implementation and does not contain an authentic multi-day development history.
