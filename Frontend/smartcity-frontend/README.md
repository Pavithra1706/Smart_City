# SmartCity Pulse: React frontend

React frontend for the **SmartCity_Plus-1** Spring Boot backend. Every backend endpoint has a client function
(auth, complaints, photos, history, duplicate detection, departments, officers, department managers),
and every feature is available in the UI for all four roles. The three "get by ID" lookups
(department, officer, manager) exist in the API layer but no screen needs them, since the list endpoints already return everything.

**Stack:** React 18, Vite, React Router 6, **TanStack Query v5** (all server state), **Formik + Yup**
(every form), Axios, React Leaflet (OpenStreetMap), react-hot-toast. Plain CSS, no UI framework.

## Run it

Requirements: Node 18 or newer, and the backend running on port **8085** (MySQL up).

```bash
npm install
npm run dev
```

Open http://localhost:5173. The port is fixed on purpose: the backend only allows CORS from
`http://localhost:5173` and builds its account-activation e-mail links for that address.

The API address lives in `.env` (`VITE_API_BASE_URL=http://localhost:8085/smartcity`).
Production build: `npm run build` (output in `dist/`).

## Create your first admin

Admins cannot register through the app (sign-up always creates a Citizen). Register a normal account in
the app, then promote it in MySQL:

```sql
UPDATE SmartCity.users SET role = 'ADMIN' WHERE email = 'you@example.com';
```

Sign in as that user. From the admin screens: add **departments**, then **officers** and **department
managers**. Each of them receives an e-mail with a link to `/activate-account?token=...` where they set
their own password (this needs the Gmail settings in the backend's `application.properties` to work).

## What each role can do

| Role | Screens |
| --- | --- |
| **Citizen** | Overview, report an issue (map pin, photos, duplicate warning), my complaints, cancel while Submitted/Under review, add/delete photos, complaint detail with status line and history |
| **Officer** | Assigned complaints, Start work (Assigned to In progress), Mark as resolved (In progress to Resolved) |
| **Department manager** | Complaints queue, assign a complaint to an officer of their department |
| **Admin** | City overview (counts and charts), all complaints, departments CRUD, officers CRUD, department managers CRUD |
| **Everyone** | Profile (name, phone, photo upload/remove), sign in, register, account activation |

## Endpoint coverage

| Backend endpoint | Where it is used |
| --- | --- |
| `POST /auth/user/signup`, `/signin` | `RegisterPage`, `LoginPage` |
| `POST /auth/activate-account` | `ActivateAccountPage` |
| `GET /auth/user/profile/{id}`, `PUT /auth/user/update` | `ProfilePage` |
| `POST /complaint/create/{userId}`, `POST /complaint/check-duplicates` | `NewComplaintPage` (+ `DuplicateDialog`) |
| `GET /complaint/all` | admin and manager screens |
| `GET /complaint/citizen/{id}`, `GET /complaint/{id}` | citizen screens, `ComplaintDetailPage` |
| `GET /complaint/officer/my-complaints` | `OfficerDashboard` |
| `PUT /complaint/cancel/{c}/{u}` | citizen list and detail |
| `PUT /complaint/update-status/{id}` | `StatusActionDialog` (officer) |
| `PUT /complaint/assign/{id}` | `AssignModal` (manager) |
| `/complaint-photo` upload / list / delete | `PhotoPicker`, `PhotoUploadBox`, `PhotoGallery` |
| `GET /complaint-history/{id}` | `HistoryTimeline` |
| `/department` all / add / update / delete (+ by id in the API layer) | `DepartmentsPage` |
| `/officer`, `/department-manager` all / add / update / delete (+ by id in the API layer) | `StaffPage` |

## Validation (Formik + Yup, `src/utils/validation.js`)

Rules are stricter than the backend, which mostly only checks "not blank":

- Email: valid format. Phone: 10-digit Indian mobile (`^[6-9]\d{9}$`, one constant to change).
- New passwords: 8+ characters with upper case, lower case and a number, plus confirmation. Sign-in only requires a value.
- Complaint: title 5 to 120 characters, description 10 to 1000, category required, map pin required, up to 5 photos, each an image of 2 MB or less (the backend limit).
- Department description up to 500 characters; staff need a department.
- Server errors are mapped back onto fields where possible (for example "Email already registered" appears under the email field).

## How data flows

- `src/api/endpoints.js` is the only place that knows URLs. `client.js` adds the JWT and signs the user out on a 401.
- `src/hooks/*` wrap every call in `useQuery` / `useMutation`. All complaint keys share the `['complaints']` prefix (`queryKeys.js`), so any change refreshes every list and detail view.
- The session (`token` + `user`) is kept in `localStorage` by `AuthContext`.

## Project layout

```
src/
  api/          axios client, endpoints, query keys
  hooks/        TanStack Query hooks (complaints, departments, staff, auth)
  context/      AuthContext
  components/   ui/ (buttons, Formik fields, modal...), layout/, complaints/, map/
  pages/        auth/, citizen/, officer/, manager/, admin/, shared/
  styles/       index.css (design tokens + all styles)
  utils/        constants, validation schemas, formatters, error mapping
```

## Things worth knowing

- The map uses free OpenStreetMap tiles and the public Nominatim service for address search. Fine for development; use your own geocoder for production traffic.
- The backend never sets the statuses UNDER_REVIEW, REJECTED or CLOSED, so no screen offers them (they are displayed correctly if they ever appear).
- Read **BACKEND_NOTES.md**: a few small backend changes make the manager workflow smoother, and it lists a security issue worth fixing.
