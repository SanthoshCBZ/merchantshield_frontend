# Acuris AI

React + Redux dashboard for designed WRM category fields. It shows accuracy
issues and insights from the Python API.

## Run

Start the backend first from `merchantshield_backend`, then:

```powershell
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

Demo login:

- Email: `lijo.john@chargebackzero.com`
- Password: `Accuracy@2026`

The dashboard scores only designed report categories. Ops, PDF, screenshot and
risk-grid fields are excluded. Completed cases are scored on demand.

Crew, OPS review and Approvals run the agentic loop. The scraper and AI share
a report with OPS. Midnight compares that report with the OPS final. Scraper
rule changes and new feature development both require human approval before
build or deploy.

Showcase lists the MongoDB demo stories and merchant cases used in the live
walkthrough.
