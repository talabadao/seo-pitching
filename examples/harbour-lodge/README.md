# Example client folder

A made-up client that shows the files a pitch produces. Try it without any keys:

```bash
node scripts/proposal-data.mjs examples/harbour-lodge
```

It writes `proposal-data.json`, which the Studio can import, and lists what this example leaves out (the GEO snapshot,
Google rankings and technical audit). The traffic, keyword and brief files are written by hand here; in a real pitch
their numbers come from DataForSEO or a Semrush export, named in `source`.
