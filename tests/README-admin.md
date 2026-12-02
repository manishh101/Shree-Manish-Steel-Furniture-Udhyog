# Admin panel checks

Run the API regressions with `npm run test:admin`.

To review the UI, start the development server with `npm run dev`, then run
`npm run test:admin:ui`. The review uses Chromium through Puppeteer. Set
`ADMIN_BROWSER` to your Chromium executable if it is not `/snap/bin/chromium`.
`ADMIN_BASE_URL` defaults to `http://127.0.0.1:3000`.

The browser check visits all 17 admin pages at 1440 px and 390 px. It checks
page overflow, field and button names, content sections, mobile editors,
dialog focus trapping/restoration, section links, and sidebar search/navigation.
API responses use sample fixtures. All API mutation requests return HTTP 409,
so these checks cannot modify customer or catalog data.

Screenshots and the result report are written to `/tmp/admin-ui-review`.
Use `ADMIN_REVIEW_ROUTES=products,categories` for a focused review.
Authenticated persistence and real uploads require a separate end-to-end check.

`npm run test:products:ui` exercises product filtering, keep/discard draft behavior,
image selection, a partial-upload retry, persistent mobile save controls, and
submitted FAQs/search fields. Every API operation uses a fixture, including
simulated upload and create responses; no live catalog data is written.
