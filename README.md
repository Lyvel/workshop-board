# Workshop Board

A small workshop queue built with React 18, Remix v2, TypeScript and Kiliman’s `remix-flat-routes`. Each bay has its own queue. A technician can open a job card, change its status in place and share a filtered view of the queue.

## Run locally

Use Node.js 22.16 or newer. From the directory containing `package.json`, run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The first request creates a SQLite database in `data/workshop.sqlite` with two fictional bays and three job cards. Changes survive a server restart. Sign in with the demo passcode **2468**. The dashboard shows job counts by status, a quick-add button for each bay and a combined job list. Use the bay navigation to focus on one queue.

## Follow one job through the routes

1. Open **Diagnostics** and choose **Trace cold-start fault**. Its URL is `/bays/diagnostics/jobs/cold-start`. The bay layout loads the breadcrumb and renders its child with `<Outlet />`. The child loader receives both `params.bayId` and `params.jobId`.
2. Change the status to **Complete**. The job card posts through `useFetcher` to a dedicated resource action. Remix revalidates the active loaders, so the displayed status updates while the job card stays open.
3. Follow the **Diagnostics** breadcrumb and filter by **Complete**. The GET form writes the filter to the URL. Reload or share that URL to see the same queue.
4. Choose **Add job**. The form posts to its own route action, which validates both fields, inserts the job and redirects to its newly generated ID. The literal segment `new` wins over the dynamic job ID.
5. On the new job card, change only `diagnostics` to `service` in the address bar. The detail loader returns 404 because the job belongs to Diagnostics. The status action performs the same scoped lookup before writing.

## Route map

Paths in the middle column are relative to `app/routes/`.

| Example URL                                         | Route file                                       | Responsibility                                              |
| --------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| `/`                                                 | `index.tsx`                                      | Sign in, or redirect an existing session to the dashboard   |
| All workshop pages                                  | `_root+/_layout.tsx`                             | Pathless shared shell                                       |
| `/bays`                                             | `_root+/bays+/index.tsx`                         | Dashboard with job counts, bay shortcuts and combined queue |
| `/bays/diagnostics` and child pages                 | `_root+/bays+/$bayId+/_layout.tsx`               | Resolve the bay and render the child outlet                 |
| `/bays/diagnostics?status=Queued`                   | `_root+/bays+/$bayId+/index.tsx`                 | Render the queue for the current bay                        |
| `/bays/diagnostics/jobs/new`                        | `_root+/bays+/$bayId+/jobs+/new.tsx`             | Create a job                                                |
| `/bays/diagnostics/jobs/cold-start`                 | `_root+/bays+/$bayId+/jobs+/$jobId+/index.tsx`   | Resolve a job using both URL parameters                     |
| `/resource/bays/diagnostics/jobs/cold-start/status` | `resource+/bays+/$bayId+/jobs+/$jobId.status.ts` | Handle a status change and return JSON                      |

In `vite.config.ts`, Remix hands route discovery to Kiliman’s plugin. The trailing `+` groups related route modules in folders. The leading underscore in `_root+` gives the shell a place in the layout hierarchy without adding a URL segment. A `$` names a dynamic parameter. The dot in `$jobId.status.ts` contributes the final `/status` segment. Run `npm run routes` to see the actual parent-child relationships.

## Check the example

-   `npm run typecheck` checks the route components, loaders and actions.
-   `npm test` builds the app and exercises the production Remix request handler against an in-memory database. It checks navigation URLs, input validation, redirects, filtering and cross-bay access.
-   `npm run build` followed by `npm start` runs the production app locally.
