# SSHome Web UI

Simple web frontend that mirrors current Flutter flows:

- Login / Register
- Devices list (load, add, delete)
- Device detail (events + commands)
- Send event / send command

## Run

Use any static server in `web_ui`.

Example with Python:

```bash
cd web_ui
python -m http.server 5173
```

Then open: `http://localhost:5173`

Backend API is expected at `http://localhost:8099` (configured in `app.js`).
