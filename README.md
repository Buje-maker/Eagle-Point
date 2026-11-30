# Eagle Point Services Website

Static website for Eagle Point Outdoor Services, La Crosse, WI.

Open `index.html` to preview. Deployed on Vercel at eaglepoint.buje.io.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | Home, currently snow removal first, with a spring and summer section |
| `/services` | All services hub |
| `/snow-removal`, `/lawn-mowing`, `/pruning` | Service pages, each with the quote form |
| `/snow`, `/lawn` | Short QR landing pages (noindex), phone and quote form |
| `/inquiry` | Service Inquiry checklist, one lead per inquiry |
| `/terms`, `/season-contract-terms` | Service Terms and Season Contract terms |

All new pages load `assets/site.js`, which posts to the same Apps Script lead web app as the home page and logs QR scans. The home page keeps its own inline copy of that logic.

## QR short links (vercel.json)

| Code | Short link | Lands on | Tag |
| --- | --- | --- | --- |
| QR-01 trailer snow banner | `/s1` | `/snow` | `qr01-trailer-snow` |
| QR-02 trailer lawn banner | `/s2` | `/lawn` | `qr02-trailer-lawn` |
| QR-03 spring inquiry letter | `/s3` | `/inquiry` | `qr03-inquiry-letter` |

A new code needs a redirect here, a row in the QR Codes tab, and its tag in `ALLOWED_TAGS` in the Scan Log Apps Script.
