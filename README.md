# WatchMySSL certificate expiry for GitHub Actions

Check a website you manage from a GitHub runner without an account, API key or repository checkout.

## Schedule a daily check

The example runs at 08:17 UTC and also supports manual runs. The job fails if the certificate cannot be verified or has fewer than 14 complete days remaining. Place this in `.github/workflows/certificate.yml` on your default branch and replace the example hostname with a site you manage.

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

After committing the workflow, open **Actions → Certificate expiry → Run workflow** to verify your hostname and notification settings.

## Inputs and results

| Input | Value |
| --- | --- |
| `domain` | Required DNS hostname, such as `www.example.com`. Omit the scheme, port and path. |
| `days` | Minimum number of complete days remaining, from 0 to 999. Defaults to 14. |

With the default threshold, 14 complete days passes and 13 fails. Set `days` to 0 to check TLS validity without an advance expiry warning.

After a successful TLS handshake, the step writes `days-left` and `expires` (UTC), including when the remaining time falls below your threshold. To include the result in the workflow summary, append this step to the same job.

```yaml
      - name: Report certificate expiry
        if: ${{ always() && steps.ssl.outputs.expires != '' }}
        env:
          EXPIRY: ${{ steps.ssl.outputs.expires }}
          DAYS_LEFT: ${{ steps.ssl.outputs.days-left }}
        run: echo "Certificate expires $EXPIRY ($DAYS_LEFT complete days left)" >> "$GITHUB_STEP_SUMMARY"
```

## How it works

An untrusted or expired certificate fails verification before outputs are written. Use a trusted hostname from your workflow, never unreviewed PR input. Only standard HTTPS port 443 is checked. The runner connects directly to your website. No API key, checkout or external packages are needed. Scheduled runs and failure notifications depend on your GitHub settings.

Run the tests with `node --test test.js`. For a live test use `INPUT_DOMAIN=example.com node index.js` with Node 24.

For a second view, use the [WatchMySSL checker](https://watchmyssl.com/check?ref=github-action) or [set up email and Slack alerts](https://watchmyssl.com/signup?ref=github-action).
