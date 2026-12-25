# WatchMySSL for GitHub Actions

Run a daily TLS check from a GitHub runner. The job fails if the certificate cannot be verified or has fewer than 14 complete days remaining. Place this in `.github/workflows/certificate.yml` on your default branch and replace the example hostname with a site you manage.

```yaml
name: Certificate expiry
on:
  schedule:
    - cron: '17 8 * * *'
  workflow_dispatch:
permissions: {}
jobs:
  certificate:
    runs-on: ubuntu-latest
    steps:
      - uses: pablodiazgutierrez/watchmyssl-action@v1
        id: ssl
        with:
          domain: www.example.com
          days: '14'
```

Outputs are `days-left` and `expires` (UTC). An untrusted or expired certificate fails verification before outputs are written. Use a trusted hostname from your workflow, never unreviewed PR input. Only standard HTTPS port 443 is checked. The runner connects directly to your website. No API key, checkout or external packages are needed. Scheduled runs and failure notifications depend on your GitHub settings.

Run the tests with `node --test test.js`. For a live test use `INPUT_DOMAIN=example.com node index.js` with Node 24.

For a second view, use the [WatchMySSL checker](https://watchmyssl.com/check?ref=github-action) or [set up email and Slack alerts](https://watchmyssl.com/signup?ref=github-action).
