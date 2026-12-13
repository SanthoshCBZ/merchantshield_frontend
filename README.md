# Acuris AI

React + Redux dashboard for designed WRM category fields. It shows accuracy
issues and insights from the Python API.

## Run

Start the backend first from `merchantshield_backend`, then:

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:5174`.

For a cloud build, set `VITE_API_BASE` to the API URL. Leave it empty when the
API and dashboard share one host.

Demo login:

- Email: `lijo.john@chargebackzero.com`
- Password: `Accuracy@2026`

The dashboard scores only designed report categories. Ops, PDF, screenshot and
risk-grid fields are excluded. Completed cases are scored on demand.

Crew, review and Approvals run the Agentic AI loop. The scraper reads the
merchant website. A person reviews the report and shares it with the client.
An on-demand comparison checks scraped fields against the final and marks
changed or unchanged values. No cron runs that job. AI writes the analysis and suggestions. Those wait for user
approval. Approved work is coded automatically and pushed to GitHub.
Production deploy still requires approval.

Showcase lists the MongoDB demo stories and merchant cases used in the live
walkthrough.
