# InterviewLens web app

Run the FastAPI backend from the sibling `interview-lens-backend` checkout:

```sh
python -m pip install -e '.[dev]'
python -m uvicorn interviewlens.api:app --app-dir src --port 8000
```

Configure provider credentials in the backend checkout before analyzing real job
descriptions. From this checkout, using Node.js 22.12 or newer:

```sh
npm install
npm run dev
```

Open the URL printed by Vite. It proxies `/api` to the local backend on port
8000, including WebSocket upgrades for `/api/analyze`. The frontend opens a
fresh socket for each analysis and displays progress sent by the backend.

In production, serve the build and API behind a common HTTPS origin and forward
WebSocket upgrades for `/api/analyze` through the reverse proxy. The frontend
uses `wss://` on HTTPS pages. Keep provider credentials on the Python backend.

`npm run test` exercises the interface with mocked WebSocket events. `npm run build`
type-checks the frontend and writes the production assets to `dist/`.
