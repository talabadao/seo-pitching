#!/usr/bin/env node
// Generated: don't edit. The source is tools/site-audit and src/lib/audit in github.com/artemisconsole/ai-brand-mention;
// change it there and run "npm run build:audit-cli". Needs Node 18 or newer and no packages.
// tools/site-audit/cli.ts
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// src/lib/audit/issues.json
var issues_default = [
  { id: "response-codes/internal-no-response", group: "Response Codes", name: "Internal No Response", type: "issue", priority: "high", by: "crawl", what: "The address gives no answer at all: a timeout, a refused connection or a host name that doesn't exist.", fix: "Correct malformed links. If the page works in a browser, check whether a firewall or bot filter turns crawlers away.", impact: "SEO + GEO" },
  { id: "response-codes/internal-client-error-4xx", group: "Response Codes", name: "Internal Client Error (4XX)", type: "issue", priority: "high", by: "crawl", what: "A linked page answers with a 4xx error, most often 404 Not Found.", fix: "Point the links at the right page. Redirect removed pages that still have links or visits to their closest replacement.", impact: "SEO + GEO" },
  { id: "response-codes/internal-server-error-5xx", group: "Response Codes", name: "Internal Server Error (5XX)", type: "issue", priority: "high", by: "crawl", what: "The server fails with a 5xx error on a normal request.", fix: "Look the address up in the server log and fix the cause. If errors come and go, the server is probably overloaded.", impact: "SEO + GEO" },
  { id: "response-codes/internal-redirect-loop", group: "Response Codes", name: "Internal Redirect Loop", type: "issue", priority: "high", by: "crawl", what: "A redirect leads back to an address already visited, so the page never opens.", fix: "Remove the loop and send the address straight to one page that answers 200.", impact: "SEO" },
  { id: "response-codes/internal-blocked-by-robots-txt", group: "Response Codes", name: "Internal Blocked by Robots.txt", type: "warning", priority: "high", by: "crawl", what: "A linked page is disallowed in robots.txt, so search engines can't read it.", fix: "Check that each block is intended. Remove the rule for pages that should rank, and stop linking to the ones that shouldn't.", impact: "SEO + GEO" },
  { id: "response-codes/internal-blocked-resource", group: "Response Codes", name: "Internal Blocked Resource", type: "warning", priority: "high", by: "crawl", what: "The site's own images, scripts or styles are disallowed in robots.txt, so Google may not see the page as visitors do.", fix: "Allow the files that are needed to draw the page.", impact: "SEO" },
  { id: "response-codes/internal-redirect-chains", group: "Response Codes", name: "Internal Redirect Chain", type: "warning", priority: "medium", by: "crawl", what: "An address redirects more than once before it reaches the page.", fix: "Redirect straight to the final address and update the links that start the chain.", impact: "SEO" },
  { id: "response-codes/external-blocked-resource", group: "Response Codes", name: "External Blocked Resource", type: "warning", priority: "medium", by: "browser", what: "Files the page loads from another domain are blocked by that domain's robots.txt or fail to load.", fix: "If the content depends on them, host the files yourself or have the other domain unblock them.", impact: "SEO" },
  { id: "response-codes/internal-redirection-3xx", group: "Response Codes", name: "Internal Redirection (3XX)", type: "warning", priority: "low", by: "crawl", what: "Internal links go to an address that redirects.", fix: "Link directly to the final address.", impact: "SEO" },
  { id: "response-codes/internal-redirection-meta-refresh", group: "Response Codes", name: "Internal Redirection (Meta Refresh)", type: "warning", priority: "low", by: "crawl", what: "The page sends visitors elsewhere with a meta refresh tag.", fix: "Use a 301 redirect on the server instead.", impact: "SEO" },
  { id: "response-codes/internal-redirection-http-refresh", group: "Response Codes", name: "Internal Redirection (HTTP Refresh)", type: "warning", priority: "low", by: "crawl", what: "The page sends visitors elsewhere with a Refresh header.", fix: "Use a 301 redirect on the server instead.", impact: "SEO" },
  { id: "response-codes/internal-redirection-javascript", group: "Response Codes", name: "Internal Redirection (JavaScript)", type: "warning", priority: "low", by: "browser", what: "The page sends visitors elsewhere with JavaScript.", fix: "Use a 301 redirect on the server, so crawlers that don't run scripts follow it too.", impact: "SEO" },
  { id: "response-codes/external-no-response", group: "Response Codes", name: "External No Response", type: "warning", priority: "low", by: "crawl", what: "A link to another site gets no answer.", fix: "Correct the address or remove the link.", impact: "SEO" },
  { id: "response-codes/external-client-error-4xx", group: "Response Codes", name: "External Client Error (4XX)", type: "warning", priority: "low", by: "crawl", what: "A link to another site ends on a 4xx error, such as a page that no longer exists.", fix: "Link to the page's new address or to another source, or remove the link.", impact: "SEO" },
  { id: "response-codes/external-server-error-5xx", group: "Response Codes", name: "External Server Error (5XX)", type: "warning", priority: "low", by: "crawl", what: "A link to another site ends on a server error.", fix: "Check again in a few days. Replace or remove the link if it still fails.", impact: "SEO" },
  { id: "security/http-urls", group: "Security", name: "HTTP URLs", type: "issue", priority: "high", by: "crawl", what: "Pages are served or linked over http instead of https.", fix: "Redirect every http address to https with a 301 and update the links, canonicals and sitemap.", impact: "SEO" },
  { id: "security/mixed-content", group: "Security", name: "Mixed Content", type: "issue", priority: "high", by: "crawl", what: "A secure page loads images, scripts, styles or frames over http. Browsers block or warn about them.", fix: "Change those addresses to https.", impact: "SEO" },
  { id: "security/form-url-insecure", group: "Security", name: "Form URL Insecure", type: "issue", priority: "high", by: "crawl", what: "A form sends what people type to an http address.", fix: "Change the form's action to https.", impact: "SEO" },
  { id: "security/form-on-http-url", group: "Security", name: "Form On HTTP URL", type: "issue", priority: "high", by: "crawl", what: "A form sits on an http page, so what people type can be read on the way.", fix: "Serve the page over https.", impact: "SEO" },
  { id: "security/missing-hsts-header", group: "Security", name: "Missing HSTS Header", type: "warning", priority: "low", by: "crawl", what: "The Strict-Transport-Security header is missing, so a browser may try http first.", fix: "Once everything works on https, send the header on every page.", impact: "SEO" },
  { id: "security/unsafe-cross-origin-links", group: "Security", name: "Unsafe Cross Origin Links", type: "warning", priority: "low", by: "crawl", what: 'Links to other sites open a new tab without rel="noopener". Old browsers give the new page access to yours.', fix: 'Add rel="noopener" to links that use target="_blank".', impact: "SEO" },
  { id: "security/protocol-relative-resource-links", group: "Security", name: "Protocol-Relative Resource Links", type: "warning", priority: "low", by: "crawl", what: "Files are loaded from addresses that start with // instead of https://.", fix: "Write the full https:// address.", impact: "SEO" },
  { id: "security/missing-content-security-policy-header", group: "Security", name: "Missing Content-Security-Policy Header", type: "warning", priority: "low", by: "crawl", what: "There is no Content-Security-Policy header, which limits the damage injected scripts can do.", fix: "Start with a report-only policy, then enforce it once nothing legitimate is blocked.", impact: "SEO" },
  { id: "security/missing-x-content-type-options-header", group: "Security", name: "Missing X-Content-Type-Options Header", type: "warning", priority: "low", by: "crawl", what: "The X-Content-Type-Options: nosniff header is missing, so browsers may guess a file's type.", fix: "Send the header with the value nosniff.", impact: "SEO" },
  { id: "security/missing-x-frames-options-header", group: "Security", name: "Missing X-Frames-Options Header", type: "warning", priority: "low", by: "crawl", what: "Other sites can show this page inside a frame and trick visitors into clicking on it.", fix: "Send X-Frame-Options: SAMEORIGIN, or a frame-ancestors rule in the content security policy.", impact: "SEO" },
  { id: "security/missing-secure-referrer-policy-header", group: "Security", name: "Missing Secure Referrer-Policy Header", type: "warning", priority: "low", by: "crawl", what: "No safe Referrer-Policy is set, so full addresses may be passed on to other sites.", fix: "Send Referrer-Policy: strict-origin-when-cross-origin.", impact: "SEO" },
  { id: "security/bad-content-type", group: "Security", name: "Bad Content Type", type: "warning", priority: "low", by: "crawl", what: "A file's declared type doesn't match what it is, such as an image sent as text.", fix: "Set the correct Content-Type for that kind of file on the server.", impact: "SEO" },
  { id: "url/multiple-slashes", group: "URL", name: "Multiple Slashes", type: "issue", priority: "low", by: "crawl", what: "The address has two or more slashes in a row, often because of a badly built link.", fix: "Fix the link or template, and redirect the wrong address to the clean one.", impact: "SEO" },
  { id: "url/contains-a-space", group: "URL", name: "Contains A Space", type: "issue", priority: "low", by: "crawl", what: "The address contains a space, which breaks easily when it is copied or shared.", fix: "Use hyphens. If the page already ranks, change it only with a 301 redirect.", impact: "SEO" },
  { id: "url/broken-bookmark", group: "URL", name: "Broken Bookmark", type: "issue", priority: "low", by: "crawl", what: "A link jumps to a section (#name) that doesn't exist on the page.", fix: "Add the matching id to the section or correct the link.", impact: "SEO" },
  { id: "url/non-ascii-characters", group: "URL", name: "Non ASCII Characters", type: "warning", priority: "low", by: "crawl", what: "The address contains characters outside plain ASCII, which are encoded differently from place to place.", fix: "Use plain letters in new addresses. Leave ranking pages alone unless you redirect them.", impact: "SEO" },
  { id: "url/uppercase", group: "URL", name: "Uppercase", type: "warning", priority: "low", by: "crawl", what: "The address contains capital letters. Servers can treat /Page and /page as two pages.", fix: "Use lower case for new pages and redirect the variants to one address.", impact: "SEO" },
  { id: "url/repetitive-path", group: "URL", name: "Repetitive Path", type: "warning", priority: "low", by: "crawl", what: "A folder name appears more than once in the address, often a sign of broken relative links.", fix: "Fix the relative links. Shorten the path if the repeat is part of the structure.", impact: "SEO" },
  { id: "url/internal-search", group: "URL", name: "Internal Search", type: "warning", priority: "low", by: "crawl", what: "Internal search result pages can be crawled. They are thin and endless.", fix: "Don't link to them, and keep them out with robots.txt or noindex.", impact: "SEO" },
  { id: "url/parameters", group: "URL", name: "Parameters", type: "warning", priority: "low", by: "crawl", what: "The address carries parameters (? or &), which can create many versions of one page.", fix: "Use clean addresses for pages that should rank and point the variants at them with a canonical.", impact: "SEO" },
  { id: "url/ga-tracking-parameters", group: "URL", name: "GA Tracking Parameters", type: "warning", priority: "low", by: "crawl", what: "Internal links carry utm or other Analytics parameters. They create duplicate pages and overwrite where the visit came from.", fix: "Remove them from internal links and track clicks with events.", impact: "SEO" },
  { id: "url/underscores", group: "URL", name: "Underscores", type: "opportunity", priority: "low", by: "crawl", what: "Words in the address are joined with underscores, which search engines don't always read as spaces.", fix: "Use hyphens for new pages. Existing addresses are rarely worth changing.", impact: "SEO" },
  { id: "url/over-115-characters", group: "URL", name: "Over 115 Characters", type: "opportunity", priority: "low", by: "crawl", what: "The address is longer than 115 characters.", fix: "Keep new addresses short and descriptive.", impact: "SEO" },
  { id: "page-titles/page-title-missing", group: "Page Titles", name: "Missing", type: "issue", priority: "high", by: "crawl", what: "The page has no title, or an empty one. The title is the strongest on-page signal and the headline in search results.", fix: "Write a unique title that names the topic, the place where it matters, and the brand.", impact: "SEO + GEO" },
  { id: "page-titles/multiple", group: "Page Titles", name: "Multiple", type: "issue", priority: "high", by: "crawl", what: "The page has more than one title tag, usually because two plugins each add one.", fix: "Keep one and switch the other source off.", impact: "SEO" },
  { id: "page-titles/page-title-outside-head", group: "Page Titles", name: "Outside <head>", type: "issue", priority: "high", by: "crawl", what: "The title sits outside the page's head, where search engines may ignore it.", fix: "Move it into the head, and remove anything invalid placed above it.", impact: "SEO" },
  { id: "page-titles/duplicate", group: "Page Titles", name: "Duplicate", type: "opportunity", priority: "medium", by: "crawl", what: "Several pages share one title, so search engines can't tell which to show.", fix: "Give each page its own title. If the pages are duplicates, merge them.", impact: "SEO" },
  { id: "page-titles/over-60-characters", group: "Page Titles", name: "Over 60 Characters", type: "opportunity", priority: "medium", by: "crawl", what: "The title is longer than 60 characters and may be cut off in search results.", fix: "Put the important words first and shorten it.", impact: "SEO" },
  { id: "page-titles/below-30-characters", group: "Page Titles", name: "Below 30 Characters", type: "opportunity", priority: "medium", by: "crawl", what: "The title is shorter than 30 characters, so there is room to say more.", fix: "Add the main keyword, the place or a selling point.", impact: "SEO" },
  { id: "page-titles/over-561-pixels", group: "Page Titles", name: "Over 561 Pixels", type: "opportunity", priority: "medium", by: "crawl", what: "The title is wider than about 561 pixels, the space Google gives it.", fix: "Shorten it until the important words fit.", impact: "SEO" },
  { id: "page-titles/below-200-pixels", group: "Page Titles", name: "Below 200 Pixels", type: "opportunity", priority: "medium", by: "crawl", what: "The title uses less than about 200 of the 561 pixels available.", fix: "Use the space for a keyword or a selling point.", impact: "SEO" },
  { id: "page-titles/same-as-h1", group: "Page Titles", name: "Same as H1", type: "opportunity", priority: "low", by: "crawl", what: "The title and the H1 are identical, which misses the chance to cover a second phrase.", fix: "Vary one of them with a synonym or a related search.", impact: "SEO" },
  { id: "meta-description/meta-description-multiple", group: "Meta Description", name: "Multiple", type: "issue", priority: "medium", by: "crawl", what: "The page has more than one meta description.", fix: "Keep one and switch the other source off.", impact: "SEO" },
  { id: "meta-description/meta-description-outside-head", group: "Meta Description", name: "Outside <head>", type: "issue", priority: "medium", by: "crawl", what: "The meta description sits outside the head, where search engines may ignore it.", fix: "Move it into the head.", impact: "SEO" },
  { id: "meta-description/meta-description-missing", group: "Meta Description", name: "Missing", type: "opportunity", priority: "low", by: "crawl", what: "The page has no meta description, so Google picks its own text for the snippet.", fix: "Write one for the pages that matter: what the page offers and why to click.", impact: "SEO" },
  { id: "meta-description/meta-description-duplicate", group: "Meta Description", name: "Duplicate", type: "opportunity", priority: "low", by: "crawl", what: "Several pages share one meta description.", fix: "Write a separate one for each important page.", impact: "SEO" },
  { id: "meta-description/over-155-characters", group: "Meta Description", name: "Over 155 Characters", type: "opportunity", priority: "low", by: "crawl", what: "The meta description is longer than 155 characters and may be cut off.", fix: "Put the key message first and shorten it.", impact: "SEO" },
  { id: "meta-description/below-70-characters", group: "Meta Description", name: "Below 70 Characters", type: "opportunity", priority: "low", by: "crawl", what: "The meta description is shorter than 70 characters.", fix: "Use the space for a benefit and a call to action.", impact: "SEO" },
  { id: "meta-description/over-985-pixels", group: "Meta Description", name: "Over 985 Pixels", type: "opportunity", priority: "low", by: "crawl", what: "The meta description is wider than about 985 pixels, the space Google gives it.", fix: "Shorten it until the key message fits.", impact: "SEO" },
  { id: "meta-description/below-400-pixels", group: "Meta Description", name: "Below 400 Pixels", type: "opportunity", priority: "low", by: "crawl", what: "The meta description uses less than about 400 of the 985 pixels available.", fix: "Add a benefit or a call to action.", impact: "SEO" },
  { id: "h1/h1-missing", group: "H1", name: "Missing", type: "issue", priority: "medium", by: "crawl", what: "The page has no H1, or an empty one, so its topic isn't stated.", fix: "Add one clear H1 that names what the page is about.", impact: "SEO + GEO" },
  { id: "h1/h1-multiple", group: "H1", name: "Multiple", type: "warning", priority: "medium", by: "crawl", what: "The page has more than one H1, which blurs what it is about.", fix: "Keep one H1 and turn the others into H2 to H6.", impact: "SEO + GEO" },
  { id: "h1/alt-text-in-h1", group: "H1", name: "Alt Text in h1", type: "warning", priority: "low", by: "crawl", what: "The H1 is only an image, often the logo, so the heading is its alt text.", fix: "Use real text for the main heading and take the logo out of the H1.", impact: "SEO + GEO" },
  { id: "h1/h1-non-sequential", group: "H1", name: "Non-sequential", type: "warning", priority: "low", by: "crawl", what: "Another heading comes before the H1.", fix: "Make the H1 the first heading on the page.", impact: "SEO + GEO" },
  { id: "h1/h1-duplicate", group: "H1", name: "Duplicate", type: "opportunity", priority: "low", by: "crawl", what: "Several pages share one H1.", fix: "Give each important page its own H1.", impact: "SEO + GEO" },
  { id: "h1/h1-over-70-characters", group: "H1", name: "Over 70 Characters", type: "opportunity", priority: "low", by: "crawl", what: "The H1 is longer than 70 characters.", fix: "Shorten it to the main point.", impact: "SEO + GEO" },
  { id: "h2/h2-missing", group: "H2", name: "Missing", type: "warning", priority: "low", by: "crawl", what: "The page has no H2, so its sections aren't labelled for readers or search engines.", fix: "Split the text into sections with descriptive H2s. Questions people ask work well.", impact: "SEO + GEO" },
  { id: "h2/h2-multiple", group: "H2", name: "Multiple", type: "warning", priority: "low", by: "crawl", what: "The page has several H2s. That is normal and only worth a look if they don't form a sensible outline.", fix: "Check that the headings read like a table of contents.", impact: "SEO + GEO" },
  { id: "h2/h2-non-sequential", group: "H2", name: "Non-sequential", type: "warning", priority: "low", by: "crawl", what: "The first heading after the H1 is not an H2.", fix: "Don't skip a level: H1, then H2, then H3.", impact: "SEO + GEO" },
  { id: "h2/h2-duplicate", group: "H2", name: "Duplicate", type: "opportunity", priority: "low", by: "crawl", what: "Several pages share the same first H2, often from a template.", fix: "Give sections on important pages their own headings, and take template text out of H2s.", impact: "SEO + GEO" },
  { id: "h2/h2-over-70-characters", group: "H2", name: "Over 70 Characters", type: "opportunity", priority: "low", by: "crawl", what: "An H2 is longer than 70 characters.", fix: "Shorten it.", impact: "SEO + GEO" },
  { id: "content/exact-duplicates", group: "Content", name: "Exact Duplicates", type: "issue", priority: "high", by: "crawl", what: "Two or more addresses return exactly the same page.", fix: "Choose one address, redirect or canonicalise the others to it, and link only to that one.", impact: "SEO + GEO" },
  { id: "content/spelling-errors", group: "Content", name: "Spelling Errors", type: "issue", priority: "medium", by: "review", what: "The page contains spelling mistakes.", fix: "Correct them, starting with headings and pages that sell.", impact: "SEO + GEO" },
  { id: "content/grammar-errors", group: "Content", name: "Grammar Errors", type: "issue", priority: "medium", by: "review", what: "The page contains grammar mistakes.", fix: "Correct them, starting with headings and pages that sell.", impact: "SEO + GEO" },
  { id: "content/soft-404-pages", group: "Content", name: "Soft 404 Pages", type: "warning", priority: "high", by: "crawl", what: "The page says it wasn't found but answers 200, so search engines keep it.", fix: "Answer 404 or 410, or redirect to a relevant page.", impact: "SEO + GEO" },
  { id: "content/lorem-ipsum-placeholder", group: "Content", name: "Lorem Ipsum Placeholder", type: "warning", priority: "high", by: "crawl", what: "Placeholder text (lorem ipsum) is still on the page.", fix: "Replace it with real copy or unpublish the page.", impact: "SEO + GEO" },
  { id: "content/near-duplicates", group: "Content", name: "Near Duplicates", type: "warning", priority: "medium", by: "crawl", what: "The page's text is at least 90% the same as another page's.", fix: "Merge the pages, or give each one content of its own.", impact: "SEO + GEO" },
  { id: "content/semantically-similar", group: "Content", name: "Semantically Similar", type: "warning", priority: "medium", by: "review", what: "Two pages cover the same subject in different words and may compete with each other.", fix: "Decide which page should rank, and merge or refocus the other.", impact: "SEO + GEO" },
  { id: "content/low-relevance-content", group: "Content", name: "Low Relevance Content", type: "warning", priority: "low", by: "review", what: "The page is off topic compared with the rest of the site.", fix: "Remove it, or rework it so it supports what the business sells.", impact: "SEO + GEO" },
  { id: "content/low-content-pages", group: "Content", name: "Low Content Pages", type: "opportunity", priority: "medium", by: "crawl", what: "The page has fewer than 200 words of its own, menus and footer aside.", fix: "Add what a buyer needs to decide: details, prices, answers to common questions.", impact: "SEO + GEO" },
  { id: "content/readability-difficult", group: "Content", name: "Readability Difficult", type: "opportunity", priority: "low", by: "crawl", what: "The text is hard to read: a Flesch score between 30 and 50, for English pages.", fix: "Shorten sentences and use simpler words.", impact: "SEO + GEO" },
  { id: "content/readability-very-difficult", group: "Content", name: "Readability Very Difficult", type: "opportunity", priority: "low", by: "crawl", what: "The text is very hard to read: a Flesch score below 30, for English pages.", fix: "Rewrite it in short sentences with everyday words.", impact: "SEO + GEO" },
  { id: "images/missing-alt-text", group: "Images", name: "Missing Alt Text", type: "issue", priority: "low", by: "crawl", what: "An image has an empty alt text. That is right for decoration, but not for images that carry meaning.", fix: "Describe images that carry meaning. Leave decorative ones empty.", impact: "SEO + GEO" },
  { id: "images/missing-alt-attribute", group: "Images", name: "Missing Alt Attribute", type: "issue", priority: "low", by: "crawl", what: "An image has no alt attribute at all, so screen readers may read out its file name.", fix: "Add alt to every image: a short description, or empty for decoration.", impact: "SEO + GEO" },
  { id: "images/background-images", group: "Images", name: "Background Images", type: "warning", priority: "low", by: "crawl", what: "Images are set as CSS backgrounds, which Google Images doesn't usually index and which can't have alt text.", fix: "Use normal image tags for pictures that matter.", impact: "SEO" },
  { id: "images/over-100-kb", group: "Images", name: "Over 100 kb", type: "opportunity", priority: "medium", by: "crawl", what: "An image file is larger than 100 KB and slows the page down.", fix: "Compress it, serve WebP or AVIF, and size it to how it is shown.", impact: "SEO" },
  { id: "images/alt-text-over-100-characters", group: "Images", name: "Alt Text Over 100 Characters", type: "opportunity", priority: "low", by: "crawl", what: "An alt text is longer than 100 characters.", fix: "Shorten it to what the image shows.", impact: "SEO" },
  { id: "images/incorrectly-sized-images", group: "Images", name: "Incorrectly Sized Images", type: "opportunity", priority: "low", by: "browser", what: "An image is much larger than the space it is shown in, so data is wasted.", fix: "Serve several sizes with srcset.", impact: "SEO" },
  { id: "images/missing-size-attributes", group: "Images", name: "Missing Size Attributes", type: "opportunity", priority: "low", by: "crawl", what: "Images have no width and height, so the page jumps while it loads.", fix: "Set width and height on every image.", impact: "SEO" },
  { id: "images/missing-image-title", group: "Images", name: "Missing Image Title", type: "opportunity", priority: "low", by: "crawl", what: "Images have no title attribute. It is optional and only shows on hover.", fix: "Low value: add one only where extra context helps.", impact: "SEO" },
  { id: "canonicals/multiple-conflicting", group: "Canonicals", name: "Multiple Conflicting", type: "issue", priority: "high", by: "crawl", what: "The page names several different canonical addresses, so Google may ignore them all.", fix: "Keep one canonical, set in one place.", impact: "SEO" },
  { id: "canonicals/non-indexable-canonical", group: "Canonicals", name: "Non-Indexable Canonical", type: "issue", priority: "high", by: "crawl", what: "The canonical points to a page that can't be indexed: it redirects, fails, is noindexed or is blocked.", fix: "Point it at a working, indexable page.", impact: "SEO" },
  { id: "canonicals/invalid-attribute-in-annotation", group: "Canonicals", name: "Invalid Attribute In Annotation", type: "issue", priority: "high", by: "crawl", what: "The canonical tag also has hreflang, lang, media or type, so Google ignores it.", fix: "Use a plain canonical tag and put the alternates in tags of their own.", impact: "SEO" },
  { id: "canonicals/contains-fragment-url", group: "Canonicals", name: "Contains Fragment URL", type: "issue", priority: "high", by: "crawl", what: "The canonical contains a # fragment, which Google doesn't support.", fix: "Remove everything from the # on.", impact: "SEO" },
  { id: "canonicals/canonicals-outside-head", group: "Canonicals", name: "Outside <head>", type: "issue", priority: "high", by: "crawl", what: "The canonical tag sits outside the head, where search engines ignore it.", fix: "Move it into the head, and remove anything invalid placed above it.", impact: "SEO" },
  { id: "canonicals/canonicalised", group: "Canonicals", name: "Canonicalised", type: "warning", priority: "high", by: "crawl", what: "The page names another page as its canonical, so it asks not to be indexed itself.", fix: "Check that this is intended. If the page should rank, point its canonical at itself.", impact: "SEO" },
  { id: "canonicals/canonical-missing", group: "Canonicals", name: "Missing", type: "warning", priority: "medium", by: "crawl", what: "The page has no canonical, so Google chooses between its versions by itself.", fix: "Add a canonical that points at the page's own address.", impact: "SEO" },
  { id: "canonicals/unlinked", group: "Canonicals", name: "Unlinked", type: "warning", priority: "medium", by: "full-crawl", what: "A canonical address isn't linked from anywhere on the site.", fix: "Link to it. Internal links should go to the canonical version.", impact: "SEO" },
  { id: "canonicals/canonical-multiple", group: "Canonicals", name: "Multiple", type: "warning", priority: "low", by: "crawl", what: "The page has more than one canonical tag.", fix: "Keep one, set in one place.", impact: "SEO" },
  { id: "canonicals/canonical-is-relative", group: "Canonicals", name: "Canonical Is Relative", type: "warning", priority: "low", by: "crawl", what: "The canonical is a relative address, which easily goes wrong on other hosts or folders.", fix: "Write the full https:// address.", impact: "SEO" },
  { id: "pagination/pagination-url-not-in-anchor-tag", group: "Pagination", name: "Pagination URL Not In Anchor Tag", type: "issue", priority: "high", by: "crawl", what: "The next or previous page is named in the head but isn't linked on the page.", fix: "Add normal links to the next and previous pages.", impact: "SEO" },
  { id: "pagination/non-200-pagination-urls", group: "Pagination", name: "Non-200 Pagination URLs", type: "issue", priority: "high", by: "crawl", what: "A rel next or prev address doesn't answer 200.", fix: "Correct the address or remove the tag.", impact: "SEO" },
  { id: "pagination/unlinked-pagination-urls", group: "Pagination", name: "Unlinked Pagination URLs", type: "issue", priority: "medium", by: "full-crawl", what: "A rel next or prev address isn't linked from anywhere on the site.", fix: "Link to paginated pages with normal links.", impact: "SEO" },
  { id: "pagination/multiple-pagination-urls", group: "Pagination", name: "Multiple Pagination URLs", type: "issue", priority: "low", by: "crawl", what: "The page has more than one rel next or more than one rel prev.", fix: "Keep one of each.", impact: "SEO" },
  { id: "pagination/pagination-loop", group: "Pagination", name: "Pagination Loop", type: "issue", priority: "low", by: "crawl", what: "Following rel next leads back to a page already seen.", fix: "Correct the sequence so it ends on the last page.", impact: "SEO" },
  { id: "pagination/sequence-error", group: "Pagination", name: "Sequence Error", type: "issue", priority: "low", by: "crawl", what: "Rel next and prev don't confirm each other between two pages.", fix: "Make each page's prev point back at the page that names it as next.", impact: "SEO" },
  { id: "pagination/non-indexable", group: "Pagination", name: "Non-Indexable", type: "warning", priority: "high", by: "crawl", what: "A paginated page can't be indexed, often because its canonical points at page one.", fix: "Give each page in the series a canonical to itself.", impact: "SEO" },
  { id: "directives/directive-outside-head", group: "Directives", name: "Outside <head>", type: "issue", priority: "high", by: "crawl", what: "The meta robots tag sits outside the head, where it may be ignored.", fix: "Move it into the head.", impact: "SEO + GEO" },
  { id: "directives/noimageindex", group: "Directives", name: "NoImageIndex", type: "issue", priority: "low", by: "crawl", what: "The page asks Google not to index its images.", fix: "Remove it if the images should appear in Google Images.", impact: "SEO + GEO" },
  { id: "directives/noindex", group: "Directives", name: "Noindex", type: "warning", priority: "high", by: "crawl", what: "The page asks search engines not to index it.", fix: "Check that it is intended. Remove it from pages that should rank.", impact: "SEO + GEO" },
  { id: "directives/nofollow", group: "Directives", name: "Nofollow", type: "warning", priority: "high", by: "crawl", what: "The page asks search engines not to follow any of its links.", fix: "Remove it unless none of the links should pass value.", impact: "SEO + GEO" },
  { id: "directives/none", group: "Directives", name: "None", type: "warning", priority: "high", by: "crawl", what: "The page is set to none, which means noindex and nofollow together.", fix: "Check that it is intended. Remove it from pages that should rank.", impact: "SEO + GEO" },
  { id: "directives/unavailable-after", group: "Directives", name: "Unavailable_After", type: "warning", priority: "medium", by: "crawl", what: "The page asks to be dropped from Google after a date.", fix: "Check the date, and remove it if the page should stay.", impact: "SEO + GEO" },
  { id: "directives/nosnippet", group: "Directives", name: "NoSnippet", type: "warning", priority: "low", by: "crawl", what: "The page forbids snippets, which also keeps it out of Google's AI answers.", fix: "Remove it unless there is a legal reason.", impact: "SEO + GEO" },
  { id: "directives/noodp", group: "Directives", name: "NoODP", type: "warning", priority: "low", by: "crawl", what: "The page has a noodp directive, which no search engine uses any more.", fix: "Delete it.", impact: "SEO + GEO" },
  { id: "directives/noydir", group: "Directives", name: "NoYDIR", type: "warning", priority: "low", by: "crawl", what: "The page has a noydir directive, which no search engine uses any more.", fix: "Delete it.", impact: "SEO + GEO" },
  { id: "directives/notranslate", group: "Directives", name: "NoTranslate", type: "warning", priority: "low", by: "crawl", what: "The page asks Google not to offer a translation.", fix: "Remove it if foreign visitors matter.", impact: "SEO + GEO" },
  { id: "hreflang/non-200-hreflang-urls", group: "Hreflang", name: "Non-200 Hreflang URLs", type: "issue", priority: "high", by: "crawl", what: "An hreflang address doesn't answer 200.", fix: "Point it at the working language version or remove it.", impact: "SEO" },
  { id: "hreflang/missing-return-links", group: "Hreflang", name: "Missing Return Links", type: "issue", priority: "high", by: "crawl", what: "A language version doesn't link back to this page, so Google ignores the pair.", fix: "List every version, including itself, on every version.", impact: "SEO" },
  { id: "hreflang/inconsistent-language-region-confirmation-links", group: "Hreflang", name: "Inconsistent Language & Region Confirmation Links", type: "issue", priority: "high", by: "crawl", what: "Two versions give different language codes for the same page.", fix: "Use the same code for a page everywhere.", impact: "SEO" },
  { id: "hreflang/non-canonical-return-links", group: "Hreflang", name: "Non-Canonical Return Links", type: "issue", priority: "high", by: "crawl", what: "A return link goes to an address that isn't the page's canonical.", fix: "Use canonical addresses only.", impact: "SEO" },
  { id: "hreflang/noindex-returns-links", group: "Hreflang", name: "Noindex Returns Links", type: "issue", priority: "high", by: "crawl", what: "A language version in the set is noindexed.", fix: "Remove the noindex, or take the page out of the set.", impact: "SEO" },
  { id: "hreflang/incorrect-language-region-codes", group: "Hreflang", name: "Incorrect Language & Region Codes", type: "issue", priority: "high", by: "crawl", what: "An hreflang code isn't valid, such as en-uk instead of en-gb.", fix: "Use ISO 639-1 for the language and, if needed, ISO 3166-1 for the country.", impact: "SEO" },
  { id: "hreflang/multiple-entries", group: "Hreflang", name: "Multiple Entries", type: "issue", priority: "high", by: "crawl", what: "One language code is used for several addresses.", fix: "Give each code one address.", impact: "SEO" },
  { id: "hreflang/self-reference-only", group: "Hreflang", name: "Self Reference Only", type: "issue", priority: "high", by: "crawl", what: "The page's only hreflang points at itself, which does nothing.", fix: "Add the other language versions or remove it.", impact: "SEO" },
  { id: "hreflang/not-using-canonical", group: "Hreflang", name: "Not Using Canonical", type: "issue", priority: "high", by: "crawl", what: "The page's own hreflang entry isn't its canonical address.", fix: "Use the canonical address in hreflang.", impact: "SEO" },
  { id: "hreflang/hreflang-outside-head", group: "Hreflang", name: "Outside <head>", type: "issue", priority: "high", by: "crawl", what: "Hreflang tags sit outside the head, where search engines ignore them.", fix: "Move them into the head, and remove anything invalid placed above them.", impact: "SEO" },
  { id: "hreflang/unlinked-hreflang-urls", group: "Hreflang", name: "Unlinked Hreflang URLs", type: "issue", priority: "medium", by: "full-crawl", what: "A language version is only reachable through hreflang.", fix: "Link to it, for example from a language switcher.", impact: "SEO" },
  { id: "hreflang/mismatch-with-html-lang-attribute", group: "Hreflang", name: "Mismatch with HTML Lang Attribute", type: "warning", priority: "medium", by: "crawl", what: "The page's lang attribute names a different language than its hreflang.", fix: "Correct whichever is wrong.", impact: "SEO" },
  { id: "hreflang/missing-self-reference", group: "Hreflang", name: "Missing Self Reference", type: "warning", priority: "low", by: "crawl", what: "The page's hreflang set doesn't include the page itself.", fix: "Add it.", impact: "SEO" },
  { id: "hreflang/missing-x-default", group: "Hreflang", name: "Missing X-Default", type: "warning", priority: "low", by: "crawl", what: "The hreflang set has no x-default for visitors whose language isn't covered.", fix: "Add one that points at the general or English version.", impact: "SEO" },
  { id: "javascript/noindex-only-in-original-html", group: "JavaScript", name: "Noindex Only in Original HTML", type: "issue", priority: "high", by: "browser", what: "The HTML says noindex and a script removes it. Google stops at the noindex and never runs the script.", fix: "Remove the noindex from the HTML if the page should rank.", impact: "SEO + GEO" },
  { id: "javascript/nofollow-only-in-original-html", group: "JavaScript", name: "Nofollow Only in Original HTML", type: "issue", priority: "high", by: "browser", what: "The HTML says nofollow and a script removes it. Google may never follow the links.", fix: "Remove the nofollow from the HTML.", impact: "SEO + GEO" },
  { id: "javascript/canonical-mismatch", group: "JavaScript", name: "Canonical Mismatch", type: "issue", priority: "high", by: "browser", what: "Scripts change the canonical, so Google sees two different ones.", fix: "Put the right canonical in the HTML and leave it alone.", impact: "SEO + GEO" },
  { id: "javascript/uses-old-ajax-crawling-scheme-urls", group: "JavaScript", name: "Uses Old AJAX Crawling Scheme URLs", type: "issue", priority: "medium", by: "crawl", what: "Addresses use #!, a scheme Google dropped in 2015.", fix: "Use normal addresses and render the pages on the server.", impact: "SEO + GEO" },
  { id: "javascript/uses-old-ajax-crawling-scheme-meta-fragment-tag", group: "JavaScript", name: "Uses Old AJAX Crawling Scheme Meta Fragment Tag", type: "issue", priority: "medium", by: "crawl", what: "The page has a meta fragment tag from a scheme Google dropped in 2015.", fix: "Delete the tag and render the page on the server.", impact: "SEO + GEO" },
  { id: "javascript/pages-with-blocked-resources", group: "JavaScript", name: "Pages with Blocked Resources", type: "warning", priority: "high", by: "browser", what: "Files needed to draw the page are blocked or fail to load.", fix: "Unblock them in robots.txt and fix the errors.", impact: "SEO + GEO" },
  { id: "javascript/contains-javascript-links", group: "JavaScript", name: "Contains JavaScript Links", type: "warning", priority: "medium", by: "browser", what: "Some links only exist after scripts have run. Most AI crawlers never see them.", fix: "Put important links in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/contains-javascript-content", group: "JavaScript", name: "Contains JavaScript Content", type: "warning", priority: "medium", by: "browser", what: "Some text only exists after scripts have run. Most AI crawlers never see it.", fix: "Render important text on the server.", impact: "SEO + GEO" },
  { id: "javascript/page-title-only-in-rendered-html", group: "JavaScript", name: "Page Title Only in Rendered HTML", type: "warning", priority: "medium", by: "browser", what: "The title only exists after scripts have run.", fix: "Put the title in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/page-title-updated-by-javascript", group: "JavaScript", name: "Page Title Updated by JavaScript", type: "warning", priority: "medium", by: "browser", what: "Scripts change the title, so the HTML and the page disagree.", fix: "Put the final title in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/meta-description-only-in-rendered-html", group: "JavaScript", name: "Meta Description Only in Rendered HTML", type: "warning", priority: "medium", by: "browser", what: "The meta description only exists after scripts have run.", fix: "Put it in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/meta-description-updated-by-javascript", group: "JavaScript", name: "Meta Description Updated by JavaScript", type: "warning", priority: "medium", by: "browser", what: "Scripts change the meta description.", fix: "Put the final version in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/h1-only-in-rendered-html", group: "JavaScript", name: "H1 Only in Rendered HTML", type: "warning", priority: "medium", by: "browser", what: "The H1 only exists after scripts have run.", fix: "Put the H1 in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/h1-updated-by-javascript", group: "JavaScript", name: "H1 Updated by JavaScript", type: "warning", priority: "medium", by: "browser", what: "Scripts change the H1.", fix: "Put the final H1 in the HTML.", impact: "SEO + GEO" },
  { id: "javascript/canonical-only-in-rendered-html", group: "JavaScript", name: "Canonical Only in Rendered HTML", type: "warning", priority: "low", by: "browser", what: "The canonical only exists after scripts have run.", fix: "Put it in the HTML or the HTTP header.", impact: "SEO + GEO" },
  { id: "javascript/pages-with-javascript-errors", group: "JavaScript", name: "Pages With JavaScript Errors", type: "warning", priority: "low", by: "browser", what: "Scripts on the page fail with errors, which can leave content missing.", fix: "Fix the errors that affect what visitors see or do.", impact: "SEO + GEO" },
  { id: "links/pages-with-empty-anchor-tags", group: "Links", name: "Pages With Empty Anchor Tags", type: "issue", priority: "high", by: "crawl", what: "The page has links with an empty address, so there is nothing to follow.", fix: "Add the address or remove the link.", impact: "SEO" },
  { id: "links/outlinks-to-localhost", group: "Links", name: "Outlinks To Localhost", type: "issue", priority: "high", by: "crawl", what: "The page links to localhost, a developer's own computer.", fix: "Replace it with the public address.", impact: "SEO" },
  { id: "links/pages-with-uncrawlable-internal-outlinks", group: "Links", name: "Pages With Uncrawlable Internal Outlinks", type: "warning", priority: "high", by: "crawl", what: "Some links only work through scripts, so search engines may not follow them.", fix: "Use a normal link with an address in href.", impact: "SEO + GEO" },
  { id: "links/pages-without-internal-outlinks", group: "Links", name: "Pages Without Internal Outlinks", type: "warning", priority: "high", by: "crawl", what: "The page's HTML has no links to other pages of the site. They may be added by scripts.", fix: "Put navigation and related links in the HTML.", impact: "SEO + GEO" },
  { id: "links/non-indexable-page-inlinks-only", group: "Links", name: "Non-Indexable Page Inlinks Only", type: "warning", priority: "high", by: "full-crawl", what: "The page is only linked from pages that can't be indexed, so search engines may lose track of it.", fix: "Link to it from an indexable page.", impact: "SEO" },
  { id: "links/internal-nofollow-outlinks", group: "Links", name: "Internal Nofollow Outlinks", type: "warning", priority: "low", by: "crawl", what: "Internal links are marked nofollow, so they pass no value.", fix: "Remove the nofollow from links to pages that should rank.", impact: "SEO" },
  { id: "links/pages-with-high-external-outlinks", group: "Links", name: "Pages With High External Outlinks", type: "warning", priority: "low", by: "crawl", what: "The page has more than 100 links to other sites.", fix: "Keep the ones that help readers and trust the source.", impact: "SEO" },
  { id: "links/pages-with-high-internal-outlinks", group: "Links", name: "Pages With High Internal Outlinks", type: "warning", priority: "low", by: "crawl", what: "The page has more than 1,000 internal links.", fix: "Cut links to unimportant pages.", impact: "SEO" },
  { id: "links/follow-nofollow-internal-inlinks-to-page", group: "Links", name: "Follow & Nofollow Internal Inlinks To Page", type: "warning", priority: "low", by: "crawl", what: "Some internal links to the page are nofollow and others aren't.", fix: "Decide once. Pages that should rank need normal links.", impact: "SEO" },
  { id: "links/internal-nofollow-inlinks-only", group: "Links", name: "Internal Nofollow Inlinks Only", type: "warning", priority: "low", by: "full-crawl", what: "Every internal link to the page is nofollow.", fix: "Remove the nofollow if the page should rank.", impact: "SEO" },
  { id: "links/pages-with-high-crawl-depth", group: "Links", name: "Pages With High Crawl Depth", type: "opportunity", priority: "medium", by: "crawl", what: "The page is four or more clicks away from the start page.", fix: "Link important pages from the menu, the home page or a hub page.", impact: "SEO" },
  { id: "links/internal-outlinks-with-no-anchor-text", group: "Links", name: "Internal Outlinks With No Anchor Text", type: "opportunity", priority: "low", by: "crawl", what: "Internal links have no text, or only an image without alt text.", fix: "Add descriptive link text, or alt text on the image.", impact: "SEO" },
  { id: "links/non-descriptive-anchor-text-in-internal-outlinks", group: "Links", name: "Non-Descriptive Anchor Text In Internal Outlinks", type: "opportunity", priority: "low", by: "crawl", what: 'Internal links say things like "click here" or "learn more".', fix: "Say what the reader will find on the other page.", impact: "SEO" },
  { id: "amp/non-200-response", group: "AMP", name: "Non-200 Response", type: "issue", priority: "high", by: "crawl", what: "An AMP address doesn't answer 200.", fix: "Fix the AMP page or remove the amphtml link.", impact: "SEO" },
  { id: "amp/missing-non-amp-return-link", group: "AMP", name: "Missing Non-AMP Return Link", type: "issue", priority: "high", by: "crawl", what: "The normal page doesn't link back to its AMP version.", fix: "Add an amphtml link on the normal page.", impact: "SEO" },
  { id: "amp/missing-canonical-to-non-amp", group: "AMP", name: "Missing Canonical to Non-AMP", type: "issue", priority: "high", by: "crawl", what: "The AMP page's canonical is another AMP page.", fix: "Point it at the normal page.", impact: "SEO" },
  { id: "amp/amp-non-indexable-canonical", group: "AMP", name: "Non-Indexable Canonical", type: "issue", priority: "high", by: "crawl", what: "The AMP page's canonical can't be indexed.", fix: "Point it at an indexable normal page.", impact: "SEO" },
  { id: "amp/missing-htmlamp-tag", group: "AMP", name: "Missing <html amp> Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page lacks the amp attribute on its html tag.", fix: "Add it.", impact: "SEO" },
  { id: "amp/missing-invalid-doctype-html-tag", group: "AMP", name: "Missing/Invalid Doctype HTML Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page doesn't start with the HTML doctype.", fix: "Start the document with <!doctype html>.", impact: "SEO" },
  { id: "amp/amp-missing-head-tag", group: "AMP", name: "Missing Head Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page has no head tag.", fix: "Add it.", impact: "SEO" },
  { id: "amp/amp-missing-body-tag", group: "AMP", name: "Missing Body Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page has no body tag.", fix: "Add it.", impact: "SEO" },
  { id: "amp/amp-missing-canonical", group: "AMP", name: "Missing Canonical", type: "issue", priority: "high", by: "crawl", what: "The AMP page has no canonical.", fix: "Point it at the normal page, or at itself if there is none.", impact: "SEO" },
  { id: "amp/missing-invalid-meta-charset-tag", group: "AMP", name: "Missing/Invalid Meta Charset Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page doesn't start its head with the UTF-8 charset tag.", fix: "Make it the first tag in the head.", impact: "SEO" },
  { id: "amp/missing-invalid-meta-viewport-tag", group: "AMP", name: "Missing/Invalid Meta Viewport Tag", type: "issue", priority: "high", by: "crawl", what: "The AMP page has no valid viewport tag.", fix: "Add one with width=device-width.", impact: "SEO" },
  { id: "amp/missing-invalid-amp-script", group: "AMP", name: "Missing/Invalid AMP Script", type: "issue", priority: "high", by: "crawl", what: "The AMP page doesn't load the AMP script.", fix: "Add the AMP runtime script to the head.", impact: "SEO" },
  { id: "amp/missing-invalid-amp-boilerplate", group: "AMP", name: "Missing/Invalid AMP Boilerplate", type: "issue", priority: "high", by: "crawl", what: "The AMP page lacks the required boilerplate style.", fix: "Add the boilerplate from the AMP documentation.", impact: "SEO" },
  { id: "amp/contains-disallowed-html", group: "AMP", name: "Contains Disallowed HTML", type: "issue", priority: "high", by: "review", what: "The AMP page contains HTML that AMP doesn't allow.", fix: "Run it through validator.ampproject.org and remove what it lists.", impact: "SEO" },
  { id: "amp/other-validation-errors", group: "AMP", name: "Other Validation Errors", type: "issue", priority: "high", by: "review", what: "The AMP page has other validation errors.", fix: "Run it through validator.ampproject.org and fix what it lists.", impact: "SEO" },
  { id: "amp/indexable", group: "AMP", name: "Indexable", type: "warning", priority: "high", by: "crawl", what: "An AMP page can be indexed next to its normal version.", fix: "Point its canonical at the normal page.", impact: "SEO" },
  { id: "structured-data/validation-errors", group: "Structured Data", name: "Validation Errors", type: "issue", priority: "high", by: "review", what: "The structured data uses types or properties that Schema.org doesn't have.", fix: "Check the page at validator.schema.org and fix what it lists.", impact: "SEO + GEO" },
  { id: "structured-data/rich-result-validation-errors", group: "Structured Data", name: "Rich Result Validation Errors", type: "issue", priority: "high", by: "crawl", what: "The structured data lacks a property Google requires, so the page can't get that rich result.", fix: "Add the required properties and check with Google's Rich Results Test.", impact: "SEO + GEO" },
  { id: "structured-data/parse-errors", group: "Structured Data", name: "Parse Errors", type: "issue", priority: "high", by: "crawl", what: "The structured data can't be read, usually because of a syntax mistake in the JSON.", fix: "Fix the JSON. A stray comma or an unescaped quote is enough to break it.", impact: "SEO + GEO" },
  { id: "structured-data/structured-data-missing", group: "Structured Data", name: "Missing", type: "opportunity", priority: "low", by: "crawl", what: "The page has no structured data, so search and AI engines have to guess what it is about.", fix: "Add the types that fit: Organization or LocalBusiness, Product or Service, FAQPage, BreadcrumbList.", impact: "SEO + GEO" },
  { id: "structured-data/validation-warnings", group: "Structured Data", name: "Validation Warnings", type: "opportunity", priority: "low", by: "review", what: "The structured data has warnings, such as an outdated vocabulary.", fix: "Move old markup to Schema.org.", impact: "SEO + GEO" },
  { id: "structured-data/rich-result-validation-warnings", group: "Structured Data", name: "Rich Result Validation Warnings", type: "opportunity", priority: "low", by: "review", what: "The structured data lacks properties Google recommends.", fix: "Add the ones you have real data for.", impact: "SEO + GEO" },
  { id: "sitemaps/xml-sitemap-with-over-50k-urls", group: "Sitemaps", name: "XML Sitemap With Over 50k URLs", type: "issue", priority: "high", by: "crawl", what: "An XML sitemap lists more than 50,000 addresses, the maximum.", fix: "Split it and list the parts in a sitemap index.", impact: "SEO" },
  { id: "sitemaps/xml-sitemap-over-50mb", group: "Sitemaps", name: "XML Sitemap Over 50mb", type: "issue", priority: "high", by: "crawl", what: "An XML sitemap is larger than 50 MB, the maximum.", fix: "Split it and list the parts in a sitemap index.", impact: "SEO" },
  { id: "sitemaps/urls-not-in-sitemap", group: "Sitemaps", name: "URLs Not In Sitemap", type: "issue", priority: "medium", by: "crawl", what: "Indexable pages are missing from the XML sitemap.", fix: "Add them. Most site builders can do it automatically.", impact: "SEO" },
  { id: "sitemaps/orphan-urls", group: "Sitemaps", name: "Orphan URLs", type: "issue", priority: "medium", by: "full-crawl", what: "Pages in the XML sitemap aren't linked from anywhere on the site.", fix: "Link to the ones that matter and take the rest out of the sitemap.", impact: "SEO" },
  { id: "sitemaps/non-indexable-urls-in-sitemap", group: "Sitemaps", name: "Non-Indexable URLs In Sitemap", type: "issue", priority: "medium", by: "crawl", what: "The XML sitemap lists pages that redirect, fail or can't be indexed.", fix: "List only indexable pages that answer 200.", impact: "SEO" },
  { id: "sitemaps/urls-in-multiple-sitemaps", group: "Sitemaps", name: "URLs In Multiple Sitemaps", type: "warning", priority: "low", by: "crawl", what: "The same address is listed in several sitemaps.", fix: "List each page once.", impact: "SEO" },
  { id: "pagespeed/document-request-latency", group: "PageSpeed", name: "Document Request Latency", type: "opportunity", priority: "medium", by: "lighthouse", rule: "document-latency-insight", what: "The server is slow to send the page, redirects first, or sends it uncompressed.", fix: "Cache pages, remove redirects and turn on compression.", impact: "GEO + UX" },
  { id: "pagespeed/lcp-request-discovery", group: "PageSpeed", name: "LCP Request Discovery", type: "opportunity", priority: "medium", by: "lighthouse", rule: "lcp-discovery-insight", what: "The browser finds the main image late.", fix: `Put it in the HTML with fetchpriority="high" and don't lazy-load it.`, impact: "GEO + UX" },
  { id: "pagespeed/eliminate-render-blocking-resources", group: "PageSpeed", name: "Render Blocking Requests", type: "opportunity", priority: "medium", by: "lighthouse", rule: "render-blocking-insight", what: "Styles or scripts keep the page blank while they load.", fix: "Inline the critical styles and defer the rest.", impact: "GEO + UX" },
  { id: "pagespeed/network-dependency-tree", group: "PageSpeed", name: "Network Dependency Tree", type: "opportunity", priority: "medium", by: "lighthouse", rule: "network-dependency-tree-insight", what: "Files load one after another in a long chain.", fix: "Shorten the chain and preload what is needed first.", impact: "GEO + UX" },
  { id: "pagespeed/serve-static-assets-with-an-efficient-cache-policy", group: "PageSpeed", name: "Use Efficient Cache Lifetimes", type: "opportunity", priority: "medium", by: "lighthouse", rule: "cache-insight", what: "Files aren't cached for long, so returning visitors download them again.", fix: "Cache versioned files for a year.", impact: "GEO + UX" },
  { id: "pagespeed/avoid-large-layout-shifts", group: "PageSpeed", name: "Layout Shift Culprits", type: "opportunity", priority: "medium", by: "lighthouse", rule: "cls-culprits-insight", what: "Parts of the page move while it loads.", fix: "Reserve space for images, ads and banners.", impact: "GEO + UX" },
  { id: "pagespeed/improve-image-delivery", group: "PageSpeed", name: "Improve Image Delivery", type: "opportunity", priority: "medium", by: "lighthouse", rule: "image-delivery-insight", what: "Images could be much smaller in a better format or size.", fix: "Use WebP or AVIF and serve the size that is shown.", impact: "GEO + UX" },
  { id: "pagespeed/forced-reflow", group: "PageSpeed", name: "Forced Reflow", type: "opportunity", priority: "medium", by: "lighthouse", rule: "forced-reflow-insight", what: "Scripts force the browser to work out the layout again and again.", fix: "Read sizes before changing styles, not after.", impact: "GEO + UX" },
  { id: "pagespeed/avoid-serving-legacy-javascript-to-modern-browsers", group: "PageSpeed", name: "Legacy JavaScript", type: "opportunity", priority: "medium", by: "lighthouse", rule: "legacy-javascript-insight", what: "Modern browsers get extra code meant for old ones.", fix: "Build for current browsers.", impact: "GEO + UX" },
  { id: "pagespeed/duplicated-javascript", group: "PageSpeed", name: "Duplicated JavaScript", type: "opportunity", priority: "medium", by: "lighthouse", rule: "duplicated-javascript-insight", what: "The same library is loaded more than once.", fix: "Load one copy.", impact: "GEO + UX" },
  { id: "pagespeed/avoid-enormous-network-payloads", group: "PageSpeed", name: "Avoid Enormous Network Payloads", type: "opportunity", priority: "medium", by: "lighthouse", rule: "total-byte-weight", what: "The page downloads a lot of data in total.", fix: "Compress images and video, and drop scripts nobody uses.", impact: "GEO + UX" },
  { id: "pagespeed/minify-css", group: "PageSpeed", name: "Minify CSS", type: "opportunity", priority: "medium", by: "lighthouse", rule: "unminified-css", what: "CSS files contain spaces and comments browsers don't need.", fix: "Minify them when the site is built.", impact: "GEO + UX" },
  { id: "pagespeed/minify-javascript", group: "PageSpeed", name: "Minify JavaScript", type: "opportunity", priority: "medium", by: "lighthouse", rule: "unminified-javascript", what: "JavaScript files contain spaces and comments browsers don't need.", fix: "Minify them when the site is built.", impact: "GEO + UX" },
  { id: "pagespeed/remove-unused-css", group: "PageSpeed", name: "Reduce Unused CSS", type: "opportunity", priority: "medium", by: "lighthouse", rule: "unused-css-rules", what: "Much of the CSS isn't used on the page.", fix: "Load styles only where they are needed.", impact: "GEO + UX" },
  { id: "pagespeed/remove-unused-javascript", group: "PageSpeed", name: "Reduce Unused JavaScript", type: "opportunity", priority: "medium", by: "lighthouse", rule: "unused-javascript", what: "Much of the JavaScript isn't used on the page.", fix: "Remove unused plugins and tags, and load the rest when needed.", impact: "GEO + UX" },
  { id: "pagespeed/reduce-javascript-execution-time", group: "PageSpeed", name: "Reduce JavaScript Execution Time", type: "opportunity", priority: "medium", by: "lighthouse", rule: "bootup-time", what: "Scripts keep the processor busy while the page loads.", fix: "Load fewer scripts, and split up long tasks.", impact: "GEO + UX" },
  { id: "pagespeed/minimize-main-thread-work", group: "PageSpeed", name: "Minimize Main-Thread Work", type: "opportunity", priority: "medium", by: "lighthouse", rule: "mainthread-work-breakdown", what: "The browser is busy for a long time before the page responds.", fix: "Load less script and simplify styles and layout.", impact: "GEO + UX" },
  { id: "pagespeed/avoid-excessive-dom-size", group: "PageSpeed", name: "Optimize DOM Size", type: "opportunity", priority: "low", by: "lighthouse", rule: "dom-size-insight", what: "The page has a very large number of elements.", fix: "Simplify the template, and load long lists in parts.", impact: "GEO + UX" },
  { id: "pagespeed/ensure-text-remains-visible-during-webfont-load", group: "PageSpeed", name: "Font Display", type: "opportunity", priority: "low", by: "lighthouse", rule: "font-display-insight", what: "Text stays invisible until its font has loaded.", fix: "Set font-display: swap.", impact: "GEO + UX" },
  { id: "mobile/viewport-not-set", group: "Mobile", name: "Viewport Not Set", type: "issue", priority: "high", by: "crawl", what: "The page has no viewport tag, or an incomplete one, so phones may show it zoomed out.", fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.', impact: "GEO + UX" },
  { id: "mobile/content-not-sized-correctly", group: "Mobile", name: "Content Not Sized Correctly", type: "issue", priority: "high", by: "browser", what: "The content is wider than a phone's screen, so people have to scroll sideways.", fix: "Make images, tables and fixed-width blocks fit the screen.", impact: "GEO + UX" },
  { id: "mobile/illegible-font-size", group: "Mobile", name: "Illegible Font Size", type: "issue", priority: "high", by: "browser", what: "Much of the text is smaller than 12 pixels on a phone.", fix: "Use at least 16 pixels for body text.", impact: "GEO + UX" },
  { id: "mobile/contains-unsupported-plugins", group: "Mobile", name: "Contains Unsupported Plugins", type: "issue", priority: "high", by: "crawl", what: "The page uses Flash or another plugin that phones don't support.", fix: "Replace it with HTML5.", impact: "GEO + UX" },
  { id: "mobile/target-size", group: "Mobile", name: "Target Size", type: "issue", priority: "medium", by: "lighthouse", rule: "target-size", what: "Buttons or links are too small or too close together to tap.", fix: "Make them at least 24 by 24 pixels with space between them.", impact: "GEO + UX" },
  { id: "mobile/mobile-alternate-link", group: "Mobile", name: "Mobile Alternate Link", type: "warning", priority: "high", by: "crawl", what: "The site has a separate mobile address for this page.", fix: "Plan a responsive design with one address per page.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-accesskey-attribute-value-must-be-unique", group: "Accessibility", name: "Best Practice - Accesskey Attribute Value Must Be Unique", type: "warning", priority: "high", by: "axe", rule: "accesskeys", what: "Against accessibility best practice: Accesskey Attribute Value Must Be Unique.", fix: "Give every access key a value of its own.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-elements-must-not-have-tabindex-greater-than-zero", group: "Accessibility", name: "Best Practice - Elements Must Not Have Tabindex Greater Than Zero", type: "warning", priority: "high", by: "axe", rule: "tabindex", what: "Against accessibility best practice: Elements Must Not Have Tabindex Greater Than Zero.", fix: "Use tabindex 0 or none, and let the order of the HTML set the order of focus.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-aria-dialog-alertdialog-require-accessible-name", group: "Accessibility", name: "Best Practice - ARIA Dialog & Alertdialog Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-dialog-name", what: "Against accessibility best practice: ARIA Dialog & Alertdialog Require Accessible Name.", fix: "Name each dialog with aria-label or aria-labelledby.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-aria-treeitem-nodes-require-accessible-name", group: "Accessibility", name: "Best Practice - ARIA Treeitem Nodes Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-treeitem-name", what: "Against accessibility best practice: ARIA Treeitem Nodes Require Accessible Name.", fix: "Give each tree item text or an aria-label.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-roletext-should-have-no-focusable-descendants", group: "Accessibility", name: "Best Practice - Role=text Should Have No Focusable Descendants", type: "warning", priority: "high", by: "axe", rule: "aria-text", what: "Against accessibility best practice: Role=text Should Have No Focusable Descendants.", fix: 'Take links and buttons out of elements with role="text".', impact: "GEO + UX" },
  { id: "accessibility/best-practice-form-elements-should-have-visible-label", group: "Accessibility", name: "Best Practice - Form Elements Should Have Visible Label", type: "warning", priority: "high", by: "axe", rule: "label-title-only", what: "Against accessibility best practice: Form Elements Should Have Visible Label.", fix: "Show a visible label. A title or placeholder isn't enough.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-frames-should-be-tested-with-axe-core", group: "Accessibility", name: "Best Practice - Frames Should Be Tested With axe-core", type: "warning", priority: "high", by: "axe", rule: "frame-tested", what: "Against accessibility best practice: Frames Should Be Tested With axe-core.", fix: "Test the embedded page on its own.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-scope-attribute-should-be-used-correctly-on-tables", group: "Accessibility", name: "Best Practice - Scope Attribute Should Be Used Correctly On Tables", type: "warning", priority: "high", by: "axe", rule: "scope-attr-valid", what: "Against accessibility best practice: Scope Attribute Should Be Used Correctly On Tables.", fix: "Use scope only on th, with row or col.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-scrollable-region-requires-keyboard-access", group: "Accessibility", name: "WCAG 2.0 A - Scrollable Region Requires Keyboard Access", type: "warning", priority: "high", by: "axe", rule: "scrollable-region-focusable", what: "Fails WCAG 2.0 A: Scrollable Region Requires Keyboard Access.", fix: 'Make the scrolling area reachable by keyboard, for example with tabindex="0".', impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-required-aria-attributes-must-be-provided", group: "Accessibility", name: "WCAG 2.0 A - Required ARIA Attributes Must Be Provided", type: "warning", priority: "high", by: "axe", rule: "aria-required-attr", what: "Fails WCAG 2.0 A: Required ARIA Attributes Must Be Provided.", fix: "Add the attributes the role needs, or use a native element.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-attribute-must-be-used-as-specified-for-role", group: "Accessibility", name: "WCAG 2.0 A - ARIA Attribute Must Be Used As Specified For Role", type: "warning", priority: "high", by: "axe", rule: "aria-conditional-attr", what: "Fails WCAG 2.0 A: ARIA Attribute Must Be Used As Specified For Role.", fix: "Use the attribute only the way its role allows.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-attributes-require-valid-values", group: "Accessibility", name: "WCAG 2.0 A - ARIA Attributes Require Valid Values", type: "warning", priority: "high", by: "axe", rule: "aria-valid-attr-value", what: "Fails WCAG 2.0 A: ARIA Attributes Require Valid Values.", fix: "Correct the value, and check that the ids it names exist.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-attributes-require-valid-names", group: "Accessibility", name: "WCAG 2.0 A - ARIA Attributes Require Valid Names", type: "warning", priority: "high", by: "axe", rule: "aria-valid-attr", what: "Fails WCAG 2.0 A: ARIA Attributes Require Valid Names.", fix: "Correct the misspelled aria attribute.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-commands-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Commands Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-command-name", what: "Fails WCAG 2.0 A: ARIA Commands Require Accessible Name.", fix: "Give the button, link or menu item text or an aria-label.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-input-fields-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Input Fields Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-input-field-name", what: "Fails WCAG 2.0 A: ARIA Input Fields Require Accessible Name.", fix: "Label the field with aria-label or aria-labelledby.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-meter-nodes-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Meter Nodes Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-meter-name", what: "Fails WCAG 2.0 A: ARIA Meter Nodes Require Accessible Name.", fix: "Label the meter with aria-label or aria-labelledby.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-progressbar-nodes-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Progressbar Nodes Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-progressbar-name", what: "Fails WCAG 2.0 A: ARIA Progressbar Nodes Require Accessible Name.", fix: "Label the progress bar with aria-label or aria-labelledby.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-roles-must-be-contained-by-required-parent", group: "Accessibility", name: "WCAG 2.0 A - ARIA Roles Must Be Contained By Required Parent", type: "warning", priority: "high", by: "axe", rule: "aria-required-parent", what: "Fails WCAG 2.0 A: ARIA Roles Must Be Contained By Required Parent.", fix: "Put the element inside the parent its role needs, such as a tab in a tablist.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-roles-require-valid-values", group: "Accessibility", name: "WCAG 2.0 A - ARIA Roles Require Valid Values", type: "warning", priority: "high", by: "axe", rule: "aria-roles", what: "Fails WCAG 2.0 A: ARIA Roles Require Valid Values.", fix: "Use a role that exists.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-toggle-fields-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Toggle Fields Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-toggle-field-name", what: "Fails WCAG 2.0 A: ARIA Toggle Fields Require Accessible Name.", fix: "Label the checkbox, switch or radio button.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-tooltip-nodes-require-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - ARIA Tooltip Nodes Require Accessible Name", type: "warning", priority: "high", by: "axe", rule: "aria-tooltip-name", what: "Fails WCAG 2.0 A: ARIA Tooltip Nodes Require Accessible Name.", fix: "Give the tooltip text or an aria-label.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-certain-aria-roles-must-contain-specific-children", group: "Accessibility", name: "WCAG 2.0 A - Certain ARIA Roles Must Contain Specific Children", type: "warning", priority: "high", by: "axe", rule: "aria-required-children", what: "Fails WCAG 2.0 A: Certain ARIA Roles Must Contain Specific Children.", fix: "Give the element the children its role needs, such as options in a listbox.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-braille-require-non-braille-equivalent", group: "Accessibility", name: "WCAG 2.0 A - Aria-braille Require Non-braille Equivalent", type: "warning", priority: "high", by: "axe", rule: "aria-braille-equivalent", what: "Fails WCAG 2.0 A: Aria-braille Require Non-braille Equivalent.", fix: "Add a normal label next to the braille one.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-hidden-elements-contains-focusable-elements", group: "Accessibility", name: "WCAG 2.0 A - Aria-hidden Elements Contains Focusable Elements", type: "warning", priority: "high", by: "axe", rule: "aria-hidden-focus", what: "Fails WCAG 2.0 A: Aria-hidden Elements Contains Focusable Elements.", fix: "Don't hide something that can still get keyboard focus.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-aria-hiddentrue-must-not-be-used-in-body", group: "Accessibility", name: "WCAG 2.0 A - Aria-hidden=true Must Not Be Used In <body>", type: "warning", priority: "high", by: "axe", rule: "aria-hidden-body", what: "Fails WCAG 2.0 A: Aria-hidden=true Must Not Be Used In <body>.", fix: "Remove aria-hidden from the body. It hides the whole page from screen readers.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-elements-must-only-use-permitted-aria-attributes", group: "Accessibility", name: "WCAG 2.0 A - Elements Must Only Use Permitted ARIA Attributes", type: "warning", priority: "high", by: "axe", rule: "aria-prohibited-attr", what: "Fails WCAG 2.0 A: Elements Must Only Use Permitted ARIA Attributes.", fix: "Remove aria attributes the element's role doesn't permit.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-elements-must-use-allowed-aria-attributes", group: "Accessibility", name: "WCAG 2.0 A - Elements Must Use Allowed ARIA Attributes", type: "warning", priority: "high", by: "axe", rule: "aria-allowed-attr", what: "Fails WCAG 2.0 A: Elements Must Use Allowed ARIA Attributes.", fix: "Remove aria attributes the role doesn't support.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-ids-used-in-aria-labels-must-be-unique", group: "Accessibility", name: "WCAG 2.0 A - IDs Used In ARIA & Labels Must Be Unique", type: "warning", priority: "high", by: "axe", rule: "duplicate-id-aria", what: "Fails WCAG 2.0 A: IDs Used In ARIA & Labels Must Be Unique.", fix: "Give each labelled element an id of its own.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-page-requires-means-to-bypass-repeated-blocks", group: "Accessibility", name: "WCAG 2.0 A - Page Requires Means To Bypass Repeated Blocks", type: "warning", priority: "high", by: "axe", rule: "bypass", what: "Fails WCAG 2.0 A: Page Requires Means To Bypass Repeated Blocks.", fix: "Add a skip link, headings or a main landmark.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-form-input-elements-require-labels", group: "Accessibility", name: "WCAG 2.0 A - Form <input> Elements Require Labels", type: "warning", priority: "high", by: "axe", rule: "label", what: "Fails WCAG 2.0 A: Form <input> Elements Require Labels.", fix: "Connect a label to every form field.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-frames-require-title-attribute", group: "Accessibility", name: "WCAG 2.0 A - Frames Require Title Attribute", type: "warning", priority: "high", by: "axe", rule: "frame-title", what: "Fails WCAG 2.0 A: Frames Require Title Attribute.", fix: "Give every iframe a title that says what is in it.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-frames-require-unique-title-attribute", group: "Accessibility", name: "WCAG 2.0 A - Frames Require Unique Title Attribute", type: "warning", priority: "high", by: "axe", rule: "frame-title-unique", what: "Fails WCAG 2.0 A: Frames Require Unique Title Attribute.", fix: "Give each iframe a title of its own.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-frames-with-focusable-content-must-not-use-tabindex-1", group: "Accessibility", name: "WCAG 2.0 A - Frames With Focusable Content Must Not Use tabindex=-1", type: "warning", priority: "high", by: "axe", rule: "frame-focusable-content", what: "Fails WCAG 2.0 A: Frames With Focusable Content Must Not Use tabindex=-1.", fix: 'Remove tabindex="-1" from the iframe.', impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-page-must-contain-title", group: "Accessibility", name: "WCAG 2.0 A - Page Must Contain <title>", type: "warning", priority: "high", by: "axe", rule: "document-title", what: "Fails WCAG 2.0 A: Page Must Contain <title>.", fix: "Add a title that describes the page.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-html-element-lang-attribute-value-must-be-valid", group: "Accessibility", name: "WCAG 2.0 A - HTML Element Lang Attribute Value Must Be Valid", type: "warning", priority: "high", by: "axe", rule: "html-lang-valid", what: "Fails WCAG 2.0 A: HTML Element Lang Attribute Value Must Be Valid.", fix: "Use a valid language code, such as en or vi.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-html-element-requires-lang-attribute", group: "Accessibility", name: "WCAG 2.0 A - HTML Element Requires Lang Attribute", type: "warning", priority: "high", by: "axe", rule: "html-has-lang", what: "Fails WCAG 2.0 A: HTML Element Requires Lang Attribute.", fix: `Set the page's language: <html lang="en">.`, impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-image-button-requires-alternate-text", group: "Accessibility", name: "WCAG 2.0 A - Image Button Requires Alternate Text", type: "warning", priority: "high", by: "axe", rule: "input-image-alt", what: "Fails WCAG 2.0 A: Image Button Requires Alternate Text.", fix: "Add alt text that says what the button does.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-images-require-alternate-text", group: "Accessibility", name: "WCAG 2.0 A - Images Require Alternate Text", type: "warning", priority: "high", by: "axe", rule: "image-alt", what: "Fails WCAG 2.0 A: Images Require Alternate Text.", fix: "Describe the image in alt, or leave alt empty for decoration.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-object-elements-require-alternate-text", group: "Accessibility", name: "WCAG 2.0 A - <object> Elements Require Alternate Text", type: "warning", priority: "high", by: "axe", rule: "object-alt", what: "Fails WCAG 2.0 A: <object> Elements Require Alternate Text.", fix: "Give the embedded object a text alternative.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-active-area-elements-require-alternate-text", group: "Accessibility", name: "WCAG 2.0 A - Active <area> Elements Require Alternate Text", type: "warning", priority: "high", by: "axe", rule: "area-alt", what: "Fails WCAG 2.0 A: Active <area> Elements Require Alternate Text.", fix: "Give each area of an image map alt text.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-elements-marked-roleimg-require-alternate-text", group: "Accessibility", name: "WCAG 2.0 A - Elements Marked role=img Require Alternate Text", type: "warning", priority: "high", by: "axe", rule: "role-img-alt", what: "Fails WCAG 2.0 A: Elements Marked role=img Require Alternate Text.", fix: "Add an aria-label that describes the image.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-svg-images-graphics-require-accessible-text", group: "Accessibility", name: "WCAG 2.0 A - SVG Images & Graphics Require Accessible Text", type: "warning", priority: "high", by: "axe", rule: "svg-img-alt", what: "Fails WCAG 2.0 A: SVG Images & Graphics Require Accessible Text.", fix: "Add a title or an aria-label to the svg.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-video-elements-require-track-for-captions", group: "Accessibility", name: "WCAG 2.0 A - <video> Elements Require <track> For Captions", type: "warning", priority: "high", by: "axe", rule: "video-caption", what: "Fails WCAG 2.0 A: <video> Elements Require <track> For Captions.", fix: "Add captions to the video.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-video-or-audio-elements-must-not-auto-play", group: "Accessibility", name: "WCAG 2.0 A - <video> or <audio> Elements Must Not Auto-play", type: "warning", priority: "high", by: "axe", rule: "no-autoplay-audio", what: "Fails WCAG 2.0 A: <video> or <audio> Elements Must Not Auto-play.", fix: "Don't play sound by itself, or offer a way to stop it.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-buttons-require-discernible-text", group: "Accessibility", name: "WCAG 2.0 A - Buttons Require Discernible Text", type: "warning", priority: "high", by: "axe", rule: "button-name", what: "Fails WCAG 2.0 A: Buttons Require Discernible Text.", fix: "Give the button text or an aria-label.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-input-buttons-require-discernible-text", group: "Accessibility", name: "WCAG 2.0 A - Input Buttons Require Discernible Text", type: "warning", priority: "high", by: "axe", rule: "input-button-name", what: "Fails WCAG 2.0 A: Input Buttons Require Discernible Text.", fix: "Give the button a value or an aria-label.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-links-require-discernible-text", group: "Accessibility", name: "WCAG 2.0 A - Links Require Discernible Text", type: "warning", priority: "high", by: "axe", rule: "link-name", what: "Fails WCAG 2.0 A: Links Require Discernible Text.", fix: "Give the link text, or alt text if it is an image.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-links-must-be-distinguishable", group: "Accessibility", name: "WCAG 2.0 A - Links Must Be Distinguishable", type: "warning", priority: "high", by: "axe", rule: "link-in-text-block", what: "Fails WCAG 2.0 A: Links Must Be Distinguishable.", fix: "Underline links inside text. Colour alone isn't enough.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-select-element-requires-accessible-name", group: "Accessibility", name: "WCAG 2.0 A - Select Element Requires Accessible Name", type: "warning", priority: "high", by: "axe", rule: "select-name", what: "Fails WCAG 2.0 A: Select Element Requires Accessible Name.", fix: "Connect a label to the list.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-summary-elements-require-discernible-text", group: "Accessibility", name: "WCAG 2.0 A - Summary Elements Require Discernible Text", type: "warning", priority: "high", by: "axe", rule: "summary-name", what: "Fails WCAG 2.0 A: Summary Elements Require Discernible Text.", fix: "Give the summary text.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-deprecated-marquee-element-must-not-be-used", group: "Accessibility", name: "WCAG 2.0 A - Deprecated <marquee> Element Must Not Be Used", type: "warning", priority: "high", by: "axe", rule: "marquee", what: "Fails WCAG 2.0 A: Deprecated <marquee> Element Must Not Be Used.", fix: "Remove the marquee.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-interactive-controls-must-not-be-nested", group: "Accessibility", name: "WCAG 2.0 A - Interactive Controls Must Not Be Nested", type: "warning", priority: "high", by: "axe", rule: "nested-interactive", what: "Fails WCAG 2.0 A: Interactive Controls Must Not Be Nested.", fix: "Don't put a link or button inside another one.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-list-items-must-be-contained-in-list-elements", group: "Accessibility", name: "WCAG 2.0 A - List Items Must Be Contained In List Elements", type: "warning", priority: "high", by: "axe", rule: "listitem", what: "Fails WCAG 2.0 A: List Items Must Be Contained In List Elements.", fix: "Put li elements inside ul or ol.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-lists-must-only-contain-li-content-elements", group: "Accessibility", name: "WCAG 2.0 A - Lists Must Only Contain <li> Content Elements", type: "warning", priority: "high", by: "axe", rule: "list", what: "Fails WCAG 2.0 A: Lists Must Only Contain <li> Content Elements.", fix: "Put only li elements directly inside ul and ol.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-dt-dd-elements-must-be-contained-by-dl", group: "Accessibility", name: "WCAG 2.0 A - <dt> & <dd> Elements Must Be Contained by <dl>", type: "warning", priority: "high", by: "axe", rule: "dlitem", what: "Fails WCAG 2.0 A: <dt> & <dd> Elements Must Be Contained by <dl>.", fix: "Put dt and dd inside dl.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-dl-must-only-have-ordered-dt-dd-groups", group: "Accessibility", name: "WCAG 2.0 A - <dl> Must Only Have Ordered <dt> & <dd> Groups", type: "warning", priority: "high", by: "axe", rule: "definition-list", what: "Fails WCAG 2.0 A: <dl> Must Only Have Ordered <dt> & <dd> Groups.", fix: "Keep only dt and dd groups, in order, inside dl.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-blink-elements-deprecated-must-not-be-used", group: "Accessibility", name: "WCAG 2.0 A - <blink> Elements Deprecated & Must Not Be Used", type: "warning", priority: "high", by: "axe", rule: "blink", what: "Fails WCAG 2.0 A: <blink> Elements Deprecated & Must Not Be Used.", fix: "Remove the blink element.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-th-element-requires-associated-data-cells", group: "Accessibility", name: "WCAG 2.0 A - <th> Element Requires Associated Data Cells", type: "warning", priority: "high", by: "axe", rule: "th-has-data-cells", what: "Fails WCAG 2.0 A: <th> Element Requires Associated Data Cells.", fix: "Give each header cell data cells, or make it a normal cell.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-table-header-attr-must-refer-to-cell-in-same-table", group: "Accessibility", name: "WCAG 2.0 A - Table Header Attr Must Refer To Cell In Same Table", type: "warning", priority: "high", by: "axe", rule: "td-headers-attr", what: "Fails WCAG 2.0 A: Table Header Attr Must Refer To Cell In Same Table.", fix: "Make the headers attribute name cells of the same table.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aa-meta-viewport-zoom-scaling-disabled", group: "Accessibility", name: "WCAG 2.0 AA - Meta Viewport Zoom & Scaling Disabled", type: "warning", priority: "high", by: "axe", rule: "meta-viewport", what: "Fails WCAG 2.0 AA: Meta Viewport Zoom & Scaling Disabled.", fix: "Remove user-scalable=no and any maximum-scale below 2.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aa-lang-attribute-requires-valid-value", group: "Accessibility", name: "WCAG 2.0 AA - Lang Attribute Requires Valid Value", type: "warning", priority: "high", by: "axe", rule: "valid-lang", what: "Fails WCAG 2.0 AA: Lang Attribute Requires Valid Value.", fix: "Correct the language code on the element.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aa-text-requires-higher-color-contrast-to-background", group: "Accessibility", name: "WCAG 2.0 AA - Text Requires Higher Color Contrast to Background", type: "warning", priority: "high", by: "axe", rule: "color-contrast", what: "Fails WCAG 2.0 AA: Text Requires Higher Color Contrast to Background.", fix: "Darken the text or lighten the background to a contrast of 4.5 to 1, or 3 to 1 for large text.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aaa-text-requires-higher-color-contrast-ratio", group: "Accessibility", name: "WCAG 2.0 AAA - Text Requires Higher Color Contrast Ratio", type: "warning", priority: "high", by: "axe", rule: "color-contrast-enhanced", what: "Fails WCAG 2.0 AAA: Text Requires Higher Color Contrast Ratio.", fix: "For the strictest level, reach a contrast of 7 to 1, or 4.5 to 1 for large text.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-1-aa-autocomplete-attribute-must-be-used-correctly", group: "Accessibility", name: "WCAG 2.1 AA - Autocomplete Attribute Must Be Used Correctly", type: "warning", priority: "high", by: "axe", rule: "autocomplete-valid", what: "Fails WCAG 2.1 AA: Autocomplete Attribute Must Be Used Correctly.", fix: "Use a valid autocomplete value that fits the field.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-1-aa-inline-text-spacing-must-be-adjustable", group: "Accessibility", name: "WCAG 2.1 AA - Inline Text Spacing Must Be Adjustable", type: "warning", priority: "high", by: "axe", rule: "avoid-inline-spacing", what: "Fails WCAG 2.1 AA: Inline Text Spacing Must Be Adjustable.", fix: "Don't fix text spacing with !important in inline styles.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-2-aa-touch-targets-require-sufficient-size-spacing", group: "Accessibility", name: "WCAG 2.2 AA - Touch Targets Require Sufficient Size & Spacing", type: "warning", priority: "high", by: "axe", rule: "target-size", what: "Fails WCAG 2.2 AA: Touch Targets Require Sufficient Size & Spacing.", fix: "Make tap targets at least 24 by 24 pixels, or leave space around them.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-skip-link-target-should-exist-be-focusable", group: "Accessibility", name: "Best Practice - Skip-link Target Should Exist & Be Focusable", type: "warning", priority: "medium", by: "axe", rule: "skip-link", what: "Against accessibility best practice: Skip-link Target Should Exist & Be Focusable.", fix: "Point the skip link at an element that exists.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-all-page-content-must-be-contained-by-landmarks", group: "Accessibility", name: "Best Practice - All Page Content Must Be Contained By Landmarks", type: "warning", priority: "medium", by: "axe", rule: "region", what: "Against accessibility best practice: All Page Content Must Be Contained By Landmarks.", fix: "Put all content inside header, nav, main or footer.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-page-requires-one-main-landmark", group: "Accessibility", name: "Best Practice - Page Requires One Main Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-one-main", what: "Against accessibility best practice: Page Requires One Main Landmark.", fix: "Wrap the main content in one main element.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-page-must-not-have-more-than-one-banner-landmark", group: "Accessibility", name: "Best Practice - Page Must Not Have More Than One Banner Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-no-duplicate-banner", what: "Against accessibility best practice: Page Must Not Have More Than One Banner Landmark.", fix: "Keep one page header.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-banner-landmark-must-not-be-in-another-landmark", group: "Accessibility", name: "Best Practice - Banner Landmark Must Not Be In Another Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-banner-is-top-level", what: "Against accessibility best practice: Banner Landmark Must Not Be In Another Landmark.", fix: "Move the page header out of other landmarks.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-page-must-not-have-multiple-contentinfo-landmarks", group: "Accessibility", name: "Best Practice - Page Must Not Have Multiple Contentinfo Landmarks", type: "warning", priority: "medium", by: "axe", rule: "landmark-no-duplicate-contentinfo", what: "Against accessibility best practice: Page Must Not Have Multiple Contentinfo Landmarks.", fix: "Keep one page footer.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-page-requires-at-most-one-main-landmark", group: "Accessibility", name: "Best Practice - Page Requires At Most One Main Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-no-duplicate-main", what: "Against accessibility best practice: Page Requires At Most One Main Landmark.", fix: "Keep one main element.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-complementary-landmarks-asides-must-be-top-level", group: "Accessibility", name: "Best Practice - Complementary Landmarks & Asides Must Be Top Level", type: "warning", priority: "medium", by: "axe", rule: "landmark-complementary-is-top-level", what: "Against accessibility best practice: Complementary Landmarks & Asides Must Be Top Level.", fix: "Move the aside out of other landmarks.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-contentinfo-landmark-must-be-top-level-landmark", group: "Accessibility", name: "Best Practice - Contentinfo Landmark Must Be Top Level Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-contentinfo-is-top-level", what: "Against accessibility best practice: Contentinfo Landmark Must Be Top Level Landmark.", fix: "Move the page footer out of other landmarks.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-main-landmark-must-not-be-in-another-landmark", group: "Accessibility", name: "Best Practice - Main Landmark Must Not Be In Another Landmark", type: "warning", priority: "medium", by: "axe", rule: "landmark-main-is-top-level", what: "Against accessibility best practice: Main Landmark Must Not Be In Another Landmark.", fix: "Move main out of other landmarks.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-landmarks-require-unique-role-or-accessible-name", group: "Accessibility", name: "Best Practice - Landmarks Require Unique Role Or Accessible Name", type: "warning", priority: "medium", by: "axe", rule: "landmark-unique", what: "Against accessibility best practice: Landmarks Require Unique Role Or Accessible Name.", fix: "Label landmarks of the same kind, such as two navs, with different names.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-page-must-contain-h1", group: "Accessibility", name: "Best Practice - Page Must Contain <h1>", type: "warning", priority: "medium", by: "axe", rule: "page-has-heading-one", what: "Against accessibility best practice: Page Must Contain <h1>.", fix: "Add one H1.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-heading-levels-should-only-increase-by-one", group: "Accessibility", name: "Best Practice - Heading Levels Should Only Increase By One", type: "warning", priority: "medium", by: "axe", rule: "heading-order", what: "Against accessibility best practice: Heading Levels Should Only Increase By One.", fix: "Don't skip heading levels.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-form-field-must-not-have-multiple-label-elements", group: "Accessibility", name: "WCAG 2.0 A - Form Field Must Not Have Multiple Label Elements", type: "warning", priority: "medium", by: "axe", rule: "form-field-multiple-labels", what: "Fails WCAG 2.0 A: Form Field Must Not Have Multiple Label Elements.", fix: "Give each field one label.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-html-lang-xml-lang-value-should-match", group: "Accessibility", name: "WCAG 2.0 A - HTML Lang & XML Lang Value Should Match", type: "warning", priority: "medium", by: "axe", rule: "html-xml-lang-mismatch", what: "Fails WCAG 2.0 A: HTML Lang & XML Lang Value Should Match.", fix: "Use the same language in lang and xml:lang.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-ensure-elements-marked-presentational-are-ignored", group: "Accessibility", name: "Best Practice - Ensure Elements Marked Presentational Are Ignored", type: "warning", priority: "low", by: "axe", rule: "presentation-role-conflict", what: "Against accessibility best practice: Ensure Elements Marked Presentational Are Ignored.", fix: "Remove focus or aria attributes from decorative elements.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-aria-role-should-be-appropriate-for-element", group: "Accessibility", name: "Best Practice - ARIA Role Should Be Appropriate For Element", type: "warning", priority: "low", by: "axe", rule: "aria-allowed-role", what: "Against accessibility best practice: ARIA Role Should Be Appropriate For Element.", fix: "Use a role that suits the element, or the right element without a role.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-headings-should-not-be-empty", group: "Accessibility", name: "Best Practice - Headings Should Not Be Empty", type: "warning", priority: "low", by: "axe", rule: "empty-heading", what: "Against accessibility best practice: Headings Should Not Be Empty.", fix: "Give the heading text or remove it.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-meta-viewport-should-allow-zoom-scale-up-to-500", group: "Accessibility", name: "Best Practice - Meta Viewport Should Allow Zoom & Scale Up to 500%", type: "warning", priority: "low", by: "axe", rule: "meta-viewport-large", what: "Against accessibility best practice: Meta Viewport Should Allow Zoom & Scale Up to 500%.", fix: "Allow zooming up to 500%.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-alt-text-should-not-be-repeated-as-text", group: "Accessibility", name: "Best Practice - Alt Text Should Not Be Repeated As Text", type: "warning", priority: "low", by: "axe", rule: "image-redundant-alt", what: "Against accessibility best practice: Alt Text Should Not Be Repeated As Text.", fix: "Leave alt empty when the text next to the image says the same.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-table-headers-require-discernible-text", group: "Accessibility", name: "Best Practice - Table Headers Require Discernible Text", type: "warning", priority: "low", by: "axe", rule: "empty-table-header", what: "Against accessibility best practice: Table Headers Require Discernible Text.", fix: "Give header cells text.", impact: "GEO + UX" },
  { id: "accessibility/best-practice-table-with-identical-summary-caption-text", group: "Accessibility", name: "Best Practice - Table With Identical Summary & Caption Text", type: "warning", priority: "low", by: "axe", rule: "table-duplicate-name", what: "Against accessibility best practice: Table With Identical Summary & Caption Text.", fix: "Write a summary that differs from the caption, or drop it.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-deprecated-aria-roles-must-not-be-used", group: "Accessibility", name: "WCAG 2.0 A - Deprecated ARIA Roles Must Not Be Used", type: "warning", priority: "low", by: "axe", rule: "aria-deprecated-role", what: "Fails WCAG 2.0 A: Deprecated ARIA Roles Must Not Be Used.", fix: "Replace the outdated role.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-a-server-side-image-maps-must-not-be-used", group: "Accessibility", name: "WCAG 2.0 A - Server-Side Image Maps Must Not Be Used", type: "warning", priority: "low", by: "axe", rule: "server-side-image-map", what: "Fails WCAG 2.0 A: Server-Side Image Maps Must Not Be Used.", fix: "Use links or a client-side image map.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aaa-delayed-meta-refresh-must-not-be-used", group: "Accessibility", name: "WCAG 2.0 AAA - Delayed Meta Refresh Must Not Be Used", type: "warning", priority: "low", by: "axe", rule: "meta-refresh-no-exceptions", what: "Fails WCAG 2.0 AAA: Delayed Meta Refresh Must Not Be Used.", fix: "Don't reload or redirect by itself after a delay.", impact: "GEO + UX" },
  { id: "accessibility/wcag-2-0-aaa-links-with-same-accessible-name", group: "Accessibility", name: "WCAG 2.0 AAA - Links With Same Accessible Name", type: "warning", priority: "low", by: "axe", rule: "identical-links-same-purpose", what: "Fails WCAG 2.0 AAA: Links With Same Accessible Name.", fix: "Give links that go to different pages different text.", impact: "GEO + UX" },
  { id: "analytics/analytics-orphan-urls", group: "Analytics", name: "Orphan URLs", type: "issue", priority: "medium", by: "analytics", what: "Pages get visits in Analytics but aren't linked from the site.", fix: "Link to them, or redirect them if they are old.", impact: "SEO" },
  { id: "analytics/bounce-rate-above-70", group: "Analytics", name: "Bounce Rate Above 70%", type: "warning", priority: "low", by: "analytics", what: "More than 70% of visits to the page leave without doing anything.", fix: "Check that the page answers the search that brings people there and offers a clear next step.", impact: "SEO" },
  { id: "analytics/no-ga-data", group: "Analytics", name: "No GA Data", type: "warning", priority: "low", by: "analytics", what: "The page has no visits in Analytics for the period.", fix: "Check the tracking first, then decide whether the page is worth keeping.", impact: "SEO" },
  { id: "analytics/non-indexable-with-ga-data", group: "Analytics", name: "Non-Indexable with GA Data", type: "warning", priority: "low", by: "analytics", what: "A page that can't be indexed still gets visits.", fix: "Check whether it should be indexable.", impact: "SEO" },
  { id: "search-console/page-is-not-mobile-friendly", group: "Search Console", name: "Page is Not Mobile Friendly", type: "issue", priority: "high", by: "search-console", what: "Google reports problems with the page on phones.", fix: "Fix the viewport, text size and tap targets.", impact: "SEO" },
  { id: "search-console/search-console-orphan-urls", group: "Search Console", name: "Orphan URLs", type: "issue", priority: "medium", by: "search-console", what: "Pages show in Google but aren't linked from the site.", fix: "Link to them, or redirect them if they are old.", impact: "SEO" },
  { id: "search-console/url-is-on-google-but-has-issues", group: "Search Console", name: "URL is on Google, But Has Issues", type: "issue", priority: "medium", by: "search-console", what: "The page is indexed, but its structured data, AMP or mobile version has problems.", fix: "Open it in Search Console's URL inspection and fix what it lists.", impact: "SEO" },
  { id: "search-console/amp-url-is-invalid", group: "Search Console", name: "AMP URL is Invalid", type: "issue", priority: "medium", by: "search-console", what: "Google reports the AMP page as invalid.", fix: "Fix what Search Console lists.", impact: "SEO" },
  { id: "search-console/rich-result-is-invalid", group: "Search Console", name: "Rich Result is Invalid", type: "issue", priority: "medium", by: "search-console", what: "Google found structured data it can't use for a rich result.", fix: "Fix what Search Console lists.", impact: "SEO" },
  { id: "search-console/indexable-url-not-indexed", group: "Search Console", name: "Indexable URL Not Indexed", type: "warning", priority: "high", by: "search-console", what: "The page can be indexed but Google hasn't indexed it.", fix: "Improve and link the page, check that it isn't a duplicate, then request indexing.", impact: "SEO" },
  { id: "search-console/user-declared-canonical-not-selected", group: "Search Console", name: "User-Declared Canonical Not Selected", type: "warning", priority: "medium", by: "search-console", what: "Google chose a different canonical than the one the page names.", fix: "Make links, redirects, sitemap and canonical all point at the same address.", impact: "SEO" },
  { id: "search-console/no-search-analytics-data", group: "Search Console", name: "No Search Analytics Data", type: "warning", priority: "low", by: "search-console", what: "The page got no impressions in Google for the period.", fix: "Check that it is indexed, then whether anyone searches for its topic.", impact: "SEO" },
  { id: "search-console/non-indexable-with-search-analytics-data", group: "Search Console", name: "Non-Indexable with Search Analytics Data", type: "warning", priority: "low", by: "search-console", what: "A page that can't be indexed still gets impressions.", fix: "Check whether it should be indexable.", impact: "SEO" },
  { id: "search-console/url-is-not-on-google", group: "Search Console", name: "URL Is Not on Google", type: "warning", priority: "low", by: "search-console", what: "Google hasn't indexed the page.", fix: "See the reason in URL inspection and fix it.", impact: "SEO" },
  { id: "validation/missing-head-tag", group: "Validation", name: "Missing <head> Tag", type: "issue", priority: "high", by: "crawl", what: "The HTML has no head tag. Browsers add one, but tags can end up in the wrong place.", fix: "Add it to the template.", impact: "SEO + GEO" },
  { id: "validation/multiple-head-tags", group: "Validation", name: "Multiple <head> Tags", type: "issue", priority: "high", by: "crawl", what: "The HTML has more than one head tag. Google reads only the first.", fix: "Merge them into one.", impact: "SEO + GEO" },
  { id: "validation/missing-body-tag", group: "Validation", name: "Missing <body> Tag", type: "issue", priority: "high", by: "crawl", what: "The HTML has no body tag.", fix: "Add it to the template.", impact: "SEO + GEO" },
  { id: "validation/multiple-body-tags", group: "Validation", name: "Multiple <body> Tags", type: "issue", priority: "high", by: "crawl", what: "The HTML has more than one body tag.", fix: "Merge them into one.", impact: "SEO + GEO" },
  { id: "validation/html-document-over-2mb", group: "Validation", name: "HTML Document Over 2MB", type: "issue", priority: "high", by: "crawl", what: "The HTML is larger than 2 MB. Googlebot reads only the first 2 MB.", fix: "Move inline images, styles and scripts into files.", impact: "SEO + GEO" },
  { id: "validation/resource-over-2mb", group: "Validation", name: "Resource Over 2MB", type: "issue", priority: "high", by: "crawl", what: "A script or style file is larger than 2 MB. Googlebot reads only the first 2 MB.", fix: "Split it or remove what isn't used.", impact: "SEO + GEO" },
  { id: "validation/invalid-html-elements-in-head", group: "Validation", name: "Invalid HTML Elements In <head>", type: "warning", priority: "high", by: "crawl", what: "The head contains an element that doesn't belong there. Google ends the head at that point and ignores the tags after it.", fix: "Move the element into the body, or below every important tag.", impact: "SEO + GEO" },
  { id: "validation/body-element-preceding-html", group: "Validation", name: "<body> Element Preceding <html>", type: "warning", priority: "high", by: "crawl", what: "Something comes before the html tag, so browsers start the body too early and the head is lost.", fix: "Remove whatever is printed before the html tag.", impact: "SEO + GEO" },
  { id: "validation/head-not-first-in-html-element", group: "Validation", name: "<head> Not First In <html> Element", type: "warning", priority: "high", by: "crawl", what: "The head isn't the first thing inside the html tag.", fix: "Move it to the top.", impact: "SEO + GEO" },
  { id: "validation/high-carbon-rating", group: "Validation", name: "High Carbon Rating", type: "opportunity", priority: "low", by: "browser", what: "Loading the page transfers more than about 2.4 MB, an F on the digital carbon scale.", fix: "Compress images and video, and drop scripts nobody uses.", impact: "SEO + GEO" }
];

// src/lib/audit/catalog.ts
var EXTRA = [
  {
    id: "ai-search/ai-crawlers-blocked",
    group: "AI Search",
    name: "AI Crawlers Blocked",
    type: "warning",
    priority: "high",
    by: "crawl",
    what: "robots.txt keeps out crawlers that ChatGPT, Claude, Perplexity or Google's AI use, so they can't quote the site.",
    fix: "Allow the crawlers of the assistants you want to appear in.",
    impact: "GEO"
  },
  {
    id: "ai-search/llms-txt-missing",
    group: "AI Search",
    name: "llms.txt Missing",
    type: "opportunity",
    priority: "low",
    by: "crawl",
    what: "There is no llms.txt, a short guide to the site for AI assistants. It is new and no assistant has promised to use it.",
    fix: "Publish one that lists the main pages with a line on each.",
    impact: "GEO"
  },
  {
    id: "sitemaps/xml-sitemap-missing",
    group: "Sitemaps",
    name: "XML Sitemap Missing",
    type: "issue",
    priority: "medium",
    by: "crawl",
    what: "No XML sitemap was found in robots.txt or at the usual addresses.",
    fix: "Create one with all indexable pages, name it in robots.txt and submit it in Search Console.",
    impact: "SEO"
  },
  {
    id: "social/open-graph-missing",
    group: "Social",
    name: "Open Graph Tags Missing",
    type: "opportunity",
    priority: "low",
    by: "crawl",
    what: "The page has no Open Graph title or image, so shared links look bare.",
    fix: "Add og:title, og:description and og:image.",
    impact: "GEO"
  }
];
var LIBRARY = "https://www.screamingfrog.co.uk/seo-spider/issues/";
var extraIds = new Set(EXTRA.map((i) => i.id));
var ISSUES = [...issues_default, ...EXTRA];
var byId = new Map(ISSUES.map((i) => [i.id, i]));
var issueOf = (id) => {
  const issue = byId.get(id);
  if (!issue) throw new Error(`Unknown issue: ${id}`);
  return issue;
};
var libraryLink = (id) => extraIds.has(id) ? null : `${LIBRARY}${id}/`;
var fullName = (i) => `${i.group}: ${i.name}`;
var HARMLESS = /* @__PURE__ */ new Set(["links/pages-with-empty-anchor-tags", "validation/missing-head-tag", "validation/missing-body-tag"]);
function urgencyOf(f) {
  if (f.minor) return "P3";
  const { priority, type, group } = issueOf(f.id);
  const share = f.count / Math.max(1, f.of);
  if (f.id === "structured-data/structured-data-missing" && share >= 0.5) return "P2";
  if (group === "Accessibility") return priority === "high" && share >= 0.5 ? "P2" : "P3";
  if (priority === "high") return type === "issue" && !HARMLESS.has(f.id) && (share >= 0.05 || f.of < 20) ? "P1" : "P2";
  if (priority === "medium") return type === "issue" || share >= 0.5 ? "P2" : "P3";
  return "P3";
}
var WEIGHT = { P1: 10, P2: 4, P3: 1 };
var MAX_PER_GROUP = 15;
var weightOf = (f) => WEIGHT[urgencyOf(f)] * (0.3 + 0.7 * Math.min(1, f.count / Math.max(1, f.of)));
function scoreOf(findings) {
  const cost = /* @__PURE__ */ new Map();
  for (const f of findings) {
    const { group } = issueOf(f.id);
    cost.set(group, Math.min(MAX_PER_GROUP, (cost.get(group) ?? 0) + weightOf(f)));
  }
  return Math.max(0, Math.round(100 - [...cost.values()].reduce((a, b) => a + b, 0)));
}
var byUrgency = (a, b) => urgencyOf(a).localeCompare(urgencyOf(b)) || weightOf(b) - weightOf(a) || b.count - a.count;

// src/lib/audit/csv.ts
function issuesCsv(audit, guideOf2) {
  const cell = (v) => {
    const s = String(v);
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  const capital = (s) => s[0].toUpperCase() + s.slice(1);
  const rows = audit.findings.map((f) => {
    const i = issueOf(f.id);
    const g = guideOf2(f.id);
    return [fullName(i), capital(i.type), capital(i.priority), f.count, (f.count / f.of * 100).toFixed(2), `${i.what} ${g.why}`, g.steps.map((step, n) => `${n + 1}. ${step}`).join("\n"), f.hits.slice(0, 20).map((h) => `${h.url}${h.note ? ` (${h.note})` : ""}${(h.items ?? []).slice(0, 5).map((x) => `
   ${x}`).join("")}`).join("\n")];
  });
  return [["Issue Name", "Issue Type", "Issue Priority", "URLs", "% of Total", "Description", "How To Fix", "Examples"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}

// src/lib/audit/guide.json
var guide_default = {
  "response-codes/internal-no-response": { why: "Visitors who follow the link see a browser error, and search engines drop a page they repeatedly can't reach. Links to it are wasted. If many addresses fail at once, the server is probably turning crawlers away or can't keep up.", when: "An address on the site gives no HTTP answer at all: the connection times out or is refused, or the host name doesn't exist.", example: '<a href="https://www.example.con/rooms">Rooms</a>  \u2190 misspelled domain', steps: ["Open the address in a browser. If it fails there too, correct the link or remove it.", "If it opens normally, ask the host whether a firewall, CDN or bot filter blocks crawlers.", "If it fails only sometimes, check server load and timeouts at the time of the crawl.", "Run the audit again to confirm."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/internal-client-error-4xx": { why: "A dead end costs visitors and bookings, and any value other pages pass to it is lost. Google removes pages that stay 404 or 410 from its index. AI assistants that quoted the page lose their source.", when: "A page linked on the site answers with a status from 400 to 499. The common ones are 404 (not found), 410 (gone for good), 403 (forbidden) and 401 (login needed).", example: "GET /old-offer\nHTTP/1.1 404 Not Found", steps: ["Look at the pages that link to it and correct or remove those links.", "If the page moved, or still has visits or links from other sites, redirect it with a 301 to the closest matching page, not to the home page.", "If it is gone for good and has no replacement, let it answer 404 or 410 and take it out of menus and the sitemap.", "For a 403, check whether only crawlers are refused."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/internal-server-error-5xx": { why: "The page is down for everyone. When Google meets many server errors it crawls the whole site more slowly, and pages that keep failing fall out of the index.", when: "A page on the site answers with a status from 500 to 599, such as 500 (internal error), 502 (bad gateway) or 503 (unavailable).", example: "GET /booking\nHTTP/1.1 500 Internal Server Error", steps: ["Find the address and time in the server's error log.", "Undo the last change to the plugin, theme or code behind that page and test again.", "If errors come in waves, check memory, database connections and hosting limits.", "Use 503 with a Retry-After header only for planned maintenance."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/internal-redirect-loop": { why: 'Neither visitors nor search engines ever reach a page. Browsers stop with "too many redirects". Loops often come from two rules that contradict each other, for example one adding a slash and one removing it.', when: "An address redirects, and following the redirects leads back to an address already visited.", example: "/rooms \u2192 /rooms/ \u2192 /rooms", steps: ["List every redirect rule that touches the address: CDN, server, CMS and plugins.", "Remove the rule that points back, so one address is final and answers 200.", "Check the versions with and without www, https and the final slash.", "Link directly to the final address."], links: [["Redirects and Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"]] },
  "response-codes/internal-blocked-by-robots-txt": { why: "Search engines can't read a blocked page, so they can't rank its content. It can still show up in results as a bare address without a description when other pages link to it. A noindex on a blocked page is never seen.", when: "A linked address matches a Disallow rule in robots.txt that applies to Googlebot or to every crawler.", example: "User-agent: *\nDisallow: /offers/", steps: ["Decide for each blocked address whether it should appear in search.", "If yes, remove or narrow the rule and test it in Search Console.", "If no, keep the block and stop linking to it where you can.", "To take an indexed page out of Google, allow crawling and use noindex instead."], links: [["How Google interprets the robots.txt specification", "https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt"]] },
  "response-codes/internal-blocked-resource": { why: "Google draws a page before it judges it. Without its styles or scripts, the page can look empty or broken to Google, and content they load is missed.", when: "A script, style sheet or image of the site matches a Disallow rule for Googlebot.", example: "Disallow: /wp-includes/\nblocks /wp-includes/js/jquery/jquery.min.js", steps: ["Allow the folders that hold scripts, styles and images.", "Use an Allow rule for the files if the folder itself must stay blocked.", "Check the rendered page with URL inspection in Search Console."], links: [["How Google interprets the robots.txt specification", "https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt"]] },
  "response-codes/internal-redirect-chains": { why: "Every extra hop makes visitors wait, above all on phones. Google follows up to ten hops in one go and then gives up, and long chains are easy to break when one step changes.", when: "An address on the site redirects to another address that redirects again.", example: "http://example.com/a \u2192 https://example.com/a \u2192 https://www.example.com/a \u2192 /b", steps: ["Point the first address straight at the last one.", "Combine the rules for https, www and the final slash into one.", "Update the internal links and the sitemap to the final address."], links: [["Redirects and Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"]] },
  "response-codes/external-blocked-resource": { why: "Content that depends on another company's file, such as a review widget or a booking calendar, may be invisible to search engines when that file is blocked or fails.", when: "While the page loads in a browser, a script, style, font or image from another domain fails or answers with an error.", example: '<script src="https://widgets.partner.com/reviews.js"></script>  \u2190 403', steps: ["Check whether the file still exists and whether the page needs it.", "Host important files on your own domain where the licence allows it.", "Ask the provider to unblock the file, or show the key content in the page's own HTML.", "Remove widgets that no longer work."], links: [["How Google interprets the robots.txt specification", "https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt"]] },
  "response-codes/internal-redirection-3xx": { why: "Redirects are the right way to move a page, but links inside the site don't need them. Each one adds a request and hides which address is the real one.", when: "A page on the site links to an address that answers with a 3xx status, such as 301 or 302.", example: '<a href="/rooms">Rooms</a>\n/rooms \u2192 301 \u2192 /rooms/', steps: ["Change the links in menus, templates and text to the final address.", "Keep the redirect itself, because other sites and bookmarks still use the old address.", "Use 301 for permanent moves and 302 only for temporary ones."], links: [["Redirects and Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"], ["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/internal-redirection-meta-refresh": { why: "The browser has to load the page first and is then sent on, which is slow and confusing for people using screen readers. Search engines understand it less reliably than a server redirect.", when: "The page's head has a meta refresh tag that names another address.", example: '<meta http-equiv="refresh" content="0; url=/new-page">', steps: ["Replace the tag with a 301 redirect on the server.", "Link directly to the new address.", "If the tag only reloads the page, remove it or load new content with a script."], links: [["Redirects and Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"]] },
  "response-codes/internal-redirection-http-refresh": { why: "It works like a meta refresh, only hidden in the header, and is slower and less clear than a real redirect.", when: "The server's answer has a Refresh header.", example: "Refresh: 5; url=https://example.com/new-page", steps: ["Find where the header is set: server settings, CMS or plugin.", "Replace it with a 301 redirect.", "Link directly to the new address."], links: [["Redirects & Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"]] },
  "response-codes/internal-redirection-javascript": { why: "Google can follow a script redirect only after it has drawn the page, which can take a while. Most AI crawlers never run scripts and stay on the empty page.", when: "The page opens in a browser, and a script then moves on to another address.", example: 'window.location.href = "/new-page";', steps: ["Replace the script with a 301 redirect on the server.", "If the redirect depends on language or country, offer a visible choice instead of forcing one.", "Link directly to the final address."], links: [["Redirects and Google Search", "https://developers.google.com/search/docs/crawling-indexing/301-redirects"]] },
  "response-codes/external-no-response": { why: "A link that leads nowhere annoys visitors and makes the page look neglected. The other site may be gone or only down for the moment.", when: "A link to another website gives no answer: timeout, refused connection or unknown host.", example: '<a href="https://closed-restaurant.example/">Menu</a>', steps: ["Open the link in a browser, today and in a few days.", "Replace it with a working source, or remove it.", "Check the spelling of the domain."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/external-client-error-4xx": { why: "Visitors who click it reach an error page. Outdated sources also make advice and local guides less believable, for readers and for AI assistants.", when: `A link to another website ends on a status from 400 to 499. Answers that usually mean "no robots" (401, 403, 405, 429) aren't counted.`, example: '<a href="https://partner.example/old-page">Tour details</a>  \u2190 404', steps: ["Look for the page's new address on the same site.", "Link to another good source if it is gone.", "Remove the link if nothing replaces it."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "response-codes/external-server-error-5xx": { why: "The other website has a problem. It may be back tomorrow, or it may be abandoned.", when: "A link to another website ends on a status of 500 or higher. A 503 isn't counted, because many sites answer robots that way.", example: '<a href="https://partner.example/">Partner</a>  \u2190 500', steps: ["Check again in a few days.", "Replace or remove the link if it still fails."], links: [["How HTTP status codes, and network and DNS errors affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#http-status-codes"]] },
  "security/http-urls": { why: 'Browsers label http pages "Not secure", which scares people away from booking or filling in a form. https is a small ranking factor, and some browser features only work with it.', when: "The http version of the site doesn't redirect to https, or pages link to http addresses of the site.", example: '<a href="http://www.example.com/contact">Contact</a>', steps: ["Install a certificate that covers the domain with and without www.", "Redirect every http address to its https version with one 301.", "Update links, canonicals, hreflang and the sitemap to https.", "Add the https version in Search Console."], links: [["Why HTTPS matters", "https://web.dev/articles/why-https-matters"]] },
  "security/mixed-content": { why: "Browsers block insecure scripts and styles, so parts of the page can break, and the padlock disappears. Insecure files can also be read or changed on the way.", when: "An https page loads an image, script, style, frame, audio or video from an address that starts with http://.", example: '<img src="http://example.com/pool.jpg">', steps: ["Change the addresses to https and check that the files load.", "Search the database for http:// links to your own domain and replace them all at once.", "Host the file yourself if its owner doesn't offer https."], links: [["What is mixed content?", "https://web.dev/articles/what-is-mixed-content"]] },
  "security/form-url-insecure": { why: "Names, emails and passwords travel unprotected, and anyone on the same network can read them. Browsers warn visitors before they send the form.", when: "A form's action attribute starts with http://.", example: '<form action="http://example.com/enquiry">', steps: ["Change the action to https.", "Check that the receiving address works over https and doesn't redirect, because a redirect can lose what was sent.", "Send a test enquiry."], links: [["Sending Form Data", "https://developer.mozilla.org/en-US/docs/Learn/Forms/Sending_and_retrieving_form_data"]] },
  "security/form-on-http-url": { why: `Even if the form is sent securely, the page around it can be changed on the way, so visitors can't be sure who receives their details. Browsers mark the page "Not secure".`, when: "A page served over http contains a form.", example: "http://example.com/contact with a <form>", steps: ["Redirect the page to https with a 301.", "Update links to it.", "Check newsletter and search boxes in the footer too, because they are on every page."], links: [["Sending Form Data", "https://developer.mozilla.org/en-US/docs/Learn/Forms/Sending_and_retrieving_form_data"]] },
  "security/missing-hsts-header": { why: "Without it, a visitor who types the address without https makes the first request unprotected, and that request can be hijacked. With it, the browser goes straight to https.", when: "An https page's answer has no Strict-Transport-Security header.", example: "Strict-Transport-Security: max-age=31536000; includeSubDomains", steps: ["Make sure the whole site and its subdomains work over https.", "Send the header with a short max-age first, such as one day.", "Raise it to a year once nothing breaks.", "It can usually be switched on in the CDN or hosting panel."], links: [["HTTP Strict Transport Security (HSTS)", "https://web.dev/articles/security-headers#hsts"]] },
  "security/unsafe-cross-origin-links": { why: "In older browsers the newly opened page can control the tab it came from, for example to show a fake login. Current browsers protect against this by themselves.", when: 'A link to another website opens a new tab with target="_blank" and has neither rel="noopener" nor rel="noreferrer".', example: '<a href="https://partner.example" target="_blank">Partner</a>\nbetter: <a href="https://partner.example" target="_blank" rel="noopener">Partner</a>', steps: ['Add rel="noopener" to these links.', "Change it once in the template, or let the CMS add it.", "Ask whether the link needs a new tab at all."], links: [["Links to cross-origin destinations are unsafe", "https://developer.chrome.com/docs/lighthouse/best-practices/external-anchors-use-rel-noopener"]] },
  "security/protocol-relative-resource-links": { why: "Such an address takes over http or https from the page. That was useful during the move to https; today it only leaves a door open to insecure loading.", when: "An image, script, style or frame is loaded from an address that starts with //.", example: '<script src="//cdn.example.com/app.js"></script>', steps: ["Write https:// in front of the address.", "Check that the file is available over https."], links: [] },
  "security/missing-content-security-policy-header": { why: "The header tells the browser which sources a page may load from. It is one of the best protections against injected scripts, such as ones that steal card details.", when: "The page's answer has no Content-Security-Policy header.", example: "Content-Security-Policy: default-src 'self'; img-src 'self' https:", steps: ["List what the site loads: analytics, booking engine, chat, fonts, maps.", "Start with Content-Security-Policy-Report-Only and watch what would be blocked.", "Enforce the policy once the list is complete.", "Test booking and payment after every change."], links: [["Content Security Policy", "https://web.dev/articles/csp"], ["Content Security Policy (CSP)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP"]] },
  "security/missing-x-content-type-options-header": { why: "Without it, a browser may guess that an uploaded file is a script and run it.", when: "The X-Content-Type-Options header is missing or isn't nosniff.", example: "X-Content-Type-Options: nosniff", steps: ["Add the header to every answer on the server or CDN.", "Check that scripts and styles are sent with the right Content-Type, because the browser will now insist on it."], links: [["X-Content-Type-Options", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options"]] },
  "security/missing-x-frames-options-header": { why: "Someone could show your page invisibly inside theirs and trick visitors into clicking buttons they can't see, which is called clickjacking.", when: "The X-Frame-Options header isn't DENY or SAMEORIGIN, and no frame-ancestors rule is set in the content security policy.", example: "X-Frame-Options: SAMEORIGIN", steps: ["Send X-Frame-Options: SAMEORIGIN.", "If a partner has to embed a page, use frame-ancestors with their domain instead.", "Check that your own embedded booking or map pages still work."], links: [["X-Frame-Options", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options"]] },
  "security/missing-secure-referrer-policy-header": { why: "When someone clicks a link to another site, the browser may pass on the full address they came from, which can include search terms or booking details.", when: "The Referrer-Policy header is missing or uses a value that sends full addresses to other sites.", example: "Referrer-Policy: strict-origin-when-cross-origin", steps: ["Send strict-origin-when-cross-origin. Analytics on your own site keeps working.", "Check affiliate or booking partners that rely on the full address."], links: [["Referer and Referrer-Policy best practices", "https://web.dev/articles/referrer-best-practices"]] },
  "security/bad-content-type": { why: "Browsers and crawlers trust the declared type. A script sent as text may not run, and an image sent as HTML may not show or be indexed.", when: "A file's ending and its Content-Type don't match, for example a .jpg sent as text/html.", example: "/pool.jpg\nContent-Type: text/html", steps: ["Open the file. A wrong type often means the server sends an error page instead.", "Set the right types on the server or CDN.", "Upload the file again if it is damaged."], links: [["MIME types (IANA media types)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types"]] },
  "url/multiple-slashes": { why: "The same page can answer under both addresses, so search engines find duplicates. It usually comes from a template that joins two slashes.", when: "The path has two or more slashes in a row, not counting the ones after https:.", example: "https://example.com/rooms//deluxe", steps: ["Find the template, menu or plugin that builds the link.", "Redirect double slashes to single ones with one server rule.", "Check that canonicals use the clean address."], links: [["URL Structure Best Practices for Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/contains-a-space": { why: "Spaces become %20, which looks odd, and the link often breaks when someone pastes it into an email or chat.", when: "The path has a space or %20.", example: "https://example.com/our%20rooms \u2192 https://example.com/our-rooms", steps: ["Use hyphens between words in new addresses.", "Rename uploaded files before publishing them.", "Change an existing address only with a 301 redirect, and only if it is worth it."], links: [["URL Structure Best Practices for Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/broken-bookmark": { why: "The visitor lands at the top of the page instead of the part they asked for. Skip links that don't work also shut out people who use a keyboard.", when: "A link has a #name, and the page it points to has no element with that id or name.", example: '<a href="/faq#parking">Parking</a>, but /faq has no id="parking"', steps: ["Add the id to the right section, or correct the link.", "Ids are case-sensitive, so compare them letter by letter.", "If the section is added by a script, test the link in a browser."], links: [["URL structure best practices", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/non-ascii-characters": { why: "Characters such as \u1EBF or \xFC are encoded when they are sent, which makes long, unreadable addresses that some systems handle differently.", when: "The path has characters outside plain ASCII, written directly or encoded.", example: "https://example.com/kh%C3%A1ch-s%E1%BA%A1n \u2192 https://example.com/khach-san", steps: ["Write new addresses without accents.", "Leave pages that already rank as they are, or move them with 301 redirects.", "Make sure links, canonicals and the sitemap use the same encoded form."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/uppercase": { why: "Most servers treat /Rooms and /rooms as two addresses. Links then split between them, and one of them may be a 404.", when: "The path contains a capital letter.", example: "https://example.com/Rooms/Deluxe \u2192 https://example.com/rooms/deluxe", steps: ["Set the CMS to create lower-case addresses.", "Redirect upper-case versions to lower case.", "Update internal links."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/repetitive-path": { why: "A folder that repeats is often the trace of a relative link that adds itself again on every click. Crawlers can get lost in endless addresses.", when: "The same folder name appears more than once in the path.", example: "https://example.com/rooms/offers/rooms/deluxe", steps: ["Open the pages that link to it and look for links without a leading slash.", "Change them to full or root-relative addresses.", "If the structure is on purpose, ask whether it can be shorter."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/internal-search": { why: "Search result pages are near copies of each other and endless in number. Google asks sites to keep them out, because they waste crawling and make weak landing pages.", when: "The path contains /search, or a parameter such as ?s=, ?q= or ?search=.", example: "https://example.com/?s=pool", steps: ["Don't link to result pages. Build a proper page for searches that matter.", "Block them in robots.txt, or set noindex and let them be crawled.", "If spam searches are already indexed, use noindex first and block later."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/parameters": { why: "Sorting, filters and tracking can turn one page into hundreds of addresses with the same content, so links and crawling are spread thin.", when: "The address contains a question mark followed by parameters.", example: "https://example.com/rooms?sort=price&view=2", steps: ["Decide which parameters change the content enough to deserve a page.", "Point all others to the clean address with a canonical.", "Leave parameters out of internal links and the sitemap."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/ga-tracking-parameters": { why: "A utm tag on an internal link starts a new session in Analytics, so the real source of a booking is lost. Each tagged address is also a duplicate page.", when: "The address has utm_, _ga, _gl or gclid parameters.", example: '<a href="/offers?utm_source=homepage&utm_medium=banner">Offers</a>', steps: ["Remove the parameters from every internal link.", "Measure clicks on banners with events.", "Keep utm tags for links on other sites, emails and ads.", "Make sure pages have a canonical without parameters."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/underscores": { why: "Google reads a hyphen as a space between words but may read words joined by an underscore as one.", when: "The path contains an underscore.", example: "https://example.com/deluxe_room \u2192 https://example.com/deluxe-room", steps: ["Use hyphens for new pages.", "Don't rename existing pages for this alone. The gain is too small."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "url/over-115-characters": { why: "Long addresses are cut off in search results, chats and print, and people trust short ones more. Length alone doesn't harm ranking.", when: "The full address is longer than 115 characters.", example: "https://example.com/blog/2026/12/the-ten-best-things-to-do-with-children-in-and-around-dalat-this-winter-holiday-season", steps: ["Keep only the words that describe the page.", "Leave dates and extra folders out of new addresses.", "Don't change ranking pages for this alone."], links: [["URL Structure Best Practices For Google", "https://developers.google.com/search/docs/crawling-indexing/url-structure"]] },
  "page-titles/page-title-missing": { why: "The title is the headline in search results and browser tabs and one of the clearest signals of what a page is about. Without one, Google makes up its own from headings or links, and AI assistants have less to go on.", when: "The page has no title tag, or it is empty or only spaces.", example: "<title></title>", steps: ["Write one title per page that names the topic, the place where it matters, and the brand.", "Put the words people search for first.", "Set a pattern in the CMS so new pages never go without one.", "If the title only appears after scripts run, put it in the HTML."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/multiple": { why: "Search engines pick one of them, and it may be the wrong one. Two titles usually mean that the theme and an SEO plugin both write one.", when: "The page has more than one title tag. Titles inside SVG images don't count.", example: "<title>Rooms</title>\n<title>Rooms | Lake Hotel</title>", steps: ["View the page source and find where each one comes from.", "Switch off the one from the theme or the second plugin.", "Check a few page types, because templates can differ."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/page-title-outside-head": { why: "Search engines expect the title in the head. If an invalid element closes the head early, everything after it, including canonical and robots tags, may be ignored too.", when: "The only title tag stands outside the head, or after an element that ends it.", example: "<head>\u2026</head>\n<body><title>Rooms</title>", steps: ["Move the title into the head.", "Look for an image, iframe or div inside the head and move it into the body.", "Put title, robots and canonical at the very top of the head."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/duplicate": { why: "Pages with the same title compete with each other, and searchers can't tell them apart. It is common on paginated lists, filters and template pages.", when: "Two or more indexable pages have exactly the same title.", example: "/rooms/deluxe and /rooms/suite: <title>Rooms | Lake Hotel</title>", steps: ["Write a title for each page that says what is different about it.", "If the pages are the same, keep one and redirect or canonicalise the others.", "Add the page number on paginated lists."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/over-60-characters": { why: "Google cuts long titles or rewrites them, so the end, often the brand or the place, is lost.", when: "The title has more than 60 characters.", example: "The Best Luxury Lakeside Hotel and Resort for Families and Couples in Dalat, Vietnam (83)", steps: ["Move the main keyword and the place to the front.", 'Cut filler such as "welcome to" and "best".', "Shorten the brand part in the pattern if every title is too long."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/below-30-characters": { why: "A short title is not a mistake, but it leaves room unused that could win another search or a click.", when: "The title has fewer than 30 characters.", example: "<title>Rooms</title> \u2192 <title>Lake View Rooms in Dalat | Lake Hotel</title>", steps: ["Add the place, the type of product or a selling point.", "Start with the pages that bring business.", "Leave the title short where the brand alone is the right answer."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/over-561-pixels": { why: "Google measures titles by width, not by letters. A title with many wide letters is cut earlier than its length suggests.", when: "The title is wider than about 561 pixels in Google's font. The width is an estimate.", example: "WWW and MMM take far more room than iii and lll", steps: ["Shorten the title until the important words fit.", "Write in normal case. Capitals are much wider."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/below-200-pixels": { why: "Less than half of the available width is used, so there is room for another keyword or a reason to click.", when: "The title is narrower than about 200 pixels in Google's font.", example: "<title>Home</title>", steps: ["Say what the business is and where.", "Add a benefit people care about, such as direct booking or free parking."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "page-titles/same-as-h1": { why: "It isn't an error, but both places carry weight. Using the same words twice misses the chance to cover a related search.", when: "The title and the first H1 are identical, ignoring capitals.", example: "<title>Family Rooms</title>\n<h1>Family Rooms</h1>", steps: ["Keep the main keyword in both.", "Use a synonym, the place or the brand in one of them."], links: [["Influencing Your Title Links in Search Results", "https://developers.google.com/search/docs/appearance/title-link"]] },
  "meta-description/meta-description-multiple": { why: "Google may join both texts or ignore them, so you lose control over the snippet.", when: "The page has more than one meta description tag.", example: '<meta name="description" content="A">\n<meta name="description" content="B">', steps: ["Find which plugin or theme writes each one.", "Keep the better text and switch the other source off."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/meta-description-outside-head": { why: "Search engines may not read it there. It often means that an invalid element has closed the head too early.", when: "The only meta description stands outside the head.", example: '<body><meta name="description" content="\u2026">', steps: ["Move the tag into the head.", "Move images, iframes and divs out of the head."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/meta-description-missing": { why: "Google then picks a passage from the page, which may be a menu or a cookie notice. A good description doesn't raise the ranking, but it wins clicks.", when: "The page has no meta description, or it is empty.", example: '<meta name="description" content="">', steps: ["Write one for the home page, services, rooms and offers first.", "Say what the page offers, for whom, and what to do next, in 120 to 155 characters.", "Let the CMS build one from the first paragraph for the rest."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/meta-description-duplicate": { why: "The snippets in the search results all read the same, so nothing tells people which page fits. Google often replaces such descriptions.", when: "Two or more indexable pages have the same meta description.", example: 'Every room page: "Welcome to Lake Hotel, your home in Dalat."', steps: ["Write separate texts for the pages that matter.", "Leave it out on unimportant pages rather than repeat it.", "Check whether the CMS falls back to one text for the whole site."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/over-155-characters": { why: "Google cuts it, usually in the middle of a sentence, and the call to action at the end is lost.", when: "The meta description has more than 155 characters.", example: "\u2026book direct for the best rate, free breakfast and late ch\u2026", steps: ["Put the offer in the first 100 characters.", "Cut it to one or two sentences."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/below-70-characters": { why: "There is room for one more reason to click.", when: "The meta description has fewer than 70 characters.", example: "Rooms with a lake view in Dalat.", steps: ["Add a benefit: price, what is included, location or reviews.", 'End with what to do, such as "Check dates".'], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/over-985-pixels": { why: "The snippet has a limited width on a computer and less on a phone. What doesn't fit is replaced by three dots.", when: "The meta description is wider than about 985 pixels in Google's font. The width is an estimate.", example: "About 155 average letters fill 985 pixels", steps: ["Shorten the text or move the key message to the front."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "meta-description/below-400-pixels": { why: "Less than half of the snippet is used.", when: "The meta description is narrower than about 400 pixels in Google's font.", example: "Best rates guaranteed.", steps: ["Add what makes the page different.", "Ignore it on pages nobody searches for."], links: [["Control your snippets in search results", "https://developers.google.com/search/docs/appearance/snippet"]] },
  "h1/h1-missing": { why: "The H1 tells readers, search engines and AI assistants what the page is about. People who use screen readers jump to it first.", when: "The page has no H1, or it has neither text nor an image with alt text.", example: '<div class="big-title">Lake View Rooms</div> \u2192 <h1>Lake View Rooms</h1>', steps: ["Turn the main visible heading into an H1 in the template.", 'Write what the page offers, not a slogan such as "Welcome".', "Check the home page, where the H1 is often only a picture."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h1/h1-multiple": { why: "It is allowed in HTML, but it blurs the main topic. It often comes from a logo or slider that uses H1 on every page.", when: "The page has more than one H1.", example: "<h1>Lake Hotel</h1> \u2026 <h1>Our Rooms</h1>", steps: ["Keep the one that names the page's topic.", "Turn the others into H2 to H6, or into plain text for logos and sliders.", "Change the template, not each page."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h1/alt-text-in-h1": { why: "The heading is only a picture. Its alt text counts, but less clearly than words, and logos make every page's H1 the same.", when: "The H1 contains an image with alt text.", example: '<h1><img src="logo.png" alt="Lake Hotel"></h1>', steps: ["Take the logo out of the H1.", "Use real text for the heading and style it with CSS."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h1/h1-non-sequential": { why: "Headings are the page's table of contents. When a smaller one comes first, readers and machines get the order wrong.", when: "The first heading on the page isn't an H1.", example: "<h3>Newsletter</h3>\n<h1>Our Rooms</h1>", steps: ["Move the H1 above other headings in the HTML.", "Use plain text for small labels, pop-ups and menus above it."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h1/h1-duplicate": { why: "Pages with the same H1 look alike to search engines, and visitors can't be sure where they are.", when: "Two or more indexable pages have the same first H1.", example: "/rooms/deluxe and /rooms/suite: <h1>Our Rooms</h1>", steps: ["Name what is special about each page.", "Check whether the template prints one fixed heading.", "Merge pages that say the same thing."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h1/h1-over-70-characters": { why: "A long heading is hard to take in at a glance and pushes the content down on a phone.", when: "The first H1 has more than 70 characters.", example: "Welcome to the most beautiful lakeside retreat for families, couples and groups in Dalat", steps: ["Keep the main point and move the rest into the first paragraph."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h2/h2-missing": { why: "H2s break a page into sections people can scan. AI assistants use them to find the passage that answers a question.", when: "The page has no H2, or none with text.", example: "<p><strong>Getting here</strong></p> \u2192 <h2>Getting here</h2>", steps: ["Split the page into sections and give each a heading that says what is in it.", "Use the questions guests ask, and answer them in the first sentence below.", "Turn bold lines that act as headings into real H2s."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h2/h2-multiple": { why: "This is normal. It is listed only so you can check that the headings form a sensible outline.", when: "The page has two or more H2s.", example: "<h2>Rooms</h2> <h2>Dining</h2> <h2>Location</h2>", steps: ["Read only the headings. They should tell the page's story.", "Use H3 for points that belong under an H2."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h2/h2-non-sequential": { why: "Skipping a level hides how sections relate, above all for people who move from heading to heading with a screen reader.", when: "The first heading after the H1 is an H3 or lower, although the page has H2s.", example: "<h1>Rooms</h1>\n<h4>Free wifi</h4>\n<h2>Deluxe</h2>", steps: ["Put the sections in order: H1, H2, H3.", "Choose the level by meaning, and set the size with CSS."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h2/h2-duplicate": { why: 'The first section heading is the same on several pages, often a template text such as "Subscribe" or "You may also like".', when: "Two or more indexable pages have the same first H2.", example: "<h2>Book your stay</h2> on every page", steps: ["Give the first section of important pages its own heading.", "Turn repeated template headings into plain text or H3."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "h2/h2-over-70-characters": { why: "Long section headings are hard to scan.", when: "An H2 has more than 70 characters.", example: "<h2>Everything you need to know before you book your next holiday with us</h2>", steps: ["Shorten it to the topic or the question."], links: [["SEO Starter Guide", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"]] },
  "content/exact-duplicates": { why: "Search engines keep one version and drop the others, and it may not be the one you want. Links and signals are split between them.", when: "Two or more indexable addresses return exactly the same HTML.", example: "/rooms and /rooms/ and /rooms?ref=menu", steps: ["Choose the address that should rank.", "Redirect the others to it, or give them a canonical that points at it.", "Link only to the chosen address and list only that one in the sitemap."], links: [["Reduce duplicate content", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide#reduce-duplicate-content"]] },
  "content/spelling-errors": { why: "Mistakes cost trust, above all on pages where people pay. Google's own guide for quality raters names them as a sign of low quality.", when: "Words that a dictionary for the page's language doesn't know. The script can't judge this; Claude or a person has to read the page.", example: "Our accomodation offers brekfast", steps: ["Check titles, headings and booking pages first.", "Add brand and place names to the dictionary so real mistakes stand out.", "Have a native speaker read translated pages."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/grammar-errors": { why: "Clumsy sentences make a business look careless, and AI assistants prefer text that states facts clearly.", when: "Sentences that break the language's grammar rules. The script can't judge this; Claude or a person has to read the page.", example: "The rooms has a balcony", steps: ["Fix the pages that sell first.", "Read them aloud. What sounds wrong usually is.", "Have a native speaker read translated pages."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/soft-404-pages": { why: "The page tells people it doesn't exist but tells search engines everything is fine. Google then crawls it again and again, and may show it in results.", when: 'The page answers 200, and its title or H1 says something like "404" or "page not found".', example: "HTTP/1.1 200 OK\n<h1>Page not found</h1>", steps: ["Set the error template to answer 404.", "Redirect to a close replacement if there is one.", "If the page is fine and only the wording matches, change the title."], links: [["How HTTP Status Codes, and Network and DNS Errors Affect Google Search", "https://developers.google.com/search/docs/crawling-indexing/http-network-errors#soft-404-errors"]] },
  "content/lorem-ipsum-placeholder": { why: "Visitors see unfinished text, and search engines may index it. It can also hide in sliders or tabs that look empty.", when: `The page's text contains "Lorem ipsum dolor".`, example: "<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>", steps: ['Search the page source for "lorem", including sliders, tabs and pop-ups.', "Write real copy or delete the block.", "Look for the same block on other pages built from the template."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/near-duplicates": { why: "Pages that say almost the same compete for the same searches, and none of them ranks well. It is typical for room types, towns or products built from one text.", when: "The texts of two indexable pages are at least 90% alike, compared by three-word runs. Menus and footers are left out.", example: "/rooms/deluxe-twin and /rooms/deluxe-double, with only the bed changed", steps: ["Merge pages nobody searches for separately.", "Give the ones you keep their own facts: size, view, price, photos, questions.", "If all must stay, point the weaker ones at the main one with a canonical."], links: [["Reduce duplicate content", "https://developers.google.com/search/docs/fundamentals/seo-starter-guide#reduce-duplicate-content"]] },
  "content/semantically-similar": { why: "Two pages answer the same question in different words. Google has to choose, and often alternates between them.", when: "The meaning of two pages is almost the same, measured with embeddings. The script doesn't do this; compare titles, H1s and the queries in Search Console.", example: "/blog/best-time-to-visit-dalat and /blog/dalat-weather-by-month", steps: ["Check in Search Console whether both pages get the same queries.", "Merge the weaker into the stronger page and redirect it.", "Or give each a clearly different question to answer."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/low-relevance-content": { why: "Pages far from the site's subject weaken the picture search engines have of what the business is an expert in.", when: "The page's meaning is far from the average of the site. The script doesn't do this; look for pages that don't fit the business.", example: "A hotel blog post about cryptocurrency", steps: ["Ask whether the page helps someone who could become a customer.", "Rework it, or remove and redirect it."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/low-content-pages": { why: "Search engines and AI assistants need text to understand a page. A page with only pictures and a button gives them little to rank or quote. There is no minimum length, so judge each page by its purpose.", when: "The page has fewer than 200 words of its own. Menus and footers aren't counted.", example: 'A room page with photos, a price and "Book now"', steps: ["Add what people ask before they buy: size, what is included, rules, location, price range.", "Answer three to five real questions.", "Leave pages such as contact or login short.", "If the text only loads with scripts, put it in the HTML."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/readability-difficult": { why: "Long sentences and rare words make people give up, above all on a phone or in a second language.", when: "An English page with at least 150 words in paragraphs has a Flesch reading ease from 30 to 49.", example: '"Utilise our comprehensive conferencing facilities" \u2192 "Hold your meeting here"', steps: ["Aim for one idea and fewer than 20 words per sentence.", "Replace long words with everyday ones.", "Accept a lower score for legal or technical pages."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "content/readability-very-difficult": { why: "The text reads like a legal document. Most visitors won't finish it.", when: "An English page with at least 150 words in paragraphs has a Flesch reading ease below 30.", example: "One sentence of 60 words with five commas", steps: ["Rewrite the first paragraph so that anyone understands it.", "Split sentences and use lists for facts.", "Test it on someone outside the business."], links: [["Creating helpful, reliable, people-first content", "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"]] },
  "images/missing-alt-text": { why: "Alt text is read aloud to people who can't see the image and tells search engines what it shows. An empty alt is correct for decoration, because it lets screen readers skip the image.", when: "An image has an alt attribute with nothing in it.", example: '<img src="pool.jpg" alt=""> \u2192 <img src="pool.jpg" alt="Outdoor pool facing the lake">', steps: ["Go through the images and decide which carry meaning.", "Describe those in a few words, as you would on the phone.", "For images that are links, say where the link leads.", "Leave decorative images empty."], links: [["Google Image SEO Best Practices", "https://developers.google.com/search/docs/appearance/google-images#use-descriptive-alt-text"]] },
  "images/missing-alt-attribute": { why: "Screen readers then often read out the file name, and search engines get no description.", when: "An img tag has no alt attribute.", example: '<img src="IMG_2041.jpg">', steps: ["Add a description to images that carry meaning.", 'Add alt="" to decorative ones.', "Make alt text a required field in the CMS."], links: [["Google Image SEO Best Practices", "https://developers.google.com/search/docs/appearance/google-images#use-descriptive-alt-text"]] },
  "images/background-images": { why: "Google Images doesn't usually index CSS backgrounds, and they can't have alt text. That is fine for patterns, not for a photo of the product.", when: "An element's style attribute sets a background image.", example: `<div style="background-image:url('suite.jpg')"></div>`, steps: ["Use an img tag for photos people should find or that explain something.", "Keep backgrounds for decoration.", "Check that text on top of a background stays readable."], links: [["Decorative Images", "https://www.w3.org/WAI/tutorials/images/decorative/"]] },
  "images/over-100-kb": { why: "Large images are the most common reason for slow pages. On a phone they delay the first view and use up people's data.", when: "An image file is larger than 100 KB, according to the size the server reports.", example: "hero.jpg, 2.4 MB, shown 1,200 pixels wide", steps: ["Resize the image to the largest size it is shown at.", "Save it as WebP or AVIF with a quality around 75.", "Load images further down the page lazily, but not the first one.", "Let the CMS or CDN do this for every upload."], links: [["Image SEO best practices", "https://developers.google.com/search/docs/appearance/google-images"]] },
  "images/alt-text-over-100-characters": { why: "Screen readers read it in one go, so a long text is tiring. Long alt texts are often lists of keywords, which looks like spam.", when: "An alt text has more than 100 characters.", example: 'alt="hotel dalat best hotel dalat cheap hotel dalat lake hotel\u2026"', steps: ["Describe what the image shows in one short phrase.", "Put longer explanations in a caption or in the text."], links: [["Google Image SEO Best Practices", "https://developers.google.com/search/docs/appearance/google-images#use-descriptive-alt-text"]] },
  "images/incorrectly-sized-images": { why: "The browser downloads far more pixels than it shows, so the page is slower for no gain.", when: "In a browser on a phone-sized screen, an image is more than one and a half times as wide as the space needs, and at least 60,000 pixels are wasted.", example: "4,000\xD73,000 photo shown at 390\xD7290", steps: ["Create several sizes of each image.", "List them in srcset and describe the layout in sizes.", "Most CMSs do this when images are inserted through the media library."], links: [["Serve Images With Correct Dimensions", "https://web.dev/articles/serve-images-with-correct-dimensions"]] },
  "images/missing-size-attributes": { why: "The browser doesn't know how much space to keep free, so text jumps when the image arrives. Google measures this as layout shift, one of the Core Web Vitals.", when: "An img tag lacks width or height, and its style sets no width.", example: '<img src="room.jpg"> \u2192 <img src="room.jpg" width="1200" height="800">', steps: ["Add the image's real width and height. CSS can still scale it.", "Or set aspect-ratio in CSS.", "Check sliders and banners first, because they move the most."], links: [["Serve Images With Correct Dimensions", "https://web.dev/articles/serve-images-with-correct-dimensions"]] },
  "images/missing-image-title": { why: "The title only shows as a small text when the mouse rests on the image. Phones never show it, and alt text matters far more.", when: "An image has no title attribute.", example: '<img src="spa.jpg" alt="Spa" title="Open daily from 9:00">', steps: ["Fix alt texts first.", "Add a title only where it says something the page doesn't."], links: [["Google image SEO best practices", "https://developers.google.com/search/docs/appearance/google-images"]] },
  "canonicals/multiple-conflicting": { why: 'Search engines get two answers to "which page is the main one" and usually trust neither. They then choose by themselves.', when: "The page names two or more different canonical addresses, in link tags, in the HTTP header or both.", example: '<link rel="canonical" href="https://example.com/rooms/">\n<link rel="canonical" href="https://example.com/">', steps: ["Find what writes each one: theme, SEO plugin, tag manager or server.", "Keep one source and remove the others.", "Check that the one left points at the right page."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/non-indexable-canonical": { why: "You tell Google to index a page it can't index. Google may then drop both pages or choose another one.", when: "The canonical points at a page that redirects, fails, is blocked by robots.txt, has noindex, or names yet another canonical.", example: "/rooms has canonical /rooms-old, and /rooms-old answers 404", steps: ["Point the canonical at the final, working address.", "If that page is noindexed or blocked by mistake, fix that instead.", "After a move or relaunch, replace old addresses in all canonicals."], links: [] },
  "canonicals/invalid-attribute-in-annotation": { why: 'With these extra attributes the tag means "another version", not "the main version", so Google ignores it as a canonical.', when: "A canonical link tag also has hreflang, lang, media or type.", example: '<link rel="canonical" hreflang="en" href="https://example.com/">', steps: ["Remove the extra attributes from the canonical.", 'Write language versions as separate rel="alternate" tags.'], links: [['Use rel="canonical" link annotations', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls#use-rel=canonical-link-annotations"]] },
  "canonicals/contains-fragment-url": { why: "Search engines ignore what comes after #. A canonical with a fragment may be thrown away.", when: "The canonical address contains a #.", example: '<link rel="canonical" href="https://example.com/rooms#suite">', steps: ["Remove the # and everything after it.", "If the section deserves to rank, make it a page of its own."], links: [["Canonical Best Practices", "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls#best-practices"]] },
  "canonicals/canonicals-outside-head": { why: "Google only reads the canonical in the head. An image or iframe placed too early in the head can push it out.", when: "The only canonical tag stands in the body, or after an element that ends the head.", example: '<head><img src="pixel.gif"><link rel="canonical" href="\u2026"></head>', steps: ["Move the canonical to the top of the head.", "Move tracking pixels, iframes and divs into the body."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/canonicalised": { why: "The page asks not to be indexed and passes its value to another page. That is right for duplicates and wrong for pages that should rank.", when: "The canonical points at a different address than the page's own.", example: "/rooms?sort=price has canonical /rooms", steps: ["Check that each of these pages really is a copy of its target.", "Point pages that should rank at themselves.", "Look for one canonical used on many different pages, a common template mistake."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/canonical-missing": { why: "Without it, Google decides which version counts when the page can be reached with and without parameters, slash or www. It often guesses right, but not always.", when: "The page has no canonical in the HTML or the HTTP header. Pages with noindex aren't counted.", example: '<link rel="canonical" href="https://example.com/rooms/">', steps: ["Give every page a canonical that points at its own clean address.", "Most CMSs and SEO plugins can do this for the whole site."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/unlinked": { why: "If nobody links to the version you call the main one, either the canonical is wrong or the site links to the wrong version.", when: "A page names a canonical that no page read links to. Only checked when the whole site was read.", example: "Menus link to /rooms?ref=menu, whose canonical is /rooms", steps: ["Change internal links to the canonical address.", "Check that the canonical address is spelled correctly."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/canonical-multiple": { why: "Even if they agree today, two tags from two sources will differ one day.", when: "The page has more than one canonical, in link tags, the HTTP header or both.", example: "An SEO plugin and the theme both add one", steps: ["Keep one source and switch the other off."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "canonicals/canonical-is-relative": { why: "A relative address depends on the page it stands on. On a test domain or in a subfolder it can point at the wrong place without anyone noticing.", when: "The canonical doesn't start with http:// or https://.", example: '<link rel="canonical" href="/rooms/"> \u2192 href="https://www.example.com/rooms/"', steps: ["Write the full address, with the protocol and the right version of the domain."], links: [['How to Specify a Canonical with Rel="canonical"', "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls"]] },
  "pagination/pagination-url-not-in-anchor-tag": { why: "Google no longer uses rel next and prev to find pages, so without a real link the next page may never be found.", when: "The head names a next or previous page, but no link on the page leads there.", example: '<link rel="next" href="/blog/page/2/"> without <a href="/blog/page/2/">', steps: ["Add normal links to the next and previous pages.", "If more items load while scrolling, offer links as well."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/non-200-pagination-urls": { why: "The series is broken, and items on later pages can't be found through it.", when: "A rel next or prev address redirects, fails, is blocked or gives no answer.", example: '<link rel="next" href="/blog/page/9/">  \u2190 404', steps: ["Correct the address in the template.", "Don't print rel next on the last page or rel prev on the first."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/unlinked-pagination-urls": { why: "The page only exists in a tag that passes no value and that Google no longer follows for this purpose.", when: "A rel next or prev address isn't linked from any page read. Only checked when the whole site was read.", example: '/blog/page/2/ appears only in <link rel="next">', steps: ["Add normal links between the pages of the series."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/multiple-pagination-urls": { why: "A page has one next page. Two contradict each other, so both may be ignored.", when: "The page has more than one rel next or more than one rel prev.", example: 'Two rel="next" tags, from the theme and a plugin', steps: ["Keep one source and switch the other off."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/pagination-loop": { why: "Crawlers that follow the series go round in circles and never reach the end.", when: "Following rel next from page to page leads back to the page it started from.", example: "Page 2 names page 3 as next, and page 3 names page 2", steps: ["Correct the order in the template.", "Leave rel next out on the last page."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/sequence-error": { why: "The two pages contradict each other, so the series can't be trusted.", when: "A page names another as next, but that page doesn't name it as prev.", example: "Page 1 \u2192 next: page 2, but page 2 \u2192 prev: missing", steps: ["Make every next answered by a matching prev.", "Use the same form of the address in both, with or without the final slash."], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "pagination/non-indexable": { why: "If page 2 can't be indexed, Google visits it less, and the items that are only linked there may disappear.", when: "A page with rel next or prev has noindex, a canonical to another page, or is blocked.", example: "/blog/page/2/ has canonical /blog/", steps: ["Give each page of the series a canonical to itself.", "Remove noindex from later pages.", 'Only point them at a "view all" page if it exists and loads fast.'], links: [["Pagination, incremental page loading, and their impact on Google Search", "https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading"]] },
  "directives/directive-outside-head": { why: "Search engines may not see the instruction there, so a page you wanted hidden can be indexed.", when: "The only meta robots tag stands outside the head.", example: '<body><meta name="robots" content="noindex">', steps: ["Move the tag into the head.", "Or send the instruction as an X-Robots-Tag header."], links: [["Meta tags and attributes that Google supports", "https://developers.google.com/search/docs/crawling-indexing/special-tags"]] },
  "directives/noimageindex": { why: "Images on the page don't appear in Google Images. Hotels, restaurants and shops lose visits that way.", when: "A robots tag or X-Robots-Tag header contains noimageindex.", example: '<meta name="robots" content="noimageindex">', steps: ["Remove it unless the images must stay private."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/noindex": { why: "The page won't appear in Google at all. That is right for thank-you pages, logins and filters, and costly on a page that sells. It is often left over from a test version.", when: "A robots tag, googlebot tag or X-Robots-Tag header contains noindex.", example: '<meta name="robots" content="noindex, follow">', steps: ["Go through the list and mark the pages that should rank.", "Remove the noindex there: CMS settings, SEO plugin, header.", "Request indexing in Search Console.", "Take pages that stay noindexed out of the sitemap."], links: [["Block Search indexing with noindex", "https://developers.google.com/search/docs/crawling-indexing/block-indexing"]] },
  "directives/nofollow": { why: "No link on the page passes value, and pages only linked from here may not be found.", when: "A robots tag, googlebot tag or X-Robots-Tag header contains nofollow.", example: '<meta name="robots" content="index, nofollow">', steps: ["Remove it from normal pages.", 'Mark single links with rel="nofollow" or rel="sponsored" instead.'], links: [["Qualify your outbound links to Google", "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links"]] },
  "directives/none": { why: "None means noindex and nofollow together. It is easy to overlook, because it doesn't look like a ban.", when: "A robots tag, googlebot tag or X-Robots-Tag header contains none.", example: '<meta name="robots" content="none">', steps: ["Check that the page should really be hidden.", "Write noindex, nofollow instead, so the next person understands it."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/unavailable-after": { why: "Google drops the page after the date. That suits events and offers, and hurts when the date is wrong or the page is used again next year.", when: "A robots tag or X-Robots-Tag header contains unavailable_after.", example: '<meta name="robots" content="unavailable_after: 2027-01-31">', steps: ["Check the date on every page listed.", "Remove it from pages that come back every season."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/nosnippet": { why: "Google shows no text for the page and can't quote it in AI Overviews or AI Mode.", when: "A robots tag or X-Robots-Tag header contains nosnippet.", example: '<meta name="robots" content="nosnippet">', steps: ["Remove it unless there is a legal reason.", "To hide one passage only, use the data-nosnippet attribute on it.", "To limit the length, use max-snippet."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/noodp": { why: "It once stopped Google from using texts of the Open Directory Project, which closed in 2017. It does nothing now.", when: "A robots tag or X-Robots-Tag header contains noodp.", example: '<meta name="robots" content="noodp">', steps: ["Delete it when the template is changed anyway."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/noydir": { why: "It once stopped search engines from using texts of the Yahoo Directory, which closed in 2014. It does nothing now.", when: "A robots tag or X-Robots-Tag header contains noydir.", example: '<meta name="robots" content="noydir">', steps: ["Delete it when the template is changed anyway."], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "directives/notranslate": { why: "Google won't offer to translate the page, so visitors who don't speak the language may leave.", when: "A robots tag or X-Robots-Tag header contains notranslate.", example: '<meta name="robots" content="notranslate">', steps: ["Remove it if foreign guests matter.", 'Protect single words, such as a brand, with translate="no".'], links: [["Valid indexing and serving rules", "https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag#directives"]] },
  "hreflang/non-200-hreflang-urls": { why: "Google ignores a language version it can't open, and visitors in that language may get the wrong page.", when: "An hreflang address redirects, fails, is blocked or gives no answer.", example: '<link rel="alternate" hreflang="fr" href="https://example.com/fr/rooms">  \u2190 404', steps: ["Correct the address, or remove versions that no longer exist.", "Use the final address, not one that redirects.", "Create hreflang from the list of pages that exist, not by swapping the language folder."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/missing-return-links": { why: "Hreflang only counts when both pages confirm it. Without the link back, Google ignores the pair.", when: "A language version was read, and its own hreflang tags don't name this page.", example: "/en/ names /fr/, but /fr/ doesn't name /en/", steps: ["Put the same full set of tags on every version, including a tag for the page itself.", "Check that all versions use the same form of each address."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/inconsistent-language-region-confirmation-links": { why: "Two pages disagree about which language a page is for, so Google can't be sure.", when: "This page calls itself one language code, and another version calls it a different one.", example: '/en/ says hreflang="en", but /fr/ lists /en/ as "en-gb"', steps: ["Decide on one code per page and use it everywhere.", "Let one place, such as the CMS or sitemap, create all tags."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/non-canonical-return-links": { why: "Hreflang should connect main versions. A page that names another page as its canonical isn't one, so the tag may be ignored.", when: "A language version in the set has a canonical to a different address.", example: "/fr/chambres has canonical /fr/rooms", steps: ["Use the canonical address of each version in hreflang.", "Check that translated pages don't point their canonical at the original language."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/noindex-returns-links": { why: "A noindexed version can't be shown to anyone, and it can make Google distrust the set.", when: "A language version in the set has noindex.", example: '/de/ has <meta name="robots" content="noindex">', steps: ["Remove the noindex if the translation is ready.", "Otherwise take the page out of every hreflang set until it is."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/incorrect-language-region-codes": { why: "Google ignores codes it doesn't know, so the version isn't shown to the people it was made for.", when: "A code isn't a valid ISO 639-1 language, optionally with an ISO 3166-1 country. A country alone isn't allowed.", example: 'hreflang="en-uk" \u2192 "en-gb"\nhreflang="vn" \u2192 "vi"', steps: ["Correct the code: gb not uk, vi not vn, ja not jp, ko not kr, zh not cn.", "Only add a country when you have different pages for different countries."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/multiple-entries": { why: "One language can't have two main pages. Google picks one or ignores both.", when: "The same language code is used for two or more different addresses.", example: 'hreflang="en" for /en/ and for /en-old/', steps: ["Keep one address per code.", "If the pages are for different countries, use en-us and en-gb.", "Remove a second source, such as tags in the HTML and in the sitemap."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/self-reference-only": { why: "A set of one does nothing. It often means the other languages were forgotten.", when: "The page's only hreflang tags point at the page itself.", example: 'Only <link rel="alternate" hreflang="en" href="(this page)">', steps: ["Add the other language versions if they exist.", "Otherwise remove the tag."], links: [["Tell Google about localized versions of your page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/not-using-canonical": { why: "Hreflang and canonical name two different addresses for the same page, so the signals cancel out.", when: "The page has hreflang tags, and none of them is its own canonical address.", example: "canonical: https://example.com/en/\nhreflang en: https://example.com/en/?ref=x", steps: ["Use the canonical address in the page's own hreflang tag.", "Compare http, www and the final slash."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/hreflang-outside-head": { why: "Search engines only read these tags in the head.", when: "The hreflang tags stand in the body, or after an element that ends the head.", example: '<body><link rel="alternate" hreflang="fr" href="\u2026">', steps: ["Move them into the head.", "Or list them in the XML sitemap, which keeps pages lighter when there are many languages."], links: [["Tell Google about localized versions of your page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/unlinked-hreflang-urls": { why: "A page known only through hreflang gets no value from other pages and is hard for visitors to find.", when: "A language version isn't linked from any page read. Only checked when the whole site was read.", example: "/it/ appears in hreflang, but no menu links to it", steps: ["Add a language switcher with real links on every page.", "Link to the same page in the other language, not only to its home page."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/mismatch-with-html-lang-attribute": { why: "One of the two is wrong. Screen readers use the lang attribute to choose a voice, so a wrong one makes the page hard to follow.", when: "The lang attribute of the page and its own hreflang code are different languages.", example: '<html lang="en"> with hreflang="vi" for the same page', steps: ["See which language the text is in.", "Correct the attribute in the template of that language."], links: [["Tell Google about localized versions of your page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/missing-self-reference": { why: "Google recommends that a page also lists itself. It works without, but mistakes are easier to make.", when: "The page has hreflang tags, and none points at the page itself.", example: "/en/ lists /fr/ and /de/, but not /en/", steps: ["Add a tag for the page itself, so every version has the same list."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "hreflang/missing-x-default": { why: "Visitors whose language you don't offer get whatever Google chooses. With x-default you choose.", when: "The page has hreflang tags but none with x-default.", example: '<link rel="alternate" hreflang="x-default" href="https://example.com/">', steps: ["Add x-default on every version. English or a language choice page works well."], links: [["Tell Google About Localized Versions of Your Page", "https://developers.google.com/search/docs/specialty/international/localized-versions"]] },
  "javascript/noindex-only-in-original-html": { why: "Google reads noindex in the HTML and may stop there, without running the script that would remove it. The page then stays out of the index.", when: "The HTML has noindex, and after scripts have run it is gone.", example: '<meta name="robots" content="noindex"> removed by a script', steps: ["Remove the noindex on the server.", "Never use a script to switch indexing on."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/nofollow-only-in-original-html": { why: "Google may decide not to follow the links before the script changes its mind.", when: "The HTML has a robots nofollow, and after scripts have run it is gone.", example: '<meta name="robots" content="nofollow"> removed by a script', steps: ["Send the right robots tag from the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/canonical-mismatch": { why: "Google sees one canonical in the HTML and another after rendering, and may choose either.", when: "The canonical in the HTML differs from the one after scripts have run.", example: "HTML: /rooms\nafter scripts: /", steps: ["Set the canonical on the server and don't touch it with scripts.", "In apps with one shared HTML file, make sure it doesn't carry the home page's canonical for every page."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics#canonical-links"], ["Clarifying canonicalization best practices for JavaScript", "https://developers.google.com/search/updates#clarifying-canonicalization-best-practices-for-javascript"]] },
  "javascript/uses-old-ajax-crawling-scheme-urls": { why: "Google stopped supporting #! in 2015. What comes after # is ignored, so all these addresses count as one page.", when: "The page links to addresses that contain #!.", example: "https://example.com/#!/rooms \u2192 https://example.com/rooms", steps: ["Give every view a normal address with the History API.", "Render the pages on the server.", "Send old #! links to the new addresses with a script, because a server can't see them."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/uses-old-ajax-crawling-scheme-meta-fragment-tag": { why: "The tag asked Google to fetch a special version of the page. Google ended this in 2015.", when: 'The page has <meta name="fragment" content="!">.', example: '<meta name="fragment" content="!">', steps: ["Delete the tag.", "Check that the content is in the HTML or appears after rendering."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/pages-with-blocked-resources": { why: "If a file needed for the content fails, Google and visitors may see a broken page.", when: "While the page loads in a browser, a script, style, font or image fails or answers with an error.", example: "/assets/app.js  \u2190 404", steps: ["Open the list and separate important files from tracking.", "Restore or unblock the important ones.", "Remove tags for services you no longer use."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/contains-javascript-links": { why: "Google finds these links only after rendering, and most AI crawlers never do. Pages behind them can stay unknown.", when: "Links appear after scripts have run that aren't in the HTML.", example: "A menu built by a script", steps: ["Put the main menu, breadcrumbs and links between pages in the HTML.", "Links to filters or maps can stay in scripts."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/contains-javascript-content": { why: "ChatGPT, Claude and Perplexity read the HTML and don't run scripts. What only scripts add can't be quoted there, and Google sees it later.", when: "After scripts have run, the page has clearly more words: at least 20 more, and more than a tenth of its text.", example: "130 words in the HTML, 900 after scripts", steps: ["Render the main text, prices and questions on the server.", "Switch on static or server rendering in the framework or page builder.", "View the page source and search for your key sentence. If it isn't there, AI crawlers can't see it."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/page-title-only-in-rendered-html": { why: "Engines that don't run scripts see a page without a title.", when: "The HTML has no title, and one appears after scripts have run.", example: 'document.title = "Rooms";', steps: ["Send the title from the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/page-title-updated-by-javascript": { why: "Two titles exist, and different engines read different ones.", when: "The title in the HTML differs from the one after scripts have run.", example: 'HTML: "Loading\u2026"\nafter scripts: "Rooms | Lake Hotel"', steps: ["Send the final title from the server.", 'Counters such as "(1) New message" are harmless.'], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/meta-description-only-in-rendered-html": { why: "Engines and social networks that don't run scripts find no description.", when: "The HTML has no meta description, and one appears after scripts have run.", example: "Added by a script or a tag manager", steps: ["Send it from the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/meta-description-updated-by-javascript": { why: "Different engines read different texts, so you can't be sure which one is shown.", when: "The meta description in the HTML differs from the one after scripts have run.", example: "A shared default text replaced on each page", steps: ["Send the final text from the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/h1-only-in-rendered-html": { why: "Without scripts the page has no main heading, so its topic is unclear to AI crawlers.", when: "The HTML has no H1, and one appears after scripts have run.", example: '<div id="root"></div>', steps: ["Render the heading on the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/h1-updated-by-javascript": { why: "The topic changes between the HTML and the finished page.", when: "The H1 in the HTML differs from the one after scripts have run.", example: 'HTML: "Welcome"\nafter scripts: "Family Rooms"', steps: ["Send the final heading from the server."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "javascript/canonical-only-in-rendered-html": { why: "Google can pick it up after rendering but advises against relying on that.", when: "The HTML has no canonical, and one appears after scripts have run.", example: "Added by a tag manager", steps: ["Send it in the HTML or the HTTP header."], links: [['Properly inject the rel="canonical" link tag', "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics#properly-inject-canonical-links"]] },
  "javascript/pages-with-javascript-errors": { why: "Most script errors do no harm, but one can stop the menu, the booking form or the content from working.", when: "A script fails with an error while the page loads in a browser.", example: "Uncaught TypeError: Cannot read properties of null", steps: ["Open the page and its console, and try the main actions: menu, search, booking.", "Fix errors that break them.", "Remove scripts nobody uses."], links: [["Understand the JavaScript SEO Basics", "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"]] },
  "links/pages-with-empty-anchor-tags": { why: "The link looks clickable but leads nowhere, or reloads the page. Neither people nor search engines can follow it.", when: "A link has an empty href.", example: '<a href="">Offers</a>', steps: ["Add the right address.", "Use a button if it only opens something on the page.", "Remove what is left over from the template."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"]] },
  "links/outlinks-to-localhost": { why: "The link points at the developer's own computer and fails for everyone else.", when: "A link leads to localhost or 127.0.0.1.", example: '<a href="http://localhost:3000/rooms">', steps: ["Replace the address with the public one.", "Search the database and templates for localhost."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"]] },
  "links/pages-with-uncrawlable-internal-outlinks": { why: "Google follows links that are an a tag with an address in href. Others may be missed, and people can't open them in a new tab.", when: "A link only works through a script: javascript: in the href, onclick without href, or href on a div or span.", example: `<a onclick="location='/rooms'">Rooms</a> \u2192 <a href="/rooms">Rooms</a>`, steps: ["Write a normal href, and let the script add extras.", 'Check menus, cards and "load more" buttons.'], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"]] },
  "links/pages-without-internal-outlinks": { why: "Visitors and crawlers reach a dead end. If the menu is built by scripts, many crawlers see no links at all.", when: "The page's HTML has no link to another page of the site.", example: "A landing page without a menu", steps: ["Put the menu and footer links in the HTML.", "Add links to related pages.", "Leave single-purpose ad landing pages as they are."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"]] },
  "links/non-indexable-page-inlinks-only": { why: "Google visits noindexed pages less and less and stops following their links, so this page can fade from the index.", when: "Every page that links to this indexable page is noindexed, canonicalised or blocked. Only checked when the whole site was read.", example: "An offer linked only from a noindexed campaign page", steps: ["Link to it from an indexable page: menu, category or article."], links: [] },
  "links/internal-nofollow-outlinks": { why: "Nofollow on your own links stops value from flowing through the site. It doesn't save anything.", when: 'A link to another page of the site has rel="nofollow".', example: '<a href="/rooms" rel="nofollow">Rooms</a>', steps: ["Remove it from links to pages that should rank.", "Keep pages such as login out of search with noindex instead."], links: [["Qualify your outbound links to Google", "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links"]] },
  "links/pages-with-high-external-outlinks": { why: "A page full of links to other sites can look like a link list, and readers lose their way.", when: "The page has more than 100 followed links to other sites.", example: "A partner page with 150 logos", steps: ["Remove links nobody needs.", 'Mark paid links rel="sponsored" and links from users rel="ugc".'], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable#external-links"]] },
  "links/pages-with-high-internal-outlinks": { why: "With so many links none stands out, and each passes on little value.", when: "The page has more than 1,000 followed links to pages of the site.", example: "A menu that lists every product", steps: ["Shorten menus and footers to the main sections.", "Split long lists into categories or pages."], links: [] },
  "links/follow-nofollow-internal-inlinks-to-page": { why: "The site sends mixed signals about the page. It is usually an old link nobody corrected.", when: `Some links to the page have rel="nofollow" and others don't.`, example: "The menu links normally, a banner with nofollow", steps: ["Remove the nofollow if the page should rank."], links: [["Qualify your outbound links to Google", "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links"]] },
  "links/internal-nofollow-inlinks-only": { why: "The page gets no value from the site and may not be found at all.", when: 'Every link to the page read has rel="nofollow". Only checked when the whole site was read.', example: '/spa is linked only with rel="nofollow"', steps: ["Remove the nofollow, or add a normal link from a strong page."], links: [["Qualify your outbound links to Google", "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links"]] },
  "links/pages-with-high-crawl-depth": { why: "Pages far from the start page get less value, are visited less by Google, and are hard for people to find.", when: "The shortest way from the start page takes four or more clicks.", example: "Home \u2192 Blog \u2192 2026 \u2192 March \u2192 Article", steps: ["Link the most important ones from the menu, home page or a category page.", "Add links between related articles.", "Make lists longer, so there are fewer pages to click through."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"], ["Link analysis systems and PageRank", "https://developers.google.com/search/docs/appearance/ranking-systems-guide"]] },
  "links/internal-outlinks-with-no-anchor-text": { why: 'Link text tells people and search engines what the other page is about. A screen reader only says "link".', when: "A link to another page of the site has no text, and no image with alt text.", example: '<a href="/spa"><img src="spa.jpg" alt=""></a>', steps: ["Add text, or alt text on the image that says where it leads.", "Give icon links an aria-label."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable#anchor-text-placement"]] },
  "links/non-descriptive-anchor-text-in-internal-outlinks": { why: '"Read more" says nothing about the target. Descriptive links help ranking and people who jump from link to link with a screen reader.', when: 'The link text is only a general phrase such as "click here", "read more", "xem th\xEAm" or "t\u1EA1i \u0111\xE2y".', example: '<a href="/spa">Read more</a> \u2192 <a href="/spa">See spa treatments and prices</a>', steps: ["Name what is on the other page.", "On cards, make the headline the link."], links: [["Link best practices for Google", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable#write-good-anchor-text"]] },
  "amp/non-200-response": { why: "Google can't show an AMP page it can't open, and the normal page points at a dead end.", when: "The address in a page's amphtml link redirects, fails, is blocked or gives no answer.", example: '<link rel="amphtml" href="https://example.com/amp/rooms">  \u2190 404', steps: ["Repair the AMP page.", "If AMP was given up, remove the amphtml links and redirect AMP addresses to the normal pages."], links: [["Validate AMP content for Google Search", "https://developers.google.com/search/docs/crawling-indexing/amp/validate-amp"]] },
  "amp/missing-non-amp-return-link": { why: "The two pages must point at each other. Without the amphtml link, Google may not find the AMP version.", when: "The AMP page's canonical is a normal page, and that page has no amphtml link back.", example: 'On /rooms: <link rel="amphtml" href="https://example.com/amp/rooms">', steps: ["Add the amphtml link on the normal page."], links: [["Validate AMP content for Google Search", "https://developers.google.com/search/docs/crawling-indexing/amp/validate-amp"]] },
  "amp/missing-canonical-to-non-amp": { why: "The AMP page passes its value to another AMP page instead of the main one.", when: "The AMP page's canonical is another AMP page.", example: "/amp/rooms has canonical /amp/", steps: ["Point it at the normal version of the same page."], links: [["Validate AMP content for Google Search", "https://developers.google.com/search/docs/crawling-indexing/amp/validate-amp"]] },
  "amp/amp-non-indexable-canonical": { why: "Google is told to index a page it can't index.", when: "The AMP page's canonical redirects, fails, is blocked, has noindex or names another canonical.", example: "/amp/rooms has canonical /rooms, which has noindex", steps: ["Point the canonical at an indexable page, or make the target indexable."], links: [["Validate AMP content for Google Search", "https://developers.google.com/search/docs/crawling-indexing/amp/validate-amp"]] },
  "amp/missing-htmlamp-tag": { why: "Without the mark the page isn't treated as AMP.", when: "The html tag has neither amp nor \u26A1.", example: '<html amp lang="en">', steps: ["Add amp to the html tag."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/missing-invalid-doctype-html-tag": { why: "AMP is strict: the page is invalid without it.", when: "The document doesn't start with <!doctype html>.", example: "<!doctype html>", steps: ["Make it the first line and remove anything printed before it."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/amp-missing-head-tag": { why: "Normal HTML may leave it out, AMP may not.", when: "The AMP page has no head tag.", example: "<head>\u2026</head>", steps: ["Add it to the template."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/amp-missing-body-tag": { why: "Normal HTML may leave it out, AMP may not.", when: "The AMP page has no body tag.", example: "<body>\u2026</body>", steps: ["Add it to the template."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/amp-missing-canonical": { why: "AMP requires it, and it tells Google which page is the main one.", when: "The AMP page has no canonical.", example: '<link rel="canonical" href="https://example.com/rooms">', steps: ["Point it at the normal page, or at itself if there is none."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/missing-invalid-meta-charset-tag": { why: "AMP requires UTF-8 to be declared first, so that every character is read correctly.", when: "The first meta tag isn't the UTF-8 charset.", example: '<meta charset="utf-8">', steps: ["Make it the first tag in the head."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/missing-invalid-meta-viewport-tag": { why: "AMP requires it so that the page fits a phone.", when: "The viewport tag is missing or has no width=device-width.", example: '<meta name="viewport" content="width=device-width">', steps: ["Add it to the head."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/missing-invalid-amp-script": { why: "The page doesn't work as AMP without the library.", when: "The page doesn't load the AMP runtime from cdn.ampproject.org.", example: '<script async src="https://cdn.ampproject.org/v0.js"></script>', steps: ["Add the script to the head."], links: [["AMP Required markup", "https://amp.dev/documentation/guides-and-tutorials/learn/spec/amphtml#required-markup"]] },
  "amp/missing-invalid-amp-boilerplate": { why: "It hides the page until AMP is ready, and the page is invalid without it.", when: "The page has no style tag marked amp-boilerplate.", example: "<style amp-boilerplate>\u2026</style>", steps: ["Copy the current code from the AMP documentation, without changing it."], links: [["AMP Boilerplate Code", "https://amp.dev/documentation/guides-and-tutorials/websites/learn/spec/amp-boilerplate"]] },
  "amp/contains-disallowed-html": { why: "AMP forbids some tags and your own scripts. An invalid page isn't shown as AMP.", when: "The official AMP validator lists elements that aren't allowed. The script doesn't run the validator.", example: "<img> instead of <amp-img>", steps: ["Test the page at validator.ampproject.org.", "Replace what it lists with the AMP version."], links: [["AMP validation errors", "https://amp.dev/documentation/guides-and-tutorials/websites/learn/validation-workflow/validation_errors"]] },
  "amp/other-validation-errors": { why: "An invalid page isn't shown as AMP.", when: "The official AMP validator lists other errors. The script doesn't run the validator.", example: "CSS larger than 75 KB", steps: ["Test the page at validator.ampproject.org and fix what it lists."], links: [["AMP validation errors", "https://amp.dev/documentation/guides-and-tutorials/websites/learn/validation-workflow/validation_errors"]] },
  "amp/indexable": { why: "Google could index the page twice, as AMP and as the normal version.", when: "The page is the AMP version of another page and doesn't name it as its canonical.", example: "/amp/rooms has canonical /amp/rooms", steps: ["Point its canonical at the normal page."], links: [["Validate AMP content for Google Search", "https://developers.google.com/search/docs/crawling-indexing/amp/validate-amp"]] },
  "structured-data/validation-errors": { why: "Engines skip properties they don't know, so facts you meant to give are lost.", when: "The markup uses types or properties Schema.org doesn't have. The script doesn't check this.", example: '"@type": "Hotell"\n"adress": "12 Lake Road"', steps: ["Test the page at validator.schema.org.", "Correct spelling and capital letters, because both matter.", "Put each property on a type that allows it."], links: [["Structured data markup that Google Search supports", "https://developers.google.com/search/docs/appearance/structured-data/search-gallery"], ["Rich Results Test", "https://search.google.com/test/rich-results"], ["Schema Markup Validator", "https://validator.schema.org/"]] },
  "structured-data/rich-result-validation-errors": { why: "Without the required properties, Google doesn't show stars, prices, events or other extras for the page.", when: "A main item in the page's JSON-LD lacks a property Google requires, checked for Product, Event, FAQPage, BreadcrumbList, JobPosting, LocalBusiness, Hotel, Restaurant, Recipe and VideoObject.", example: '{"@type": "Product", "name": "Spa day"}  \u2190 no offers, review or aggregateRating', steps: ["Add the missing properties with real data that also shows on the page.", "Never invent ratings: Google punishes that.", "Test it with the Rich Results Test."], links: [["Structured data markup that Google Search supports", "https://developers.google.com/search/docs/appearance/structured-data/search-gallery"], ["Rich Results Test", "https://search.google.com/test/rich-results"]] },
  "structured-data/parse-errors": { why: "One wrong character makes the whole block unreadable, and everything in it is ignored.", when: "A JSON-LD block isn't valid JSON.", example: '{"@type": "Hotel", "name": "Lake Hotel",}  \u2190 comma before }', steps: ["Use the message shown to find the place.", "Look for extra commas, line breaks inside texts, and curly quotes.", "Let the CMS create the JSON instead of typing it."], links: [["Schema Markup Validator", "https://validator.schema.org/"], ["JSON-LD Playground", "https://json-ld.org/playground/"]] },
  "structured-data/structured-data-missing": { why: "Structured data states facts in a form machines read without guessing: who you are, where, what it costs, what guests ask. It opens the door to richer results and helps AI assistants describe the business correctly.", when: "An indexable page has no JSON-LD, microdata or RDFa.", example: '{"@context": "https://schema.org", "@type": "Hotel", "name": "Lake Hotel", "address": {\u2026}, "telephone": "\u2026"}', steps: ["Start with the business itself on the home page: Hotel, Restaurant, LocalBusiness or Organization, with address, phone and profiles.", "Add BreadcrumbList everywhere, and Product, Event, Article or FAQPage where they fit.", "Only mark up what visitors can see.", "Test with the Rich Results Test."], links: [["Structured data markup that Google Search supports", "https://developers.google.com/search/docs/appearance/structured-data/search-gallery"]] },
  "structured-data/validation-warnings": { why: "Outdated markup no longer brings rich results.", when: "The page uses the old data-vocabulary.org markup, or a validator lists warnings. The script doesn't check this.", example: 'itemtype="http://data-vocabulary.org/Breadcrumb"', steps: ["Replace it with Schema.org markup in JSON-LD."], links: [["Structured data markup that Google Search supports", "https://developers.google.com/search/docs/appearance/structured-data/search-gallery"], ["Rich Results Test", "https://search.google.com/test/rich-results"], ["Schema Markup Validator", "https://validator.schema.org/"]] },
  "structured-data/rich-result-validation-warnings": { why: "The page can still get a rich result, but a fuller one is possible.", when: "Google's Rich Results Test lists recommended properties that are missing. The script doesn't check this.", example: "An Event without an image or endDate", steps: ["Add the properties you have real data for.", "Leave out the ones you don't."], links: [["Structured data markup that Google Search supports", "https://developers.google.com/search/docs/appearance/structured-data/search-gallery"], ["Rich Results Test", "https://search.google.com/test/rich-results"]] },
  "sitemaps/xml-sitemap-with-over-50k-urls": { why: "Google doesn't accept a sitemap above the limit, so none of its pages are read.", when: "A sitemap file lists more than 50,000 addresses.", example: "sitemap.xml with 62,000 <url> entries", steps: ["Split it by type or section.", "List the parts in a sitemap index and submit that."], links: [["Using Sitemap index files (to group multiple sitemap files)", "https://sitemaps.org/protocol.html#index"], ["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "sitemaps/xml-sitemap-over-50mb": { why: "Google doesn't accept a sitemap above the limit.", when: "A sitemap file is larger than 50 MB before compression.", example: "sitemap.xml, 64 MB", steps: ["Split it and list the parts in a sitemap index."], links: [["Using Sitemap index files (to group multiple sitemap files)", "https://sitemaps.org/protocol.html#index"], ["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "sitemaps/urls-not-in-sitemap": { why: "The sitemap tells search engines which pages you care about and when they changed. Pages that are missing may be found later.", when: "An indexable page was found through links but isn't in any sitemap read.", example: "/spa is in the menu but not in sitemap.xml", steps: ["Let the CMS create the sitemap by itself.", "Check whether a plugin leaves out this type of page.", "Name the sitemap in robots.txt and submit it in Search Console."], links: [["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "sitemaps/orphan-urls": { why: "No page links here, so visitors can't find it and it gets no value from the site.", when: "A page is in a sitemap, and no page read links to it. Only checked when the whole site was read.", example: "/offers/summer-2024 only appears in sitemap.xml", steps: ["Link to the ones that matter from a fitting page.", "Remove or redirect the ones that are out of date."], links: [["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "sitemaps/non-indexable-urls-in-sitemap": { why: `The sitemap says "index this" and the page says "don't". Many contradictions make search engines trust the sitemap less.`, when: "An address in a sitemap redirects, fails, is blocked, has noindex or names another canonical.", example: "<loc>https://example.com/old-rooms</loc>  \u2190 301", steps: ["Remove these addresses.", "If a page should be indexed, fix the page.", "Set the sitemap to update itself."], links: [["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "sitemaps/urls-in-multiple-sitemaps": { why: "It does no harm, but it makes reports in Search Console harder to read.", when: "The same address is in two or more sitemap files.", example: "In page-sitemap.xml and in main-sitemap.xml", steps: ["Switch off the second plugin or generator."], links: [["Build and submit a sitemap", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap"]] },
  "pagespeed/document-request-latency": { why: "Nothing can show before the first answer arrives. Every redirect and every slow database query delays everything after it.", when: "Lighthouse finds that the page redirects first, that the server takes longer than 600 ms, or that text is sent without compression.", example: "Server answered after 1,900 ms", steps: ["Cache finished pages on the server or a CDN.", "Send visitors and links straight to the final address.", "Turn on Brotli or gzip.", "Move to faster hosting if a cached page is still slow."], links: [["Document request latency", "https://developer.chrome.com/docs/performance/insights/document-latency"]] },
  "pagespeed/lcp-request-discovery": { why: "The largest image is usually what people wait for. If the browser finds it late, the page feels slow.", when: "Lighthouse finds that the main image is lazy-loaded, lacks a high priority, or isn't in the HTML.", example: '<img src="hero.webp" fetchpriority="high">', steps: ["Put the main image in the HTML as an img tag, not as a CSS background.", 'Remove loading="lazy" from it.', 'Add fetchpriority="high".'], links: [["LCP Request Discovery", "https://developer.chrome.com/docs/performance/insights/lcp-discovery"]] },
  "pagespeed/eliminate-render-blocking-resources": { why: "The browser shows nothing until these files have arrived and been read.", when: "Lighthouse finds scripts or styles in the head that delay the first view.", example: '<script src="slider.js"></script> in the head', steps: ["Add defer to scripts that aren't needed at once.", "Put the styles for the first screen in the page and load the rest later.", "Remove fonts and plugins nobody needs."], links: [["Render Blocking Requests", "https://developer.chrome.com/docs/performance/insights/render-blocking"]] },
  "pagespeed/network-dependency-tree": { why: "When one file is only found after another has loaded, the waiting times add up.", when: "Lighthouse finds long chains of files that need each other.", example: "page \u2192 style.css \u2192 fonts.css \u2192 font.woff2", steps: ["Link files directly in the HTML instead of importing them from other files.", "Preload the font and image of the first screen.", "Use fewer outside domains."], links: [["Network dependency tree", "https://developer.chrome.com/docs/performance/insights/network-dependency-tree"]] },
  "pagespeed/serve-static-assets-with-an-efficient-cache-policy": { why: "Without it, returning visitors download the same files again on every visit.", when: "Lighthouse finds files with no cache time or a short one.", example: "Cache-Control: public, max-age=31536000, immutable", steps: ["Set a year for files whose name changes with each version.", "Set the rule on the server or CDN.", "Files from other companies can't be changed. Host them yourself if they matter."], links: [["Use efficient cache lifetimes", "https://developer.chrome.com/docs/performance/insights/cache"]] },
  "pagespeed/avoid-large-layout-shifts": { why: "People click the wrong thing when the page jumps. Layout shift is one of Google's Core Web Vitals, and it should stay below 0.1.", when: "Lighthouse finds elements that move while the page loads.", example: "A cookie banner that pushes the page down", steps: ["Set width and height on images and videos.", "Keep space free for banners, ads and embeds.", "Lay cookie notices over the page instead of pushing it.", "Use fonts with similar widths as a fallback."], links: [["Layout shift culprits", "https://developer.chrome.com/docs/performance/insights/cls-culprit"]] },
  "pagespeed/improve-image-delivery": { why: "Images are most of what a typical page downloads. Better files make the biggest difference on phones.", when: "Lighthouse finds images that would be much smaller in a modern format, with more compression or at the size shown.", example: "pool.png 1.8 MB \u2192 pool.avif 140 KB", steps: ["Serve WebP or AVIF.", "Offer several sizes with srcset.", "Turn on image optimisation in the CMS or CDN."], links: [["Improve Image Delivery", "https://developer.chrome.com/docs/performance/insights/image-delivery"]] },
  "pagespeed/forced-reflow": { why: "The browser has to stop and calculate the layout in the middle of a script, which makes scrolling and clicking jerky.", when: "Lighthouse finds scripts that change styles and then read sizes.", example: 'el.style.width = "50%"; el.offsetHeight;', steps: ["Read all sizes first, then make the changes.", "Update sliders and menus to a current version."], links: [["Forced Reflow", "https://developer.chrome.com/docs/performance/insights/forced-reflow"]] },
  "pagespeed/avoid-serving-legacy-javascript-to-modern-browsers": { why: "Every visitor downloads extra code that only very old browsers need.", when: "Lighthouse finds code that adds features current browsers already have.", example: "Polyfills for Array.from or Promise", steps: ["Raise the browser target in the build settings.", "Update old libraries and plugins."], links: [] },
  "pagespeed/duplicated-javascript": { why: "The same code is downloaded and run twice.", when: "Lighthouse finds the same library in more than one file.", example: "jQuery from the theme and again from a plugin", steps: ["Load one version and let all parts use it.", "Check bundles for the same package in different versions."], links: [["Duplicated JavaScript", "https://developer.chrome.com/docs/performance/insights/duplicated-javascript"]] },
  "pagespeed/avoid-enormous-network-payloads": { why: "Heavy pages cost visitors time and mobile data.", when: "Lighthouse finds that the page downloads more than about 5,000 KB. A typical page is under 2,000 KB.", example: "Total size 9,400 KB, of which one video is 6,000 KB", steps: ["Sort the files by size and start with the largest.", "Don't load video until someone presses play.", "Compress images and drop unused scripts."], links: [["Avoid enormous network payloads", "https://developer.chrome.com/docs/lighthouse/performance/total-byte-weight"]] },
  "pagespeed/minify-css": { why: "Spaces and comments are for people. Browsers download them for nothing.", when: "Lighthouse finds CSS that could be smaller without its spaces and comments.", example: "style.css 180 KB \u2192 style.min.css 140 KB", steps: ["Turn on minifying in the CMS, cache plugin or build tool."], links: [["Minify CSS", "https://developer.chrome.com/docs/lighthouse/performance/unminified-css"]] },
  "pagespeed/minify-javascript": { why: "Smaller scripts arrive and start sooner.", when: "Lighthouse finds JavaScript that could be smaller without spaces, comments and long names.", example: "app.js 420 KB \u2192 app.min.js 210 KB", steps: ["Turn on minifying in the CMS, cache plugin or build tool.", "Use the .min.js version of libraries."], links: [["Minify JavaScript", "https://developer.chrome.com/docs/lighthouse/performance/unminified-javascript"]] },
  "pagespeed/remove-unused-css": { why: "The browser reads all styles before it shows the page, also the ones this page doesn't use.", when: "Lighthouse finds style sheets of which a large part isn't used on the page.", example: "bootstrap.css, 92% unused", steps: ["Load a plugin's styles only on pages that use it.", "Remove old themes and page builder add-ons.", "Let the build tool drop unused rules."], links: [["Remove unused CSS", "https://developer.chrome.com/docs/lighthouse/performance/unused-css-rules"]] },
  "pagespeed/remove-unused-javascript": { why: "Unused code still has to be downloaded and read, which hurts most on cheaper phones.", when: "Lighthouse finds scripts of which a large part isn't used while the page loads.", example: "A chat widget on every page", steps: ["Go through the tag manager and remove tags nobody looks at.", "Load chat, maps and reviews when people reach or click them.", "Split large bundles by page."], links: [["Remove unused JavaScript", "https://developer.chrome.com/docs/lighthouse/performance/unused-javascript/"]] },
  "pagespeed/reduce-javascript-execution-time": { why: "While a script runs, the page can't react to taps. This is what makes a loaded page feel frozen.", when: "Lighthouse finds that scripts keep the processor busy for more than about two seconds.", example: "Tag manager 1.4 s, slider 0.8 s", steps: ["Look at which script takes longest and ask whether it is needed.", "Break long tasks into short ones.", "Load third-party scripts after the content."], links: [["Reduce JavaScript execution time", "https://developer.chrome.com/docs/lighthouse/performance/bootup-time/"]] },
  "pagespeed/minimize-main-thread-work": { why: "The browser does everything in one line: reading scripts, working out styles, drawing. When it is long, the page reacts late.", when: "Lighthouse finds more than about four seconds of work while the page loads.", example: "Script 2.9 s, style and layout 1.1 s", steps: ["Cut scripts first, because they are usually the largest part.", "Use fewer elements and simpler styles."], links: [["Minimize main thread work", "https://developer.chrome.com/docs/lighthouse/performance/mainthread-work-breakdown"]] },
  "pagespeed/avoid-excessive-dom-size": { why: "Every change to a page with very many elements takes longer, and it uses more memory on phones.", when: "Lighthouse finds a large page where style or layout updates take longer than 40 ms.", example: "4,800 elements, a menu with 900 links", steps: ["Simplify the template. Page builders often wrap content in many layers.", "Load long lists in parts.", "Don't put the phone and computer menus in the same page."], links: [["Optimize DOM Size", "https://developer.chrome.com/docs/performance/insights/dom-size"]] },
  "pagespeed/ensure-text-remains-visible-during-webfont-load": { why: "Visitors look at empty space until the font arrives, although the text is already there.", when: "Lighthouse finds fonts without a font-display setting that shows text at once.", example: "@font-face { font-family: Brand; src: url(brand.woff2); font-display: swap; }", steps: ["Add font-display: swap.", "For Google Fonts, add &display=swap to the address.", "Preload the main font."], links: [["Font Display", "https://developer.chrome.com/docs/performance/insights/font-display"]] },
  "mobile/viewport-not-set": { why: "Without it a phone draws the page as wide as a computer screen and shrinks it, so the text is tiny. Google judges sites by their mobile version.", when: "There is no viewport tag, or its content has no width=. If it only sets initial-scale, phones still show the page correctly, so it is listed as minor.", example: '<meta name="viewport" content="width=device-width, initial-scale=1">', steps: ["Put the tag in the head of the template.", "Keep both parts: width=device-width and initial-scale=1.", "Don't block zooming with user-scalable=no.", "Open the page on a phone and check it."], links: [["Does not have a tag with width or initial-scale", "https://developer.chrome.com/docs/lighthouse/pwa/viewport/"]] },
  "mobile/content-not-sized-correctly": { why: "Visitors have to scroll sideways, and buttons can lie outside the screen.", when: "On a phone-sized screen the page is more than 5 pixels wider than the window.", example: '<table style="width:900px">', steps: ["Find the element that sticks out: often a table, image, map or long word.", "Use max-width: 100% for images and embeds.", "Let wide tables scroll inside their own box."], links: [["Content is not sized correctly for the viewport", "https://developer.chrome.com/docs/lighthouse/pwa/content-width"]] },
  "mobile/illegible-font-size": { why: "People have to zoom to read, and many leave instead.", when: "On a phone-sized screen, more than 40% of the text is smaller than 12 pixels.", example: "body { font-size: 10px }", steps: ["Use at least 16 pixels for body text and 12 for small print.", "Set sizes in rem, so they follow the reader's settings."], links: [["Document doesn't use legible font sizes", "https://developer.chrome.com/docs/lighthouse/seo/font-size/"]] },
  "mobile/contains-unsupported-plugins": { why: "Phones and current browsers don't run Flash, Silverlight or Java applets, so visitors see an empty box.", when: "The page embeds Flash, Silverlight or a Java applet.", example: '<embed src="menu.swf">', steps: ["Replace videos and animations with HTML5.", "Turn Flash menus into normal pages."], links: [["Document uses plugins", "https://developer.chrome.com/docs/lighthouse/seo/plugins/"]] },
  "mobile/target-size": { why: "Fingers are less exact than a mouse. When links are too close, people tap the wrong one.", when: "Lighthouse finds buttons or links smaller than 24 by 24 pixels without enough space around them.", example: "Footer links in 11-pixel text, one below the other", steps: ["Give links in menus and footers more padding.", "Make main buttons about 48 pixels high."], links: [["axe rule: target-size", "https://dequeuniversity.com/rules/axe/4.10/target-size"]] },
  "mobile/mobile-alternate-link": { why: "Two versions of each page mean double the work and more mistakes: missing content on phones, wrong redirects, split links.", when: "The page names a separate address for phones.", example: '<link rel="alternate" media="only screen and (max-width: 640px)" href="https://m.example.com/rooms">', steps: ["Plan a move to one responsive site.", "Until then, keep the content of both versions the same, and point the mobile page's canonical at the main one."], links: [["Mobile site and mobile-first indexing best practices", "https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing"]] },
  "accessibility/best-practice-accesskey-attribute-value-must-be-unique": { why: "Two elements with the same key confuse the browser: pressing it reaches only one of them, or neither.", when: "The page breaks the axe rule \u201Caccesskeys\u201D, a recommended practice beyond the official guidelines.", example: '<a accesskey="s">Search</a> <a accesskey="s">Spa</a>', steps: ["Give every access key a value of its own.", "Remove access keys nobody uses. They often clash with the browser's own."], links: [["axe rule: accesskeys", "https://dequeuniversity.com/rules/axe/4.10/accesskeys"]] },
  "accessibility/best-practice-elements-must-not-have-tabindex-greater-than-zero": { why: "A positive number takes the element out of the natural order, so keyboard users jump around the page.", when: "The page breaks the axe rule \u201Ctabindex\u201D, a recommended practice beyond the official guidelines.", example: '<input tabindex="5"> \u2192 <input>', steps: ["Use tabindex 0 or none, and let the order of the HTML set the order of focus.", "Check the order by pressing Tab from the top of the page."], links: [["axe rule: tabindex", "https://dequeuniversity.com/rules/axe/4.10/tabindex"]] },
  "accessibility/best-practice-aria-dialog-alertdialog-require-accessible-name": { why: 'A screen reader announces "dialog" without saying what it is for.', when: "The page breaks the axe rule \u201Caria-dialog-name\u201D, a recommended practice beyond the official guidelines.", example: '<div role="dialog" aria-label="Choose your dates">', steps: ["Name each dialog with aria-label or aria-labelledby.", "Point aria-labelledby at the dialog's heading if it has one."], links: [["axe rule: aria-dialog-name", "https://dequeuniversity.com/rules/axe/4.10/aria-dialog-name"]] },
  "accessibility/best-practice-aria-treeitem-nodes-require-accessible-name": { why: "A screen reader can't say which entry of the tree is selected.", when: "The page breaks the axe rule \u201Caria-treeitem-name\u201D, a recommended practice beyond the official guidelines.", example: '<li role="treeitem">Rooms</li>', steps: ["Give each tree item text or an aria-label.", "Use plain nested lists if the tree has no special behaviour."], links: [["axe rule: aria-treeitem-name", "https://dequeuniversity.com/rules/axe/4.10/aria-treeitem-name"]] },
  "accessibility/best-practice-roletext-should-have-no-focusable-descendants": { why: "The text is read as one piece, so a link inside it can't be noticed or reached.", when: "The page breaks the axe rule \u201Caria-text\u201D, a recommended practice beyond the official guidelines.", example: '<p role="text">Call <a href="tel:\u2026">us</a></p>', steps: ['Take links and buttons out of elements with role="text".', 'Remove role="text" in most cases.'], links: [["axe rule: aria-text", "https://dequeuniversity.com/rules/axe/4.10/aria-text"]] },
  "accessibility/best-practice-form-elements-should-have-visible-label": { why: "A tooltip or placeholder disappears or never shows on a phone, so people forget what the field is for.", when: "The page breaks the axe rule \u201Clabel-title-only\u201D, a recommended practice beyond the official guidelines.", example: '<input title="Email"> \u2192 <label>Email <input></label>', steps: ["Show a visible label. A title or placeholder isn't enough.", "Keep the label visible while people type."], links: [["axe rule: label-title-only", "https://dequeuniversity.com/rules/axe/4.10/label-title-only"]] },
  "accessibility/best-practice-frames-should-be-tested-with-axe-core": { why: "The page inside the frame couldn't be checked, so its problems are unknown.", when: "The page breaks the axe rule \u201Cframe-tested\u201D, a recommended practice beyond the official guidelines.", example: '<iframe src="https://booking.example">', steps: ["Test the embedded page on its own.", "Ask the provider for its accessibility statement."], links: [["axe rule: frame-tested", "https://dequeuniversity.com/rules/axe/4.10/frame-tested"]] },
  "accessibility/best-practice-scope-attribute-should-be-used-correctly-on-tables": { why: "Screen readers use scope to read out the right header for each cell. A wrong value gives the wrong header.", when: "The page breaks the axe rule \u201Cscope-attr-valid\u201D, a recommended practice beyond the official guidelines.", example: '<th scope="col">Price</th>', steps: ["Use scope only on th, with row or col.", "Use tables only for data, not for layout."], links: [["axe rule: scope-attr-valid", "https://dequeuniversity.com/rules/axe/4.10/scope-attr-valid"]] },
  "accessibility/wcag-2-0-a-scrollable-region-requires-keyboard-access": { why: "People who can't use a mouse have no way to scroll the box, so they miss what is in it.", when: "The page breaks the axe rule \u201Cscrollable-region-focusable\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div style="overflow:auto" tabindex="0">', steps: ['Make the scrolling area reachable by keyboard, for example with tabindex="0".', "Or let the box grow, so it doesn't need to scroll."], links: [["axe rule: scrollable-region-focusable", "https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable"]] },
  "accessibility/wcag-2-0-a-required-aria-attributes-must-be-provided": { why: "Without the attribute a screen reader can't tell the state, for example whether a box is ticked.", when: "The page breaks the axe rule \u201Caria-required-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="checkbox" aria-checked="false">', steps: ["Add the attributes the role needs, or use a native element.", 'A native <input type="checkbox"> has everything built in.'], links: [["axe rule: aria-required-attr", "https://dequeuniversity.com/rules/axe/4.10/aria-required-attr"]] },
  "accessibility/wcag-2-0-a-aria-attribute-must-be-used-as-specified-for-role": { why: "The attribute contradicts what the element is or does, so people hear the wrong state.", when: "The page breaks the axe rule \u201Caria-conditional-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "aria-checked on a native checkbox", steps: ["Use the attribute only the way its role allows.", "Let native elements report their own state."], links: [["axe rule: aria-conditional-attr", "https://dequeuniversity.com/rules/axe/4.10/aria-conditional-attr"]] },
  "accessibility/wcag-2-0-a-aria-attributes-require-valid-values": { why: "A value with a typing mistake, or an id that doesn't exist, is ignored, so the information is lost.", when: "The page breaks the axe rule \u201Caria-valid-attr-value\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'aria-expanded="yes" \u2192 aria-expanded="true"', steps: ["Correct the value, and check that the ids it names exist.", "Check ids again after a template change."], links: [["axe rule: aria-valid-attr-value", "https://dequeuniversity.com/rules/axe/4.10/aria-valid-attr-value"]] },
  "accessibility/wcag-2-0-a-aria-attributes-require-valid-names": { why: "Browsers ignore an attribute they don't know.", when: "The page breaks the axe rule \u201Caria-valid-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "aria-labeledby \u2192 aria-labelledby", steps: ["Correct the misspelled aria attribute.", "Search the templates for the misspelled name."], links: [["axe rule: aria-valid-attr", "https://dequeuniversity.com/rules/axe/4.10/aria-valid-attr"]] },
  "accessibility/wcag-2-0-a-aria-commands-require-accessible-name": { why: `A screen reader only says "button", so people don't know what it does.`, when: "The page breaks the axe rule \u201Caria-command-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="button" aria-label="Close">\xD7</div>', steps: ["Give the button, link or menu item text or an aria-label.", "Use a real button element, which also works with the keyboard."], links: [["axe rule: aria-command-name", "https://dequeuniversity.com/rules/axe/4.10/aria-command-name"]] },
  "accessibility/wcag-2-0-a-aria-input-fields-require-accessible-name": { why: `People hear "edit text" and don't know what to type.`, when: "The page breaks the axe rule \u201Caria-input-field-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="combobox" aria-label="Destination">', steps: ["Label the field with aria-label or aria-labelledby.", "Connect the visible label with aria-labelledby."], links: [["axe rule: aria-input-field-name", "https://dequeuniversity.com/rules/axe/4.10/aria-input-field-name"]] },
  "accessibility/wcag-2-0-a-aria-meter-nodes-require-accessible-name": { why: "A value is read out without saying what it measures.", when: "The page breaks the axe rule \u201Caria-meter-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="meter" aria-label="Battery" aria-valuenow="60">', steps: ["Label the meter with aria-label or aria-labelledby.", "Write the value as text next to it as well."], links: [["axe rule: aria-meter-name", "https://dequeuniversity.com/rules/axe/4.10/aria-meter-name"]] },
  "accessibility/wcag-2-0-a-aria-progressbar-nodes-require-accessible-name": { why: "People hear a percentage without knowing what is loading.", when: "The page breaks the axe rule \u201Caria-progressbar-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="progressbar" aria-label="Uploading photo">', steps: ["Label the progress bar with aria-label or aria-labelledby.", "Name what is in progress."], links: [["axe rule: aria-progressbar-name", "https://dequeuniversity.com/rules/axe/4.10/aria-progressbar-name"]] },
  "accessibility/wcag-2-0-a-aria-roles-must-be-contained-by-required-parent": { why: `The element only makes sense inside its parent, so a screen reader can't say "tab 2 of 4".`, when: "The page breaks the axe rule \u201Caria-required-parent\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="tablist"><button role="tab">Rooms</button></div>', steps: ["Put the element inside the parent its role needs, such as a tab in a tablist.", "Use a tested component for tabs, menus and lists."], links: [["axe rule: aria-required-parent", "https://dequeuniversity.com/rules/axe/4.10/aria-required-parent"]] },
  "accessibility/wcag-2-0-a-aria-roles-require-valid-values": { why: "Browsers ignore a role that doesn't exist, so the element has no meaning.", when: "The page breaks the axe rule \u201Caria-roles\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'role="buton" \u2192 role="button"', steps: ["Use a role that exists.", "Prefer the right HTML element, which needs no role."], links: [["axe rule: aria-roles", "https://dequeuniversity.com/rules/axe/4.10/aria-roles"]] },
  "accessibility/wcag-2-0-a-aria-toggle-fields-require-accessible-name": { why: 'People hear "switch, off" without knowing what it switches.', when: "The page breaks the axe rule \u201Caria-toggle-field-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<button role="switch" aria-checked="false" aria-label="Newsletter">', steps: ["Label the checkbox, switch or radio button.", "Connect the visible label with aria-labelledby."], links: [["axe rule: aria-toggle-field-name", "https://dequeuniversity.com/rules/axe/4.10/aria-toggle-field-name"]] },
  "accessibility/wcag-2-0-a-aria-tooltip-nodes-require-accessible-name": { why: "The tooltip is empty for people who can't see it.", when: "The page breaks the axe rule \u201Caria-tooltip-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div role="tooltip">Breakfast included</div>', steps: ["Give the tooltip text or an aria-label.", "Don't put important facts only in a tooltip."], links: [["axe rule: aria-tooltip-name", "https://dequeuniversity.com/rules/axe/4.10/aria-tooltip-name"]] },
  "accessibility/wcag-2-0-a-certain-aria-roles-must-contain-specific-children": { why: "The container promises items that aren't there, so its structure is read out wrongly.", when: "The page breaks the axe rule \u201Caria-required-children\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<ul role="listbox"><li role="option">2 adults</li></ul>', steps: ["Give the element the children its role needs, such as options in a listbox.", "Use native lists and selects where you can."], links: [["axe rule: aria-required-children", "https://dequeuniversity.com/rules/axe/4.10/aria-required-children"]] },
  "accessibility/wcag-2-0-a-aria-braille-require-non-braille-equivalent": { why: "Braille users would get a label nobody else has.", when: "The page breaks the axe rule \u201Caria-braille-equivalent\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'aria-label="4 stars" aria-braillelabel="****"', steps: ["Add a normal label next to the braille one.", "Most sites don't need braille attributes at all."], links: [["axe rule: aria-braille-equivalent", "https://dequeuniversity.com/rules/axe/4.10/aria-braille-equivalent"]] },
  "accessibility/wcag-2-0-a-aria-hidden-elements-contains-focusable-elements": { why: "Keyboard users land on something their screen reader doesn't announce, and seem to be stuck.", when: "The page breaks the axe rule \u201Caria-hidden-focus\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div aria-hidden="true"><a href="/offers">Offers</a></div>', steps: ["Don't hide something that can still get keyboard focus.", "Use the hidden attribute for closed menus and slides, which also removes them from the Tab order."], links: [["axe rule: aria-hidden-focus", "https://dequeuniversity.com/rules/axe/4.10/aria-hidden-focus"]] },
  "accessibility/wcag-2-0-a-aria-hiddentrue-must-not-be-used-in-body": { why: "The whole page is silent for people who use a screen reader.", when: "The page breaks the axe rule \u201Caria-hidden-body\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<body aria-hidden="true">', steps: ["Remove aria-hidden from the body. It hides the whole page from screen readers.", "It is often left behind by a pop-up that didn't close cleanly."], links: [["axe rule: aria-hidden-body", "https://dequeuniversity.com/rules/axe/4.10/aria-hidden-body"]] },
  "accessibility/wcag-2-0-a-elements-must-only-use-permitted-aria-attributes": { why: "The attribute isn't allowed on this kind of element and may be ignored.", when: "The page breaks the axe rule \u201Caria-prohibited-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<div aria-label="Rooms"> without a role', steps: ["Remove aria attributes the element's role doesn't permit.", "Give the element a fitting role, or use visible text."], links: [["axe rule: aria-prohibited-attr", "https://dequeuniversity.com/rules/axe/4.10/aria-prohibited-attr"]] },
  "accessibility/wcag-2-0-a-elements-must-use-allowed-aria-attributes": { why: "The attribute doesn't belong to this role, so it may be ignored or read wrongly.", when: "The page breaks the axe rule \u201Caria-allowed-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<a aria-checked="true">', steps: ["Remove aria attributes the role doesn't support.", "Look up which attributes the role supports."], links: [["axe rule: aria-allowed-attr", "https://dequeuniversity.com/rules/axe/4.10/aria-allowed-attr"]] },
  "accessibility/wcag-2-0-a-ids-used-in-aria-labels-must-be-unique": { why: "A label is connected to the first element with that id, so the second field gets none or the wrong one.", when: "The page breaks the axe rule \u201Cduplicate-id-aria\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'Two fields with id="email" and one label for="email"', steps: ["Give each labelled element an id of its own.", "Watch for forms that appear twice on a page, such as in the header and footer."], links: [["axe rule: duplicate-id-aria", "https://dequeuniversity.com/rules/axe/4.10/duplicate-id-aria"]] },
  "accessibility/wcag-2-0-a-page-requires-means-to-bypass-repeated-blocks": { why: "Keyboard and screen reader users have to go through the whole menu again on every page.", when: "The page breaks the axe rule \u201Cbypass\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<a href="#main">Skip to content</a> \u2026 <main id="main">', steps: ["Add a skip link, headings or a main landmark.", "Proper headings and a main element already help."], links: [["axe rule: bypass", "https://dequeuniversity.com/rules/axe/4.10/bypass"]] },
  "accessibility/wcag-2-0-a-form-input-elements-require-labels": { why: "People who use a screen reader or voice control can't tell what to enter. Clicking a label also makes small fields easier to hit.", when: "The page breaks the axe rule \u201Clabel\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<label for="email">Email</label> <input id="email">', steps: ["Connect a label to every form field.", "A placeholder doesn't replace a label."], links: [["axe rule: label", "https://dequeuniversity.com/rules/axe/4.10/label"]] },
  "accessibility/wcag-2-0-a-frames-require-title-attribute": { why: `A screen reader only says "frame", so people don't know whether to enter it.`, when: "The page breaks the axe rule \u201Cframe-title\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<iframe src="\u2026" title="Map of the hotel">', steps: ["Give every iframe a title that says what is in it.", 'Hide frames used only for tracking with aria-hidden="true".'], links: [["axe rule: frame-title", "https://dequeuniversity.com/rules/axe/4.10/frame-title"]] },
  "accessibility/wcag-2-0-a-frames-require-unique-title-attribute": { why: "Two frames with one name can't be told apart.", when: "The page breaks the axe rule \u201Cframe-title-unique\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'title="Map" twice \u2192 "Map of the hotel", "Map of the airport route"', steps: ["Give each iframe a title of its own.", "Name the content, not the provider."], links: [["axe rule: frame-title-unique", "https://dequeuniversity.com/rules/axe/4.10/frame-title-unique"]] },
  "accessibility/wcag-2-0-a-frames-with-focusable-content-must-not-use-tabindex-1": { why: "Keyboard users can't get into the frame, for example to use a booking form.", when: "The page breaks the axe rule \u201Cframe-focusable-content\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<iframe src="/booking" tabindex="-1">', steps: ['Remove tabindex="-1" from the iframe.', "Test the form with the Tab key."], links: [["axe rule: frame-focusable-content", "https://dequeuniversity.com/rules/axe/4.10/frame-focusable-content"]] },
  "accessibility/wcag-2-0-a-page-must-contain-title": { why: "People with many tabs open, and people who use a screen reader, rely on the title to know where they are.", when: "The page breaks the axe rule \u201Cdocument-title\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<title>Family Rooms, Lake Hotel</title>", steps: ["Add a title that describes the page.", "Update the title when an app changes its view."], links: [["axe rule: document-title", "https://dequeuniversity.com/rules/axe/4.10/document-title"]] },
  "accessibility/wcag-2-0-a-html-element-lang-attribute-value-must-be-valid": { why: "The screen reader doesn't know the code and may read the text with the wrong pronunciation.", when: "The page breaks the axe rule \u201Chtml-lang-valid\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<html lang="vn"> \u2192 <html lang="vi">', steps: ["Use a valid language code, such as en or vi.", "Use the code of the language, not of the country."], links: [["axe rule: html-lang-valid", "https://dequeuniversity.com/rules/axe/4.10/html-lang-valid"]] },
  "accessibility/wcag-2-0-a-html-element-requires-lang-attribute": { why: "A screen reader reads the page with its default voice, so Vietnamese can sound like English gibberish. Browsers also use it to offer translation.", when: "The page breaks the axe rule \u201Chtml-has-lang\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<html lang="vi">', steps: [`Set the page's language: <html lang="en">.`, "Set it in the template, separately for each language version."], links: [["axe rule: html-has-lang", "https://dequeuniversity.com/rules/axe/4.10/html-has-lang"]] },
  "accessibility/wcag-2-0-a-image-button-requires-alternate-text": { why: "The button has no name, so people don't know what pressing it does.", when: "The page breaks the axe rule \u201Cinput-image-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<input type="image" src="go.png" alt="Search">', steps: ["Add alt text that says what the button does.", "A normal button with an icon is easier to maintain."], links: [["axe rule: input-image-alt", "https://dequeuniversity.com/rules/axe/4.10/input-image-alt"]] },
  "accessibility/wcag-2-0-a-images-require-alternate-text": { why: "People who can't see the image get its file name or nothing.", when: "The page breaks the axe rule \u201Cimage-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<img src="pool.jpg" alt="Outdoor pool facing the lake">', steps: ["Describe the image in alt, or leave alt empty for decoration.", "Make alt text a required field when images are uploaded."], links: [["axe rule: image-alt", "https://dequeuniversity.com/rules/axe/4.10/image-alt"]] },
  "accessibility/wcag-2-0-a-object-elements-require-alternate-text": { why: "People who can't open the embedded file don't learn what it is.", when: "The page breaks the axe rule \u201Cobject-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<object data="menu.pdf">Dinner menu (PDF)</object>', steps: ["Give the embedded object a text alternative.", "Add a normal link to the file as well."], links: [["axe rule: object-alt", "https://dequeuniversity.com/rules/axe/4.10/object-alt"]] },
  "accessibility/wcag-2-0-a-active-area-elements-require-alternate-text": { why: "The clickable parts of the picture have no name.", when: "The page breaks the axe rule \u201Carea-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<area href="/spa" alt="Spa">', steps: ["Give each area of an image map alt text.", "Offer the same links as text, because image maps are hard to use on phones."], links: [["axe rule: area-alt", "https://dequeuniversity.com/rules/axe/4.10/area-alt"]] },
  "accessibility/wcag-2-0-a-elements-marked-roleimg-require-alternate-text": { why: "The element says it is an image but doesn't say of what.", when: "The page breaks the axe rule \u201Crole-img-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<span role="img" aria-label="5 out of 5 stars">\u2605\u2605\u2605\u2605\u2605</span>', steps: ["Add an aria-label that describes the image.", 'Use aria-hidden="true" if it is decoration.'], links: [["axe rule: role-img-alt", "https://dequeuniversity.com/rules/axe/4.10/role-img-alt"]] },
  "accessibility/wcag-2-0-a-svg-images-graphics-require-accessible-text": { why: "The drawing or icon has no name for people who can't see it.", when: "The page breaks the axe rule \u201Csvg-img-alt\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<svg role="img" aria-label="Free wifi">', steps: ["Add a title or an aria-label to the svg.", 'Use aria-hidden="true" for icons next to text that says the same.'], links: [["axe rule: svg-img-alt", "https://dequeuniversity.com/rules/axe/4.10/svg-img-alt"]] },
  "accessibility/wcag-2-0-a-video-elements-require-track-for-captions": { why: "Deaf people, and everyone who watches without sound, miss what is said.", when: "The page breaks the axe rule \u201Cvideo-caption\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<track kind="captions" src="tour.vtt" srclang="en">', steps: ["Add captions to the video.", "A silent background video needs no captions: add muted."], links: [["axe rule: video-caption", "https://dequeuniversity.com/rules/axe/4.10/video-caption"]] },
  "accessibility/wcag-2-0-a-video-or-audio-elements-must-not-auto-play": { why: "Sound that starts by itself covers the screen reader's voice and annoys everyone else.", when: "The page breaks the axe rule \u201Cno-autoplay-audio\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<video autoplay muted>", steps: ["Don't play sound by itself, or offer a way to stop it.", "Start with the sound off and show a button."], links: [["axe rule: no-autoplay-audio", "https://dequeuniversity.com/rules/axe/4.10/no-autoplay-audio"]] },
  "accessibility/wcag-2-0-a-buttons-require-discernible-text": { why: `A screen reader only says "button". Voice control can't press what has no name.`, when: "The page breaks the axe rule \u201Cbutton-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<button aria-label="Open menu"><svg>\u2026</svg></button>', steps: ["Give the button text or an aria-label.", "Check icon buttons: menu, search, close, previous and next."], links: [["axe rule: button-name", "https://dequeuniversity.com/rules/axe/4.10/button-name"]] },
  "accessibility/wcag-2-0-a-input-buttons-require-discernible-text": { why: "The button has no name to read out or to call by voice.", when: "The page breaks the axe rule \u201Cinput-button-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<input type="button" value="Check dates">', steps: ["Give the button a value or an aria-label.", "Use a verb that says what happens."], links: [["axe rule: input-button-name", "https://dequeuniversity.com/rules/axe/4.10/input-button-name"]] },
  "accessibility/wcag-2-0-a-links-require-discernible-text": { why: 'A screen reader reads the address letter by letter or says only "link".', when: "The page breaks the axe rule \u201Clink-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<a href="/spa" aria-label="Spa"><svg>\u2026</svg></a>', steps: ["Give the link text, or alt text if it is an image.", "Check logos, social icons and linked images."], links: [["axe rule: link-name", "https://dequeuniversity.com/rules/axe/4.10/link-name"]] },
  "accessibility/wcag-2-0-a-links-must-be-distinguishable": { why: "People with weak colour vision don't notice the link among the words around it.", when: "The page breaks the axe rule \u201Clink-in-text-block\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "a { text-decoration: underline }", steps: ["Underline links inside text. Colour alone isn't enough.", "Links in menus don't need the line."], links: [["axe rule: link-in-text-block", "https://dequeuniversity.com/rules/axe/4.10/link-in-text-block"]] },
  "accessibility/wcag-2-0-a-select-element-requires-accessible-name": { why: "People hear the choices but not the question.", when: "The page breaks the axe rule \u201Cselect-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<label for="guests">Guests</label> <select id="guests">', steps: ["Connect a label to the list.", "The first option doesn't replace a label."], links: [["axe rule: select-name", "https://dequeuniversity.com/rules/axe/4.10/select-name"]] },
  "accessibility/wcag-2-0-a-summary-elements-require-discernible-text": { why: "People don't know what will open.", when: "The page breaks the axe rule \u201Csummary-name\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<summary>Is breakfast included?</summary>", steps: ["Give the summary text.", 'Write the question or topic, not "More".'], links: [["axe rule: summary-name", "https://dequeuniversity.com/rules/axe/4.10/summary-name"]] },
  "accessibility/wcag-2-0-a-deprecated-marquee-element-must-not-be-used": { why: "Moving text is hard to read and can't be stopped.", when: "The page breaks the axe rule \u201Cmarquee\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<marquee>Special offer!</marquee>", steps: ["Remove the marquee.", "Show the text without movement."], links: [["axe rule: marquee", "https://dequeuniversity.com/rules/axe/4.10/marquee"]] },
  "accessibility/wcag-2-0-a-interactive-controls-must-not-be-nested": { why: "A screen reader may not announce the inner control, and a click can trigger the wrong one.", when: "The page breaks the axe rule \u201Cnested-interactive\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<a href="/room"><button>Book</button></a>', steps: ["Don't put a link or button inside another one.", "Make the card a plain box and put the link and the button next to each other."], links: [["axe rule: nested-interactive", "https://dequeuniversity.com/rules/axe/4.10/nested-interactive"]] },
  "accessibility/wcag-2-0-a-list-items-must-be-contained-in-list-elements": { why: 'Without its list, the item loses "item 2 of 5", which helps people judge how long a list is.', when: "The page breaks the axe rule \u201Clistitem\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<ul><li>Pool</li></ul>", steps: ["Put li elements inside ul or ol.", "Check templates that build menus and sliders."], links: [["axe rule: listitem", "https://dequeuniversity.com/rules/axe/4.10/listitem"]] },
  "accessibility/wcag-2-0-a-lists-must-only-contain-li-content-elements": { why: "Other elements between the items break the count and the structure.", when: "The page breaks the axe rule \u201Clist\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<ul><div><li>\u2026</li></div></ul> \u2192 <ul><li><div>\u2026</div></li></ul>", steps: ["Put only li elements directly inside ul and ol.", "Put extra boxes inside the li, not around it."], links: [["axe rule: list", "https://dequeuniversity.com/rules/axe/4.10/list"]] },
  "accessibility/wcag-2-0-a-dt-dd-elements-must-be-contained-by-dl": { why: "A term and its description belong together only inside their list.", when: "The page breaks the axe rule \u201Cdlitem\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<dl><dt>Check-in</dt><dd>14:00</dd></dl>", steps: ["Put dt and dd inside dl.", "Use a normal list or paragraphs if there are no pairs."], links: [["axe rule: dlitem", "https://dequeuniversity.com/rules/axe/4.10/dlitem"]] },
  "accessibility/wcag-2-0-a-dl-must-only-have-ordered-dt-dd-groups": { why: "The pairs of term and description can't be read out correctly.", when: "The page breaks the axe rule \u201Cdefinition-list\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<dl><dt>Check-in</dt><dd>14:00</dd></dl>", steps: ["Keep only dt and dd groups, in order, inside dl.", "A div may wrap a pair, nothing else."], links: [["axe rule: definition-list", "https://dequeuniversity.com/rules/axe/4.10/definition-list"]] },
  "accessibility/wcag-2-0-a-blink-elements-deprecated-must-not-be-used": { why: "Blinking text is hard to read and can trigger seizures.", when: "The page breaks the axe rule \u201Cblink\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<blink>Sale</blink>", steps: ["Remove the blink element.", "Use colour or weight to draw attention."], links: [["axe rule: blink", "https://dequeuniversity.com/rules/axe/4.10/blink"]] },
  "accessibility/wcag-2-0-a-th-element-requires-associated-data-cells": { why: "The header belongs to no cells, so it is read out without meaning.", when: "The page breaks the axe rule \u201Cth-has-data-cells\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<tr><th scope="row">Suite</th><td>35 m\xB2</td></tr>', steps: ["Give each header cell data cells, or make it a normal cell.", "Don't use tables for layout."], links: [["axe rule: th-has-data-cells", "https://dequeuniversity.com/rules/axe/4.10/th-has-data-cells"]] },
  "accessibility/wcag-2-0-a-table-header-attr-must-refer-to-cell-in-same-table": { why: "The cell points at a header that doesn't exist in its table.", when: "The page breaks the axe rule \u201Ctd-headers-attr\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<th id="price">Price</th> \u2026 <td headers="price">', steps: ["Make the headers attribute name cells of the same table.", "Simple tables don't need headers, only scope."], links: [["axe rule: td-headers-attr", "https://dequeuniversity.com/rules/axe/4.10/td-headers-attr"]] },
  "accessibility/wcag-2-0-aa-meta-viewport-zoom-scaling-disabled": { why: "People who need larger text can't zoom in.", when: "The page breaks the axe rule \u201Cmeta-viewport\u201D, which checks WCAG 2.0 AA, part of the international accessibility guidelines.", example: "user-scalable=no \u2192 remove it", steps: ["Remove user-scalable=no and any maximum-scale below 2.", "Text has to be able to grow to 200%."], links: [["axe rule: meta-viewport", "https://dequeuniversity.com/rules/axe/4.10/meta-viewport"]] },
  "accessibility/wcag-2-0-aa-lang-attribute-requires-valid-value": { why: "The passage is read with the wrong voice.", when: "The page breaks the axe rule \u201Cvalid-lang\u201D, which checks WCAG 2.0 AA, part of the international accessibility guidelines.", example: '<span lang="fr">Cr\xE8me br\xFBl\xE9e</span>', steps: ["Correct the language code on the element.", "Mark only longer passages in another language."], links: [["axe rule: valid-lang", "https://dequeuniversity.com/rules/axe/4.10/valid-lang"]] },
  "accessibility/wcag-2-0-aa-text-requires-higher-color-contrast-to-background": { why: "Pale text is hard to read in sunlight, on cheap screens and with weak eyesight. It is the most common accessibility problem on the web.", when: "The page breaks the axe rule \u201Ccolor-contrast\u201D, which checks WCAG 2.0 AA, part of the international accessibility guidelines.", example: "#999999 on white is 2.8 to 1 \u2192 #595959 is 7 to 1", steps: ["Darken the text or lighten the background to a contrast of 4.5 to 1, or 3 to 1 for large text.", "Check text on photos and on coloured buttons too."], links: [["axe rule: color-contrast", "https://dequeuniversity.com/rules/axe/4.10/color-contrast"]] },
  "accessibility/wcag-2-0-aaa-text-requires-higher-color-contrast-ratio": { why: "This is the strictest level. It helps people with very weak eyesight and isn't required for most sites.", when: "The page breaks the axe rule \u201Ccolor-contrast-enhanced\u201D, which checks WCAG 2.0 AAA, part of the international accessibility guidelines.", example: "#767676 on white is 4.5 to 1 \u2192 #595959 is 7 to 1", steps: ["For the strictest level, reach a contrast of 7 to 1, or 4.5 to 1 for large text.", "Meet the normal level everywhere first."], links: [["axe rule: color-contrast-enhanced", "https://dequeuniversity.com/rules/axe/4.10/color-contrast-enhanced"]] },
  "accessibility/wcag-2-1-aa-autocomplete-attribute-must-be-used-correctly": { why: "Browsers can't fill in the field, which makes forms harder for people who type slowly.", when: "The page breaks the axe rule \u201Cautocomplete-valid\u201D, which checks WCAG 2.1 AA, part of the international accessibility guidelines.", example: '<input autocomplete="email">', steps: ["Use a valid autocomplete value that fits the field.", "Use tel, given-name and family-name for the other common fields."], links: [["axe rule: autocomplete-valid", "https://dequeuniversity.com/rules/axe/4.10/autocomplete-valid"]] },
  "accessibility/wcag-2-1-aa-inline-text-spacing-must-be-adjustable": { why: "People who need more space between lines or letters can't change it.", when: "The page breaks the axe rule \u201Cavoid-inline-spacing\u201D, which checks WCAG 2.1 AA, part of the international accessibility guidelines.", example: 'style="line-height:1 !important"', steps: ["Don't fix text spacing with !important in inline styles.", "Set spacing in the style sheet without !important."], links: [["axe rule: avoid-inline-spacing", "https://dequeuniversity.com/rules/axe/4.10/avoid-inline-spacing"]] },
  "accessibility/wcag-2-2-aa-touch-targets-require-sufficient-size-spacing": { why: "People with shaky hands, and everyone on a phone, hit the wrong link.", when: "The page breaks the axe rule \u201Ctarget-size\u201D, which checks WCAG 2.2 AA, part of the international accessibility guidelines.", example: ".footer a { padding: 8px 0 }", steps: ["Make tap targets at least 24 by 24 pixels, or leave space around them.", "Aim for 44 pixels for main buttons."], links: [["axe rule: target-size", "https://dequeuniversity.com/rules/axe/4.10/target-size"]] },
  "accessibility/best-practice-skip-link-target-should-exist-be-focusable": { why: "The first link promises to jump to the content and does nothing.", when: "The page breaks the axe rule \u201Cskip-link\u201D, a recommended practice beyond the official guidelines.", example: '<a href="#main"> without id="main"', steps: ["Point the skip link at an element that exists.", "Test it: press Tab once, then Enter."], links: [["axe rule: skip-link", "https://dequeuniversity.com/rules/axe/4.10/skip-link"]] },
  "accessibility/best-practice-all-page-content-must-be-contained-by-landmarks": { why: "Screen reader users jump between landmarks. Content outside them is easily missed.", when: "The page breaks the axe rule \u201Cregion\u201D, a recommended practice beyond the official guidelines.", example: "<header>\u2026</header> <main>\u2026</main> <footer>\u2026</footer>", steps: ["Put all content inside header, nav, main or footer.", "Check cookie notices, chat buttons and pop-ups."], links: [["axe rule: region", "https://dequeuniversity.com/rules/axe/4.10/region"]] },
  "accessibility/best-practice-page-requires-one-main-landmark": { why: "Without it, people can't jump straight to the content.", when: "The page breaks the axe rule \u201Clandmark-one-main\u201D, a recommended practice beyond the official guidelines.", example: "<main>\u2026</main>", steps: ["Wrap the main content in one main element.", "Add it once in the template, around everything between header and footer."], links: [["axe rule: landmark-one-main", "https://dequeuniversity.com/rules/axe/4.10/landmark-one-main"]] },
  "accessibility/best-practice-page-must-not-have-more-than-one-banner-landmark": { why: "Two page headers make it unclear which one belongs to the page.", when: "The page breaks the axe rule \u201Clandmark-no-duplicate-banner\u201D, a recommended practice beyond the official guidelines.", example: "One <header> at the top level", steps: ["Keep one page header.", "A header inside an article or section is fine."], links: [["axe rule: landmark-no-duplicate-banner", "https://dequeuniversity.com/rules/axe/4.10/landmark-no-duplicate-banner"]] },
  "accessibility/best-practice-banner-landmark-must-not-be-in-another-landmark": { why: "The page header is hidden inside another area, so it isn't found where people expect it.", when: "The page breaks the axe rule \u201Clandmark-banner-is-top-level\u201D, a recommended practice beyond the official guidelines.", example: "<header> next to <main>, not inside it", steps: ["Move the page header out of other landmarks.", "Check page builders that wrap everything in one box."], links: [["axe rule: landmark-banner-is-top-level", "https://dequeuniversity.com/rules/axe/4.10/landmark-banner-is-top-level"]] },
  "accessibility/best-practice-page-must-not-have-multiple-contentinfo-landmarks": { why: "Two page footers make it unclear which one belongs to the page.", when: "The page breaks the axe rule \u201Clandmark-no-duplicate-contentinfo\u201D, a recommended practice beyond the official guidelines.", example: "One <footer> at the top level", steps: ["Keep one page footer.", "A footer inside an article or section is fine."], links: [["axe rule: landmark-no-duplicate-contentinfo", "https://dequeuniversity.com/rules/axe/4.10/landmark-no-duplicate-contentinfo"]] },
  "accessibility/best-practice-page-requires-at-most-one-main-landmark": { why: "People who jump to the main content don't know which one is meant.", when: "The page breaks the axe rule \u201Clandmark-no-duplicate-main\u201D, a recommended practice beyond the official guidelines.", example: "One <main> per page", steps: ["Keep one main element.", "Check templates that are put together from several parts."], links: [["axe rule: landmark-no-duplicate-main", "https://dequeuniversity.com/rules/axe/4.10/landmark-no-duplicate-main"]] },
  "accessibility/best-practice-complementary-landmarks-asides-must-be-top-level": { why: "Side content inside another area is harder to find or skip.", when: "The page breaks the axe rule \u201Clandmark-complementary-is-top-level\u201D, a recommended practice beyond the official guidelines.", example: "<main>\u2026</main> <aside>\u2026</aside>", steps: ["Move the aside out of other landmarks.", "Use a section with a heading if it belongs to the text."], links: [["axe rule: landmark-complementary-is-top-level", "https://dequeuniversity.com/rules/axe/4.10/landmark-complementary-is-top-level"]] },
  "accessibility/best-practice-contentinfo-landmark-must-be-top-level-landmark": { why: "The page footer is hidden inside another area.", when: "The page breaks the axe rule \u201Clandmark-contentinfo-is-top-level\u201D, a recommended practice beyond the official guidelines.", example: "<footer> next to <main>, not inside it", steps: ["Move the page footer out of other landmarks.", "Check page builders that wrap everything in one box."], links: [["axe rule: landmark-contentinfo-is-top-level", "https://dequeuniversity.com/rules/axe/4.10/landmark-contentinfo-is-top-level"]] },
  "accessibility/best-practice-main-landmark-must-not-be-in-another-landmark": { why: "The main content is hidden inside another area.", when: "The page breaks the axe rule \u201Clandmark-main-is-top-level\u201D, a recommended practice beyond the official guidelines.", example: "<main> next to <header>, not inside it", steps: ["Move main out of other landmarks.", "Check the outermost boxes of the template."], links: [["axe rule: landmark-main-is-top-level", "https://dequeuniversity.com/rules/axe/4.10/landmark-main-is-top-level"]] },
  "accessibility/best-practice-landmarks-require-unique-role-or-accessible-name": { why: `People hear "navigation, navigation" and don't know which one to choose.`, when: "The page breaks the axe rule \u201Clandmark-unique\u201D, a recommended practice beyond the official guidelines.", example: '<nav aria-label="Main"> <nav aria-label="Footer">', steps: ["Label landmarks of the same kind, such as two navs, with different names.", `Don't add the word "navigation". It is read out anyway.`], links: [["axe rule: landmark-unique", "https://dequeuniversity.com/rules/axe/4.10/landmark-unique"]] },
  "accessibility/best-practice-page-must-contain-h1": { why: "Many people who use a screen reader jump to the H1 first to learn what the page is about.", when: "The page breaks the axe rule \u201Cpage-has-heading-one\u201D, a recommended practice beyond the official guidelines.", example: "<h1>Family Rooms</h1>", steps: ["Add one H1.", 'See also "H1: Missing".'], links: [["axe rule: page-has-heading-one", "https://dequeuniversity.com/rules/axe/4.10/page-has-heading-one"]] },
  "accessibility/best-practice-heading-levels-should-only-increase-by-one": { why: "A skipped level sounds as if something were missing.", when: "The page breaks the axe rule \u201Cheading-order\u201D, a recommended practice beyond the official guidelines.", example: "<h2>Rooms</h2> <h4>Beds</h4> \u2192 <h3>Beds</h3>", steps: ["Don't skip heading levels.", "Choose the level by meaning, not by size."], links: [["axe rule: heading-order", "https://dequeuniversity.com/rules/axe/4.10/heading-order"]] },
  "accessibility/wcag-2-0-a-form-field-must-not-have-multiple-label-elements": { why: "Screen readers read only one of the labels, or both in an odd order.", when: "The page breaks the axe rule \u201Cform-field-multiple-labels\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'Two <label for="email">', steps: ["Give each field one label.", "Join them into one label."], links: [["axe rule: form-field-multiple-labels", "https://dequeuniversity.com/rules/axe/4.10/form-field-multiple-labels"]] },
  "accessibility/wcag-2-0-a-html-lang-xml-lang-value-should-match": { why: "Two languages are given for one page, and software may pick the wrong one.", when: "The page breaks the axe rule \u201Chtml-xml-lang-mismatch\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: '<html lang="en" xml:lang="vi">', steps: ["Use the same language in lang and xml:lang.", "Remove xml:lang. Normal HTML doesn't need it."], links: [["axe rule: html-xml-lang-mismatch", "https://dequeuniversity.com/rules/axe/4.10/html-xml-lang-mismatch"]] },
  "accessibility/best-practice-ensure-elements-marked-presentational-are-ignored": { why: "The element is marked as decoration, but something else makes it count again, so it is announced without meaning.", when: "The page breaks the axe rule \u201Cpresentation-role-conflict\u201D, a recommended practice beyond the official guidelines.", example: '<img alt="" tabindex="0">', steps: ["Remove focus or aria attributes from decorative elements.", "Decide: either it is decoration or it has a name."], links: [["axe rule: presentation-role-conflict", "https://dequeuniversity.com/rules/axe/4.10/presentation-role-conflict"]] },
  "accessibility/best-practice-aria-role-should-be-appropriate-for-element": { why: "The role fights with what the element already is.", when: "The page breaks the axe rule \u201Caria-allowed-role\u201D, a recommended practice beyond the official guidelines.", example: '<a href="/spa" role="button">', steps: ["Use a role that suits the element, or the right element without a role.", "Use a link to go somewhere and a button to do something."], links: [["axe rule: aria-allowed-role", "https://dequeuniversity.com/rules/axe/4.10/aria-allowed-role"]] },
  "accessibility/best-practice-headings-should-not-be-empty": { why: "People who jump between headings land on nothing.", when: "The page breaks the axe rule \u201Cempty-heading\u201D, a recommended practice beyond the official guidelines.", example: "<h2></h2>", steps: ["Give the heading text or remove it.", "Look for headings that only make space, and use CSS for that."], links: [["axe rule: empty-heading", "https://dequeuniversity.com/rules/axe/4.10/empty-heading"]] },
  "accessibility/best-practice-meta-viewport-should-allow-zoom-scale-up-to-500": { why: "People with very weak eyesight need to enlarge up to five times.", when: "The page breaks the axe rule \u201Cmeta-viewport-large\u201D, a recommended practice beyond the official guidelines.", example: "maximum-scale=3 \u2192 remove it", steps: ["Allow zooming up to 500%.", "Leave out maximum-scale altogether."], links: [["axe rule: meta-viewport-large", "https://dequeuniversity.com/rules/axe/4.10/meta-viewport-large"]] },
  "accessibility/best-practice-alt-text-should-not-be-repeated-as-text": { why: "People hear the same words twice.", when: "The page breaks the axe rule \u201Cimage-redundant-alt\u201D, a recommended practice beyond the official guidelines.", example: '<a><img alt="Spa"> Spa</a> \u2192 <img alt=""> Spa', steps: ["Leave alt empty when the text next to the image says the same.", "Applies to icons next to their label."], links: [["axe rule: image-redundant-alt", "https://dequeuniversity.com/rules/axe/4.10/image-redundant-alt"]] },
  "accessibility/best-practice-table-headers-require-discernible-text": { why: "The column has no name when its cells are read out.", when: "The page breaks the axe rule \u201Cempty-table-header\u201D, a recommended practice beyond the official guidelines.", example: "<th></th> \u2192 <th>Price</th>", steps: ["Give header cells text.", "The empty corner cell can be a normal td."], links: [["axe rule: empty-table-header", "https://dequeuniversity.com/rules/axe/4.10/empty-table-header"]] },
  "accessibility/best-practice-table-with-identical-summary-caption-text": { why: "The same sentence is read out twice.", when: "The page breaks the axe rule \u201Ctable-duplicate-name\u201D, a recommended practice beyond the official guidelines.", example: "<caption>Prices 2027</caption>", steps: ["Write a summary that differs from the caption, or drop it.", "Use only the caption. The summary attribute is outdated."], links: [["axe rule: table-duplicate-name", "https://dequeuniversity.com/rules/axe/4.10/table-duplicate-name"]] },
  "accessibility/wcag-2-0-a-deprecated-aria-roles-must-not-be-used": { why: "The role is no longer supported and may stop working.", when: "The page breaks the axe rule \u201Caria-deprecated-role\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: 'role="directory" \u2192 role="list"', steps: ["Replace the outdated role.", "Prefer native elements."], links: [["axe rule: aria-deprecated-role", "https://dequeuniversity.com/rules/axe/4.10/aria-deprecated-role"]] },
  "accessibility/wcag-2-0-a-server-side-image-maps-must-not-be-used": { why: "It only works with a mouse, and nobody can tell where the links are.", when: "The page breaks the axe rule \u201Cserver-side-image-map\u201D, which checks WCAG 2.0 A, part of the international accessibility guidelines.", example: "<img ismap>", steps: ["Use links or a client-side image map.", "Replace it with normal links."], links: [["axe rule: server-side-image-map", "https://dequeuniversity.com/rules/axe/4.10/server-side-image-map"]] },
  "accessibility/wcag-2-0-aaa-delayed-meta-refresh-must-not-be-used": { why: "The page reloads or changes while people are still reading, and a screen reader starts again from the top.", when: "The page breaks the axe rule \u201Cmeta-refresh-no-exceptions\u201D, which checks WCAG 2.0 AAA, part of the international accessibility guidelines.", example: '<meta http-equiv="refresh" content="30">', steps: ["Don't reload or redirect by itself after a delay.", "Offer a button to reload instead."], links: [["axe rule: meta-refresh-no-exceptions", "https://dequeuniversity.com/rules/axe/4.10/meta-refresh-no-exceptions"]] },
  "accessibility/wcag-2-0-aaa-links-with-same-accessible-name": { why: "People who go through a list of links can't tell them apart. This is the strictest level and isn't required for most sites.", when: "The page breaks the axe rule \u201Cidentical-links-same-purpose\u201D, which checks WCAG 2.0 AAA, part of the international accessibility guidelines.", example: 'Three times "Read more" \u2192 "Read more about the spa"', steps: ["Give links that go to different pages different text.", "Or add an aria-label that includes the topic."], links: [["axe rule: identical-links-same-purpose", "https://dequeuniversity.com/rules/axe/4.10/identical-links-same-purpose"]] },
  "analytics/analytics-orphan-urls": { why: "People reach the page from ads, emails, old links or bookmarks, but nobody can find it on the site.", when: "The page has visits in Google Analytics and wasn't found through links. This needs Analytics data.", example: "/landing/winter-offer: 340 visits, no internal links", steps: ["Link to it if it is useful.", "Redirect it if it is out of date.", "Leave ad landing pages alone."], links: [["Google Analytics Help", "https://support.google.com/analytics"]] },
  "analytics/bounce-rate-above-70": { why: "Many visitors leave at once. The page may not answer what they searched for, load slowly, or lack a next step. For a phone number or a recipe, a high rate is normal.", when: "More than 70% of sessions on the page end without an interaction, according to Google Analytics. This needs Analytics data.", example: "/offers: 82% of 1,200 sessions", steps: ["Compare the page with the searches that bring people there.", "Put the answer and one clear next step on the first screen.", "Check speed and layout on a phone."], links: [["Google Analytics Help", "https://support.google.com/analytics"]] },
  "analytics/no-ga-data": { why: "Either nobody visits the page or the tracking code is missing.", when: "A page found in the crawl has no visits in Google Analytics for the period. This needs Analytics data.", example: "/spa/treatments: 0 sessions in 90 days", steps: ["Open the page and check in Realtime that the visit is counted.", "If tracking works, improve, merge or remove the page."], links: [["Google Analytics Help", "https://support.google.com/analytics"]] },
  "analytics/non-indexable-with-ga-data": { why: "People visit a page that search engines can't show. It may deserve to be indexed.", when: "A page with noindex, a block or another canonical has visits in Google Analytics. This needs Analytics data.", example: "/weddings: 260 sessions, noindex", steps: ["Look where the visits come from.", "Make the page indexable if people search for its topic."], links: [["Google Analytics Help", "https://support.google.com/analytics"]] },
  "search-console/page-is-not-mobile-friendly": { why: "Google uses the mobile version for ranking, so problems on phones affect every search.", when: "Google's inspection reports a problem with the page on phones. This needs Search Console data.", example: "Text too small to read", steps: ["Check the viewport tag, text size, width and tap targets.", "Test the page with Lighthouse on the mobile setting."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/search-console-orphan-urls": { why: "The page gets impressions in Google although no page of the site links to it. With links it could do better.", when: "The page has impressions in Search Console and wasn't found through links. This needs Search Console data.", example: "/blog/old-guide: 1,900 impressions, no internal links", steps: ["Link to it from related pages.", "If it is out of date, update it or redirect it to a better one."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/url-is-on-google-but-has-issues": { why: "The page can appear in Google, but without extras such as stars or breadcrumbs.", when: 'URL inspection says "URL is on Google, but has issues". This needs Search Console data.', example: 'Structured data: missing field "price"', steps: ["Open the page in URL inspection and read the details.", "Fix them and ask Google to check again."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/amp-url-is-invalid": { why: "Google shows the normal page instead of the AMP version.", when: "URL inspection reports the AMP version as invalid. This needs Search Console data.", example: 'Disallowed attribute in tag "div"', steps: ["Fix what is listed, or give up AMP and redirect to the normal pages."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/rich-result-is-invalid": { why: "The page can't show the extra it has markup for.", when: "URL inspection reports an invalid rich result. This needs Search Console data.", example: 'Product snippets: either "offers", "review" or "aggregateRating" should be specified', steps: ["Add the missing data.", "Remove markup that doesn't describe the page."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/indexable-url-not-indexed": { why: "The page could appear in Google but doesn't, so it brings no visits from search.", when: "The page is indexable, and URL inspection says it isn't indexed. This needs Search Console data.", example: "Crawled, currently not indexed", steps: ["Read the reason in URL inspection.", '"Discovered": link to the page more prominently.', '"Crawled": make it better or different from similar pages.', '"Duplicate": check the canonical.', "Then request indexing."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/user-declared-canonical-not-selected": { why: "Google thinks another page is the main one, and shows that one instead.", when: "Google's canonical differs from the page's own. This needs Search Console data.", example: "You: /rooms/deluxe\nGoogle: /rooms/superior", steps: ["Compare the two pages. If they are nearly the same, merge them or make them different.", "Make internal links, sitemap, redirects and hreflang all use your choice."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/no-search-analytics-data": { why: "Nobody sees the page in Google. It may be new, not indexed, or about something nobody searches for.", when: "The page has no impressions in Search Console for the period. This needs Search Console data.", example: "/gallery-2: 0 impressions in 90 days", steps: ["Check whether it is indexed.", "If it is, compare its words with what people search for.", "Improve, merge or remove it."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/non-indexable-with-search-analytics-data": { why: "The page still gets impressions although it is set not to be indexed. It will disappear once Google has noticed.", when: "A page with noindex, a block, a redirect or another canonical has impressions in Search Console. This needs Search Console data.", example: "/offers: 3,200 impressions, noindex since last week", steps: ["Remove the noindex or block if it was set by mistake.", "If it was on purpose, make sure another page takes over the searches."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "search-console/url-is-not-on-google": { why: "The page can't bring visits from Google search.", when: 'URL inspection says "URL is not on Google". This needs Search Console data.', example: 'Excluded by "noindex" tag', steps: ["Read the reason: noindex, blocked, redirect, error or not found yet.", "Fix it if the page should rank, and request indexing."], links: [["URL Inspection tool", "https://support.google.com/webmasters/answer/9012289"]] },
  "validation/missing-head-tag": { why: "Browsers add a head by themselves, so the page works. But titles and canonicals can end up in the body when something stands before them.", when: "The HTML has no head tag.", example: "<html><title>Rooms</title>\u2026", steps: ["Add <head> and </head> to the template."], links: [["The head element", "https://html.spec.whatwg.org/multipage/semantics.html#the-head-element"]] },
  "validation/multiple-head-tags": { why: "Search engines read the first head and ignore the tags in the second. It happens when a page is put together from complete HTML files.", when: "The HTML has more than one head tag.", example: "<head>\u2026</head> <body>\u2026 <head>\u2026</head>", steps: ["Find the part that brings its own html, head and body: often an embedded widget, form or email template.", "Insert only its content.", "Move important tags into the first head."], links: [["The head element", "https://html.spec.whatwg.org/multipage/semantics.html#the-head-element"]] },
  "validation/missing-body-tag": { why: "Browsers add it by themselves, so this rarely does harm.", when: "The HTML has no body tag.", example: "<html><head>\u2026</head><p>Welcome", steps: ["Add <body> and </body> to the template."], links: [["The body element", "https://html.spec.whatwg.org/multipage/sections.html#the-body-element"]] },
  "validation/multiple-body-tags": { why: "Browsers merge them, but the result can differ from what was planned, and it points to a page put together from several files.", when: "The HTML has more than one body tag.", example: '<body>\u2026 <body class="widget">\u2026', steps: ["Find the embedded part that brings its own body tag and insert only its content."], links: [["The body element", "https://html.spec.whatwg.org/multipage/sections.html#the-body-element"]] },
  "validation/html-document-over-2mb": { why: "Googlebot reads only the first 2 MB of an HTML file. Content and links after that don't exist for Google.", when: "The HTML is larger than 2 MB without compression.", example: "Images written into the HTML as data:image/png;base64,\u2026", steps: ["Look for images, fonts or data written into the HTML and move them into files.", "Load long lists in parts.", "Move large blocks of CSS and script into files."], links: [["Googlebot and the 15 MB thing (Old Advice)", "https://developers.google.com/search/blog/2022/06/googlebot-15mb"], ["How Googlebot accesses your site", "https://developers.google.com/search/docs/crawling-indexing/googlebot#how-googlebot-accesses-your-site"], ["Inside Googlebot: demystifying crawling, fetching, and the bytes we process", "https://developers.google.com/search/blog/2026/03/crawler-blog-post"]] },
  "validation/resource-over-2mb": { why: "Googlebot reads only the first 2 MB of a file, so a larger script may not run for Google. It also slows the page for everyone.", when: "A script or style file of the site is larger than 2 MB, according to the size the server reports.", example: "/assets/bundle.js, 3.4 MB", steps: ["Split the file by page.", "Remove libraries and maps nobody uses.", "Turn on minifying."], links: [["Googlebot and the 15 MB thing (Old Advice)", "https://developers.google.com/search/blog/2022/06/googlebot-15mb"], ["How Googlebot accesses your site", "https://developers.google.com/search/docs/crawling-indexing/googlebot#how-googlebot-accesses-your-site"], ["Inside Googlebot: demystifying crawling, fetching, and the bytes we process", "https://developers.google.com/search/blog/2026/03/crawler-blog-post"]] },
  "validation/invalid-html-elements-in-head": { why: "Google treats the first element that doesn't belong in the head as its end. Title, canonical, robots or hreflang tags after it can be ignored.", when: "The head contains an element other than title, meta, link, script, style, base, noscript or template, or loose text. Elements inside noscript aren't counted.", example: '<head><img src="pixel.gif"> <link rel="canonical" href="\u2026"></head>', steps: ["Move the element into the body.", "Until then, put title, robots, canonical and hreflang above it.", "Look at tracking codes, because they are the usual cause."], links: [["Use valid HTML to specify page metadata", "https://developers.google.com/search/docs/crawling-indexing/valid-page-metadata"]] },
  "validation/body-element-preceding-html": { why: "The browser starts the body at once, and the real head with all its tags lands inside it, where search engines ignore it.", when: "An element such as a div or p stands before the html tag.", example: "<div>Notice</div><html><head>\u2026", steps: ["Find what prints it: often a server warning, a cookie script or a file saved with extra text.", "Make sure the doctype and the html tag come first."], links: [["The Body Element", "https://www.w3.org/TR/2011/WD-html5-author-20110809/the-body-element.html#the-body-element"]] },
  "validation/head-not-first-in-html-element": { why: "What comes before it can end the head early.", when: "Another element stands between the html tag and the head tag.", example: '<html><meta charset="utf-8"><head>\u2026', steps: ["Move the element into the head or the body."], links: [["The head element", "https://www.w3.org/TR/2011/WD-html5-author-20110809/the-head-element.html#the-head-element"]] },
  "validation/high-carbon-rating": { why: "A heavy page uses more electricity in data centres, networks and phones, and it is slow for the same reason.", when: "Loading the page in a browser transfers more than about 2.4 MB, an F on the digital carbon scale.", example: "7.8 MB on the first visit", steps: ["Compress images and video, because they are usually the largest part.", "Remove scripts and fonts nobody needs.", "Turn on caching."], links: [["Introducing Digital Carbon Ratings", "https://sustainablewebdesign.org/digital-carbon-ratings/"]] },
  "ai-search/ai-crawlers-blocked": { why: "These crawlers fetch pages when someone asks an AI assistant. If they are kept out, the assistant answers from other sources, often booking sites or competitors.", when: "robots.txt keeps OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot or Google-Extended from the start page. Crawlers that only collect training data aren't counted.", example: "User-agent: OAI-SearchBot\nDisallow: /", steps: ["Decide which assistants may quote the site.", "Remove the block for those.", "Check the CDN as well: some have a switch that blocks AI bots, separately from robots.txt."], links: [["OpenAI crawlers", "https://developers.openai.com/api/docs/bots"], ["Overview of Google crawlers", "https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers"]] },
  "ai-search/llms-txt-missing": { why: "llms.txt is a short list of a site's main pages for AI assistants. No large assistant has said that it uses it, so treat it as a cheap extra, not as a fix.", when: "There is no text file at /llms.txt.", example: "# Lake Hotel\n> Family hotel at Tuyen Lam Lake, Dalat\n## Rooms\n- [Deluxe](https://example.com/rooms/deluxe): 35 m\xB2, lake view", steps: ["Write one line about the business and one for each main page.", "Update it when pages change."], links: [["OpenAI crawlers", "https://developers.openai.com/api/docs/bots"], ["Overview of Google crawlers", "https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers"]] },
  "sitemaps/xml-sitemap-missing": { why: "Search engines find pages through links, but a sitemap helps them notice new and changed ones, and Search Console then shows which of them are indexed.", when: "robots.txt names no sitemap, and none answers at /sitemap.xml, /sitemap_index.xml or /wp-sitemap.xml.", example: "Sitemap: https://example.com/sitemap.xml", steps: ["Switch it on in the CMS or an SEO plugin.", "Name it in robots.txt.", "Submit it in Search Console."], links: [["Learn about sitemaps", "https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview"]] },
  "social/open-graph-missing": { why: "When someone shares the page in a chat or on Facebook, it appears without a picture and with a title chosen by chance.", when: "An indexable page has neither og:title nor og:image.", example: '<meta property="og:image" content="https://example.com/pool.jpg">', steps: ["Add og:title, og:description and og:image to the template.", "Use an image of 1,200 by 630 pixels.", "Test it with Facebook's Sharing Debugger."], links: [["The Open Graph protocol", "https://ogp.me/"]] }
};

// src/lib/audit/guide.ts
var all = guide_default;
var guideOf = (id) => all[id];

// src/lib/siteSection.ts
function sectionOf(website) {
  const address = /^https?:\/\//i.test(website.trim()) ? website.trim() : `https://${website.trim()}`;
  const path2 = (URL.canParse(address) ? new URL(address).pathname : "").replace(/\/+$/, "");
  return /^\/([a-z]{2}([-_][a-z]{2})?|home|index(\.\w+)?|(default|home)\.\w+)$/i.test(path2) ? "" : path2;
}

// node_modules/entities/dist/decode-codepoint.js
var c1 = [
  8364,
  0,
  8218,
  402,
  8222,
  8230,
  8224,
  8225,
  710,
  8240,
  352,
  8249,
  338,
  0,
  381,
  0,
  0,
  8216,
  8217,
  8220,
  8221,
  8226,
  8211,
  8212,
  732,
  8482,
  353,
  8250,
  339,
  0,
  382,
  376
];
function isInvalidCodePoint(codePoint) {
  return codePoint === 0 || codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111;
}
function replaceCodePoint(codePoint) {
  if (isInvalidCodePoint(codePoint)) {
    return 65533;
  }
  if (codePoint >= 128 && codePoint <= 159) {
    return c1[codePoint - 128] || codePoint;
  }
  return codePoint;
}
function replaceCodePointXML(codePoint) {
  return isInvalidCodePoint(codePoint) ? 65533 : codePoint;
}

// node_modules/entities/dist/internal/decode-shared.js
var BASE91_INVERSE = /* @__PURE__ */ (() => {
  const table = new Uint8Array(127);
  let code = 0;
  for (let char = 33; char <= 126; char++) {
    if (char !== 34 && char !== 36 && char !== 92) {
      table[char] = code++;
    }
  }
  return table;
})();
function decodeTrieDict(input, resultLength, atomCount, dict1AtomCount, ngramCount, dictSize) {
  const base = 91;
  const inputLength = input.length;
  const twoCharBias = dictSize * (base - 1);
  let pos = 0;
  const readSlotCode = () => {
    const c12 = BASE91_INVERSE[input.charCodeAt(pos++)];
    return c12 < dictSize ? c12 : c12 * base - twoCharBias + BASE91_INVERSE[input.charCodeAt(pos++)];
  };
  const dict2AtomCount = atomCount - dict1AtomCount;
  const slotCount = atomCount + ngramCount;
  const single = new Int32Array(slotCount);
  single.fill(-1, dict1AtomCount, dictSize);
  single.fill(-1, dictSize + dict2AtomCount, slotCount);
  const start = new Int32Array(slotCount);
  const length = new Int32Array(slotCount);
  function decodeDelta(count2, off) {
    let previous = 0;
    let slot = off;
    const end = off + count2;
    while (slot < end) {
      const code = BASE91_INVERSE[input.charCodeAt(pos++)];
      if (code < 89) {
        previous += code;
        single[slot++] = previous;
      } else if (code === 89) {
        let runLength = BASE91_INVERSE[input.charCodeAt(pos++)] + 2;
        while (runLength--)
          single[slot++] = ++previous;
      } else {
        const next = BASE91_INVERSE[input.charCodeAt(pos++)];
        previous += 89 + // eslint-disable-next-line unicorn/prefer-minimal-ternary -- branches read a different number of side-effecting input bytes
        (next < 90 ? next * base + BASE91_INVERSE[input.charCodeAt(pos++)] : BASE91_INVERSE[input.charCodeAt(pos++)] * 8281 + BASE91_INVERSE[input.charCodeAt(pos++)] * base + BASE91_INVERSE[input.charCodeAt(pos++)]);
        single[slot++] = previous;
      }
    }
  }
  decodeDelta(dict1AtomCount, 0);
  decodeDelta(dict2AtomCount, dictSize);
  const references = new Int32Array(ngramCount * 2);
  let poolSize = 0;
  let ngramIndex = 0;
  function readNgramReferences(count2, startSlot) {
    for (let index = 0; index < count2; index++) {
      const slot = startSlot + index;
      const a = readSlotCode();
      const b = readSlotCode();
      references[ngramIndex * 2] = a;
      references[ngramIndex * 2 + 1] = b;
      ngramIndex += 1;
      start[slot] = poolSize;
      const entryLength = (single[a] < 0 ? length[a] : 1) + (single[b] < 0 ? length[b] : 1);
      length[slot] = entryLength;
      poolSize += entryLength;
    }
  }
  readNgramReferences(ngramCount - dictSize + dict1AtomCount, dictSize + dict2AtomCount);
  readNgramReferences(dictSize - dict1AtomCount, dict1AtomCount);
  const pool = new Uint16Array(poolSize);
  let write = 0;
  for (let index = 0; index < ngramIndex; index++) {
    for (let half = 0; half < 2; half++) {
      const source = references[index * 2 + half];
      const value = single[source];
      if (value < 0) {
        let read = start[source];
        const readEnd = read + length[source];
        while (read < readEnd)
          pool[write++] = pool[read++];
      } else {
        pool[write++] = value;
      }
    }
  }
  const out = new Uint16Array(resultLength);
  let outIndex = 0;
  while (pos < inputLength) {
    let slot = BASE91_INVERSE[input.charCodeAt(pos++)];
    if (slot >= dictSize) {
      slot = slot * base - twoCharBias + BASE91_INVERSE[input.charCodeAt(pos++)];
    }
    const value = single[slot];
    if (value < 0) {
      let read = start[slot];
      const readEnd = read + length[slot];
      while (read < readEnd)
        out[outIndex++] = pool[read++];
    } else {
      out[outIndex++] = value;
    }
  }
  return out;
}

// node_modules/entities/dist/generated/decode-data-html.js
var htmlDecodeTree = /* @__PURE__ */ decodeTrieDict("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P", 13494, 2713, 49, 25, 61);

// node_modules/entities/dist/generated/decode-data-xml.js
var xmlDecodeTree = /* @__PURE__ */ new Uint16Array([
  512,
  26465,
  29036,
  7,
  0,
  2,
  4,
  116,
  24638,
  116,
  24636,
  8693,
  29807,
  24610,
  621,
  1,
  0,
  0,
  3,
  112,
  24614,
  111,
  115,
  24615
]);

// node_modules/entities/dist/internal/bin-trie-flags.js
var BinTrieFlags;
(function(BinTrieFlags2) {
  BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags2[BinTrieFlags2["FLAG13"] = 8192] = "FLAG13";
  BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 8064] = "BRANCH_LENGTH";
  BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
  BinTrieFlags2[BinTrieFlags2["VALUE_MASK"] = 8191] = "VALUE_MASK";
})(BinTrieFlags || (BinTrieFlags = {}));

// node_modules/entities/dist/decode.js
var CharCodes;
(function(CharCodes3) {
  CharCodes3[CharCodes3["AMP"] = 38] = "AMP";
  CharCodes3[CharCodes3["NUM"] = 35] = "NUM";
  CharCodes3[CharCodes3["SEMI"] = 59] = "SEMI";
  CharCodes3[CharCodes3["EQUALS"] = 61] = "EQUALS";
  CharCodes3[CharCodes3["ZERO"] = 48] = "ZERO";
  CharCodes3[CharCodes3["NINE"] = 57] = "NINE";
  CharCodes3[CharCodes3["LOWER_A"] = 97] = "LOWER_A";
  CharCodes3[CharCodes3["LOWER_X"] = 120] = "LOWER_X";
})(CharCodes || (CharCodes = {}));
var TO_LOWER_BIT = 32;
function isNumber(code) {
  return code - CharCodes.ZERO >>> 0 <= 9;
}
function isHexadecimalCharacter(code) {
  return (code | TO_LOWER_BIT) - CharCodes.LOWER_A >>> 0 <= 5;
}
function isAlpha(code) {
  return (code | TO_LOWER_BIT) - CharCodes.LOWER_A >>> 0 <= 25;
}
function isEntityInAttributeInvalidEnd(code) {
  return code === CharCodes.EQUALS || isAlpha(code) || isNumber(code);
}
var EntityDecoderState;
(function(EntityDecoderState2) {
  EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState || (EntityDecoderState = {}));
var DecodingMode;
(function(DecodingMode2) {
  DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
  DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
  DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
var EntityDecoder = class {
  decodeTree;
  emitCodePoint;
  errors;
  /** The current state of the decoder. */
  state = EntityDecoderState.EntityStart;
  /** Characters that were consumed while parsing an entity. */
  consumed = 1;
  /**
   * The result of the entity.
   *
   * For named entities: the trie index of the best legacy match so far
   * (0 = none). For numeric entities: the accumulated code point.
   */
  result = 0;
  /** The current index in the decode tree. */
  treeIndex = 0;
  /**
   * Characters consumed since the last recorded legacy match, plus one.
   * Invariant at the top of the `stateNamedEntity` loop: `excess` equals
   * the number of unrecorded consumed characters + 1.
   */
  // biome-ignore lint/correctness/noUnusedPrivateClassMembers: False positive (read via destructuring)
  excess = 1;
  /** The mode in which the decoder is operating. */
  decodeMode = DecodingMode.Strict;
  /** The number of characters that have been consumed in the current run. */
  // biome-ignore lint/correctness/noUnusedPrivateClassMembers: False positive
  runConsumed = 0;
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
  }
  /**
   * Resets the instance to make it reusable.
   * @param decodeMode Entity decoding mode to use.
   */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
    this.runConsumed = 0;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the non-streaming `decodeWithTrie`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(input, offset) {
    switch (this.state) {
      case EntityDecoderState.EntityStart: {
        if (input.charCodeAt(offset) === CharCodes.NUM) {
          this.state = EntityDecoderState.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(input, offset + 1);
        }
        this.state = EntityDecoderState.NamedEntity;
        return this.stateNamedEntity(input, offset);
      }
      case EntityDecoderState.NumericStart: {
        return this.stateNumericStart(input, offset);
      }
      case EntityDecoderState.NumericDecimal: {
        return this.stateNumericDecimal(input, offset);
      }
      case EntityDecoderState.NumericHex: {
        return this.stateNumericHex(input, offset);
      }
      default: {
        return this.stateNamedEntity(input, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  // eslint-disable-next-line unicorn/consistent-class-member-order
  stateNumericStart(input, offset) {
    if (offset >= input.length) {
      return -1;
    }
    if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
      this.state = EntityDecoderState.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(input, offset + 1);
    }
    this.state = EntityDecoderState.NumericDecimal;
    return this.stateNumericDecimal(input, offset);
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML
   * spec. Digit parsing matches the hex loop in `parseNumericEntity`.
   * The accumulated value is preserved for numeric validation callbacks.
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(input, offset) {
    const inputLength = input.length;
    let { result } = this;
    let { consumed } = this;
    while (offset < inputLength) {
      const char = input.charCodeAt(offset);
      if (isNumber(char) || isHexadecimalCharacter(char)) {
        const digit = char <= CharCodes.NINE ? char - CharCodes.ZERO : (char | TO_LOWER_BIT) - CharCodes.LOWER_A + 10;
        result = result * 16 + digit;
        consumed += 1;
        offset += 1;
      } else {
        this.result = result;
        this.consumed = consumed;
        return this.emitNumericEntity(char, 3);
      }
    }
    this.result = result;
    this.consumed = consumed;
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML
   * spec. Digit parsing matches the decimal loop in `parseNumericEntity`.
   * The accumulated value is preserved for numeric validation callbacks.
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(input, offset) {
    const inputLength = input.length;
    let { result } = this;
    let { consumed } = this;
    while (offset < inputLength) {
      const digit = input.charCodeAt(offset) - CharCodes.ZERO;
      if (digit >>> 0 > 9) {
        this.result = result;
        this.consumed = consumed;
        return this.emitNumericEntity(digit + CharCodes.ZERO, 2);
      }
      result = result * 10 + digit;
      consumed += 1;
      offset += 1;
    }
    this.result = result;
    this.consumed = consumed;
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    if (this.consumed <= expectedLength) {
      this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode.Strict) {
      return 0;
    }
    this.emitCodePoint((this.decodeTree === xmlDecodeTree ? replaceCodePointXML : replaceCodePoint)(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Flush locally-tracked walk state back to the fields, then emit the
   * recorded legacy match or reject (cold path — at most once per
   * entity). Called after failed navigation (leaf node, branch miss, or
   * compact-run mismatch). In attribute mode, reject if no legacy was
   * recorded at the current node, if we descended past it, or if the
   * pending input character is an invalid attribute terminator.
   * @param consumed Locally-tracked consumed count.
   * @param excess Locally-tracked excess count.
   * @param char Pending input character (may be the mismatching char).
   * @param valueLength Value length at the current trie node.
   */
  flushAndEmitLegacyOrReject(consumed, excess, char, valueLength) {
    this.consumed = consumed;
    this.excess = excess;
    return this.result === 0 || this.decodeMode === DecodingMode.Attribute && (valueLength === 0 || excess > 1 || isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(input, offset) {
    const { decodeTree } = this;
    const inputLength = input.length;
    const isStrict = this.decodeMode === DecodingMode.Strict;
    let { treeIndex } = this;
    let { excess } = this;
    let { consumed } = this;
    let current = decodeTree[treeIndex];
    while (offset < inputLength) {
      while ((current & (BinTrieFlags.VALUE_LENGTH | BinTrieFlags.FLAG13)) === 0 && (current & BinTrieFlags.JUMP_TABLE) !== 0) {
        const char2 = input.charCodeAt(offset);
        const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
        const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
        if (branchCount === 0) {
          if (char2 !== jumpOffset) {
            return this.flushAndEmitLegacyOrReject(consumed, excess, char2, 0);
          }
          treeIndex += 1;
        } else {
          const slot = char2 - jumpOffset;
          if (slot >>> 0 >= branchCount) {
            return this.flushAndEmitLegacyOrReject(consumed, excess, char2, 0);
          }
          const stored = decodeTree[treeIndex + 1 + slot];
          if (stored === 0) {
            return this.flushAndEmitLegacyOrReject(consumed, excess, char2, 0);
          }
          treeIndex = treeIndex + branchCount + stored & 65535;
        }
        current = decodeTree[treeIndex];
        offset += 1;
        excess += 1;
        if (offset >= inputLength)
          break;
      }
      if (offset >= inputLength)
        break;
      if ((current & (BinTrieFlags.VALUE_LENGTH | BinTrieFlags.FLAG13)) === BinTrieFlags.FLAG13) {
        const runLength = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
        let { runConsumed } = this;
        if (runConsumed === 0) {
          const char2 = input.charCodeAt(offset);
          if (char2 !== (current & BinTrieFlags.JUMP_TABLE)) {
            return this.flushAndEmitLegacyOrReject(consumed, excess, char2, 0);
          }
          offset += 1;
          excess += 1;
          runConsumed = 1;
        }
        while (runConsumed < runLength) {
          if (offset >= inputLength) {
            this.treeIndex = treeIndex;
            this.excess = excess;
            this.consumed = consumed;
            this.runConsumed = runConsumed;
            return -1;
          }
          const charIndexInPacked = runConsumed - 1;
          const packedWord = decodeTree[treeIndex + 1 + (charIndexInPacked >> 1)];
          const expectedChar = packedWord >> ((charIndexInPacked & 1) << 3) & 255;
          const char2 = input.charCodeAt(offset);
          if (char2 !== expectedChar) {
            this.runConsumed = 0;
            return this.flushAndEmitLegacyOrReject(consumed, excess, char2, 0);
          }
          offset += 1;
          excess += 1;
          runConsumed += 1;
        }
        this.runConsumed = 0;
        treeIndex += 1 + (runLength >> 1);
        current = decodeTree[treeIndex];
        continue;
      }
      const valueLength = current >>> 14;
      const char = input.charCodeAt(offset);
      if (valueLength !== 0) {
        if (!isStrict && (current & BinTrieFlags.FLAG13) === 0) {
          this.result = treeIndex;
          consumed += excess - 1;
          excess = 1;
        }
        if (char === CharCodes.SEMI) {
          return this.emitNamedEntityData(treeIndex, valueLength, consumed + excess);
        }
        if (valueLength === 1) {
          return this.flushAndEmitLegacyOrReject(consumed, excess, char, valueLength);
        }
      }
      const next = determineBranch(decodeTree, current, treeIndex + (valueLength || 1), char);
      if (next < 0) {
        return this.flushAndEmitLegacyOrReject(consumed, excess, char, valueLength);
      }
      treeIndex = next;
      current = decodeTree[treeIndex];
      offset += 1;
      excess += 1;
    }
    if (!isStrict && current >>> 14 !== 0 && (current & BinTrieFlags.FLAG13) === 0) {
      this.result = treeIndex;
      consumed += excess - 1;
      excess = 1;
    }
    this.treeIndex = treeIndex;
    this.excess = excess;
    this.consumed = consumed;
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    const { result, decodeTree } = this;
    const valueLength = decodeTree[result] >>> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    this.errors?.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   * @param result The index of the entity in the decode tree.
   * @param valueLength Encoded value length (header plus any value words).
   * @param consumed The number of characters consumed.
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & BinTrieFlags.VALUE_MASK : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   * @returns The number of characters consumed.
   */
  end() {
    switch (this.state) {
      case EntityDecoderState.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      // Otherwise, emit a numeric entity if we have one.
      case EntityDecoderState.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState.NumericStart: {
        this.errors?.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      default: {
        return 0;
      }
    }
  }
};
function determineBranch(decodeTree, current, nodeIndex, char) {
  const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
  if (jumpOffset) {
    if (branchCount === 0) {
      return char === jumpOffset ? nodeIndex : -1;
    }
    const slot = char - jumpOffset;
    if (slot >>> 0 >= branchCount)
      return -1;
    const stored = decodeTree[nodeIndex + slot];
    return stored === 0 ? -1 : nodeIndex + branchCount + stored - 1 & 65535;
  }
  if (branchCount === 0)
    return -1;
  const packedKeySlots = branchCount + 1 >> 1;
  const branchEnd = nodeIndex + packedKeySlots + branchCount;
  for (let index = 0; index < branchCount; index++) {
    const packed = decodeTree[nodeIndex + (index >> 1)];
    const key = packed >> ((index & 1) << 3) & 255;
    if (key === char) {
      const pointerIndex = nodeIndex + packedKeySlots + index;
      return branchEnd + decodeTree[pointerIndex] & 65535;
    }
    if (key > char)
      return -1;
  }
  return -1;
}

// node_modules/htmlparser2/dist/Tokenizer.js
var CharCodes2;
(function(CharCodes3) {
  CharCodes3[CharCodes3["Tab"] = 9] = "Tab";
  CharCodes3[CharCodes3["NewLine"] = 10] = "NewLine";
  CharCodes3[CharCodes3["FormFeed"] = 12] = "FormFeed";
  CharCodes3[CharCodes3["CarriageReturn"] = 13] = "CarriageReturn";
  CharCodes3[CharCodes3["Space"] = 32] = "Space";
  CharCodes3[CharCodes3["ExclamationMark"] = 33] = "ExclamationMark";
  CharCodes3[CharCodes3["Number"] = 35] = "Number";
  CharCodes3[CharCodes3["Amp"] = 38] = "Amp";
  CharCodes3[CharCodes3["SingleQuote"] = 39] = "SingleQuote";
  CharCodes3[CharCodes3["DoubleQuote"] = 34] = "DoubleQuote";
  CharCodes3[CharCodes3["Dash"] = 45] = "Dash";
  CharCodes3[CharCodes3["Slash"] = 47] = "Slash";
  CharCodes3[CharCodes3["Zero"] = 48] = "Zero";
  CharCodes3[CharCodes3["Nine"] = 57] = "Nine";
  CharCodes3[CharCodes3["Semi"] = 59] = "Semi";
  CharCodes3[CharCodes3["Lt"] = 60] = "Lt";
  CharCodes3[CharCodes3["Eq"] = 61] = "Eq";
  CharCodes3[CharCodes3["Gt"] = 62] = "Gt";
  CharCodes3[CharCodes3["Questionmark"] = 63] = "Questionmark";
  CharCodes3[CharCodes3["UpperA"] = 65] = "UpperA";
  CharCodes3[CharCodes3["LowerA"] = 97] = "LowerA";
  CharCodes3[CharCodes3["UpperF"] = 70] = "UpperF";
  CharCodes3[CharCodes3["LowerF"] = 102] = "LowerF";
  CharCodes3[CharCodes3["UpperZ"] = 90] = "UpperZ";
  CharCodes3[CharCodes3["LowerZ"] = 122] = "LowerZ";
  CharCodes3[CharCodes3["LowerX"] = 120] = "LowerX";
  CharCodes3[CharCodes3["OpeningSquareBracket"] = 91] = "OpeningSquareBracket";
})(CharCodes2 || (CharCodes2 = {}));
var State;
(function(State2) {
  State2[State2["Text"] = 1] = "Text";
  State2[State2["BeforeTagName"] = 2] = "BeforeTagName";
  State2[State2["InTagName"] = 3] = "InTagName";
  State2[State2["InSelfClosingTag"] = 4] = "InSelfClosingTag";
  State2[State2["BeforeClosingTagName"] = 5] = "BeforeClosingTagName";
  State2[State2["InClosingTagName"] = 6] = "InClosingTagName";
  State2[State2["AfterClosingTagName"] = 7] = "AfterClosingTagName";
  State2[State2["BeforeAttributeName"] = 8] = "BeforeAttributeName";
  State2[State2["InAttributeName"] = 9] = "InAttributeName";
  State2[State2["AfterAttributeName"] = 10] = "AfterAttributeName";
  State2[State2["BeforeAttributeValue"] = 11] = "BeforeAttributeValue";
  State2[State2["InAttributeValueDq"] = 12] = "InAttributeValueDq";
  State2[State2["InAttributeValueSq"] = 13] = "InAttributeValueSq";
  State2[State2["InAttributeValueNq"] = 14] = "InAttributeValueNq";
  State2[State2["BeforeDeclaration"] = 15] = "BeforeDeclaration";
  State2[State2["InDeclaration"] = 16] = "InDeclaration";
  State2[State2["InProcessingInstruction"] = 17] = "InProcessingInstruction";
  State2[State2["BeforeComment"] = 18] = "BeforeComment";
  State2[State2["CDATASequence"] = 19] = "CDATASequence";
  State2[State2["DeclarationSequence"] = 20] = "DeclarationSequence";
  State2[State2["InSpecialComment"] = 21] = "InSpecialComment";
  State2[State2["InCommentLike"] = 22] = "InCommentLike";
  State2[State2["SpecialStartSequence"] = 23] = "SpecialStartSequence";
  State2[State2["InSpecialTag"] = 24] = "InSpecialTag";
  State2[State2["InPlainText"] = 25] = "InPlainText";
  State2[State2["InEntity"] = 26] = "InEntity";
})(State || (State = {}));
function isWhitespace(c) {
  return c === CharCodes2.Space || c === CharCodes2.NewLine || c === CharCodes2.Tab || c === CharCodes2.FormFeed || c === CharCodes2.CarriageReturn;
}
function isEndOfTagSection(c) {
  return c === CharCodes2.Slash || c === CharCodes2.Gt || isWhitespace(c);
}
function isASCIIAlpha(c) {
  return c >= CharCodes2.LowerA && c <= CharCodes2.LowerZ || c >= CharCodes2.UpperA && c <= CharCodes2.UpperZ;
}
var QuoteType;
(function(QuoteType2) {
  QuoteType2[QuoteType2["NoValue"] = 0] = "NoValue";
  QuoteType2[QuoteType2["Unquoted"] = 1] = "Unquoted";
  QuoteType2[QuoteType2["Single"] = 2] = "Single";
  QuoteType2[QuoteType2["Double"] = 3] = "Double";
})(QuoteType || (QuoteType = {}));
var Sequences = {
  Empty: new Uint8Array(0),
  Cdata: new Uint8Array([67, 68, 65, 84, 65, 91]),
  // CDATA[
  CdataEnd: new Uint8Array([93, 93, 62]),
  // ]]>
  CommentEnd: new Uint8Array([45, 45, 33, 62]),
  // `--!>`
  Doctype: new Uint8Array([100, 111, 99, 116, 121, 112, 101]),
  // `doctype`
  IframeEnd: new Uint8Array([60, 47, 105, 102, 114, 97, 109, 101]),
  // `</iframe`
  NoembedEnd: new Uint8Array([
    60,
    47,
    110,
    111,
    101,
    109,
    98,
    101,
    100
  ]),
  // `</noembed`
  NoframesEnd: new Uint8Array([
    60,
    47,
    110,
    111,
    102,
    114,
    97,
    109,
    101,
    115
  ]),
  // `</noframes`
  Plaintext: new Uint8Array([
    60,
    47,
    112,
    108,
    97,
    105,
    110,
    116,
    101,
    120,
    116
  ]),
  // `</plaintext`
  ScriptEnd: new Uint8Array([60, 47, 115, 99, 114, 105, 112, 116]),
  // `</script`
  StyleEnd: new Uint8Array([60, 47, 115, 116, 121, 108, 101]),
  // `</style`
  TitleEnd: new Uint8Array([60, 47, 116, 105, 116, 108, 101]),
  // `</title`
  TextareaEnd: new Uint8Array([
    60,
    47,
    116,
    101,
    120,
    116,
    97,
    114,
    101,
    97
  ]),
  // `</textarea`
  XmpEnd: new Uint8Array([60, 47, 120, 109, 112])
  // `</xmp`
};
var specialStartSequences = /* @__PURE__ */ new Map([
  [Sequences.IframeEnd[2], Sequences.IframeEnd],
  [Sequences.NoembedEnd[2], Sequences.NoembedEnd],
  [Sequences.Plaintext[2], Sequences.Plaintext],
  [Sequences.ScriptEnd[2], Sequences.ScriptEnd],
  [Sequences.TitleEnd[2], Sequences.TitleEnd],
  [Sequences.XmpEnd[2], Sequences.XmpEnd]
]);
var Tokenizer = class {
  cbs;
  /** The current state the tokenizer is in. */
  state = State.Text;
  /** The read buffer. */
  buffer = "";
  /** The beginning of the section that is currently being read. */
  sectionStart = 0;
  /** The index within the buffer that we are currently looking at. */
  index = 0;
  /** The start of the last entity. */
  entityStart = 0;
  /** Some behavior, eg. when decoding entities, is done while we are in another state. This keeps track of the other state type. */
  baseState = State.Text;
  /** For special parsing behavior inside of script and style tags. */
  isSpecial = false;
  /** Indicates whether the tokenizer has been paused. */
  running = true;
  /** The offset of the current buffer. */
  offset = 0;
  xmlMode;
  decodeEntities;
  recognizeSelfClosing;
  entityDecoder;
  constructor({ xmlMode = false, decodeEntities = true, recognizeSelfClosing = xmlMode }, cbs) {
    this.cbs = cbs;
    this.xmlMode = xmlMode;
    this.decodeEntities = decodeEntities;
    this.recognizeSelfClosing = recognizeSelfClosing;
    this.entityDecoder = new EntityDecoder(xmlMode ? xmlDecodeTree : htmlDecodeTree, (cp, consumed) => this.emitCodePoint(cp, consumed));
  }
  reset() {
    this.state = State.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.baseState = State.Text;
    this.isSpecial = false;
    this.currentSequence = Sequences.Empty;
    this.sequenceIndex = 0;
    this.running = true;
    this.offset = 0;
  }
  write(chunk) {
    this.offset += this.buffer.length;
    this.buffer = chunk;
    this.parse();
  }
  end() {
    if (this.running)
      this.finish();
  }
  pause() {
    this.running = false;
  }
  resume() {
    this.running = true;
    if (this.index < this.buffer.length + this.offset) {
      this.parse();
    }
  }
  stateText(c) {
    if (c === CharCodes2.Lt || !this.decodeEntities && this.fastForwardTo(CharCodes2.Lt)) {
      if (this.index > this.sectionStart) {
        this.cbs.ontext(this.sectionStart, this.index);
      }
      this.state = State.BeforeTagName;
      this.sectionStart = this.index;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  currentSequence = Sequences.Empty;
  sequenceIndex = 0;
  enterTagBody() {
    if (this.currentSequence === Sequences.Plaintext) {
      this.currentSequence = Sequences.Empty;
      this.state = State.InPlainText;
    } else if (this.isSpecial) {
      this.state = State.InSpecialTag;
      this.sequenceIndex = 0;
    } else {
      this.state = State.Text;
    }
  }
  /**
   * Match the opening tag name against an HTML text-only tag sequence.
   *
   * Some tags share an initial prefix (`script`/`style`, `title`/`textarea`,
   * `noembed`/`noframes`), so we may switch to an alternate sequence at the
   * first distinguishing byte.  On a successful full match we fall back to
   * the normal tag-name state; a later `>` will enter raw-text, RCDATA, or
   * plaintext mode based on `currentSequence` / `isSpecial`.
   * @param c Current character code point.
   */
  stateSpecialStartSequence(c) {
    const lower = c | 32;
    if (this.sequenceIndex < this.currentSequence.length) {
      if (lower === this.currentSequence[this.sequenceIndex]) {
        this.sequenceIndex++;
        return;
      }
      if (this.sequenceIndex === 3) {
        if (this.currentSequence === Sequences.ScriptEnd && lower === Sequences.StyleEnd[3]) {
          this.currentSequence = Sequences.StyleEnd;
          this.sequenceIndex = 4;
          return;
        }
        if (this.currentSequence === Sequences.TitleEnd && lower === Sequences.TextareaEnd[3]) {
          this.currentSequence = Sequences.TextareaEnd;
          this.sequenceIndex = 4;
          return;
        }
      } else if (this.sequenceIndex === 4 && this.currentSequence === Sequences.NoembedEnd && lower === Sequences.NoframesEnd[4]) {
        this.currentSequence = Sequences.NoframesEnd;
        this.sequenceIndex = 5;
        return;
      }
    } else if (isEndOfTagSection(c)) {
      this.sequenceIndex = 0;
      this.state = State.InTagName;
      this.stateInTagName(c);
      return;
    }
    this.isSpecial = false;
    this.currentSequence = Sequences.Empty;
    this.sequenceIndex = 0;
    this.state = State.InTagName;
    this.stateInTagName(c);
  }
  stateCDATASequence(c) {
    if (c === Sequences.Cdata[this.sequenceIndex]) {
      if (++this.sequenceIndex === Sequences.Cdata.length) {
        this.state = State.InCommentLike;
        this.currentSequence = Sequences.CdataEnd;
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
      }
    } else {
      this.sequenceIndex = 0;
      if (this.xmlMode) {
        this.state = State.InDeclaration;
        this.stateInDeclaration(c);
      } else {
        this.state = State.InSpecialComment;
        this.stateInSpecialComment(c);
      }
    }
  }
  /**
   * When we wait for one specific character, we can speed things up
   * by skipping through the buffer until we find it.
   * @param c Current character code point.
   * @returns Whether the character was found.
   */
  fastForwardTo(c) {
    while (++this.index < this.buffer.length + this.offset) {
      if (this.buffer.charCodeAt(this.index - this.offset) === c) {
        return true;
      }
    }
    this.index = this.buffer.length + this.offset - 1;
    return false;
  }
  /**
   * Emit a comment token and return to the text state.
   * @param offset Number of characters in the end sequence that have already been matched.
   */
  emitComment(offset) {
    this.cbs.oncomment(this.sectionStart, this.index, offset);
    this.sequenceIndex = 0;
    this.sectionStart = this.index + 1;
    this.state = State.Text;
  }
  /**
   * Comments and CDATA end with `-->` and `]]>`.
   *
   * Their common qualities are:
   * - Their end sequences have a distinct character they start with.
   * - That character is then repeated, so we have to check multiple repeats.
   * - All characters but the start character of the sequence can be skipped.
   * @param c Current character code point.
   */
  stateInCommentLike(c) {
    if (!this.xmlMode && this.currentSequence === Sequences.CommentEnd && this.sequenceIndex <= 1 && /*
     * We're still at the very start of the comment: the only
     * characters consumed since `<!--` are the dashes that
     * advanced sequenceIndex (0 for `<!-->`, 1 for `<!--->`).
     */
    this.index === this.sectionStart + this.sequenceIndex && c === CharCodes2.Gt) {
      this.emitComment(this.sequenceIndex);
    } else if (this.currentSequence === Sequences.CommentEnd && this.sequenceIndex === 2 && c === CharCodes2.Gt) {
      this.emitComment(2);
    } else if (this.currentSequence === Sequences.CommentEnd && this.sequenceIndex === this.currentSequence.length - 1 && c !== CharCodes2.Gt) {
      this.sequenceIndex = Number(c === CharCodes2.Dash);
    } else if (c === this.currentSequence[this.sequenceIndex]) {
      if (++this.sequenceIndex === this.currentSequence.length) {
        if (this.currentSequence === Sequences.CdataEnd) {
          this.cbs.oncdata(this.sectionStart, this.index, 2);
        } else {
          this.cbs.oncomment(this.sectionStart, this.index, 3);
        }
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
        this.state = State.Text;
      }
    } else if (this.sequenceIndex === 0) {
      if (this.fastForwardTo(this.currentSequence[0])) {
        this.sequenceIndex = 1;
      }
    } else if (c !== this.currentSequence[this.sequenceIndex - 1]) {
      this.sequenceIndex = 0;
    }
  }
  /**
   * HTML only allows ASCII alpha characters (a-z and A-Z) at the beginning of a tag name.
   *
   * XML allows a lot more characters here (@see https://www.w3.org/TR/REC-xml/#NT-NameStartChar).
   * We allow anything that wouldn't end the tag.
   * @param c Current character code point.
   */
  isTagStartChar(c) {
    return this.xmlMode ? !isEndOfTagSection(c) : isASCIIAlpha(c);
  }
  /**
   * Scan raw-text / RCDATA content for the matching end tag.
   *
   * For RCDATA tags (`<title>`, `<textarea>`) entities are decoded inline.
   * For raw-text tags (`<script>`, `<style>`, etc.) we fast-forward to `<`.
   * @param c Current character code point.
   */
  stateInSpecialTag(c) {
    if (this.sequenceIndex === this.currentSequence.length) {
      if (isEndOfTagSection(c)) {
        const endOfText = this.index - this.currentSequence.length;
        if (this.sectionStart < endOfText) {
          const actualIndex = this.index;
          this.index = endOfText;
          this.cbs.ontext(this.sectionStart, endOfText);
          this.index = actualIndex;
        }
        this.isSpecial = false;
        this.sectionStart = endOfText + 2;
        this.stateInClosingTagName(c);
        return;
      }
      this.sequenceIndex = 0;
    }
    if ((c | 32) === this.currentSequence[this.sequenceIndex]) {
      this.sequenceIndex += 1;
    } else if (this.sequenceIndex === 0) {
      if (this.currentSequence === Sequences.TitleEnd || this.currentSequence === Sequences.TextareaEnd) {
        if (this.decodeEntities && c === CharCodes2.Amp) {
          this.startEntity();
        }
      } else if (this.fastForwardTo(CharCodes2.Lt)) {
        this.sequenceIndex = 1;
      }
    } else {
      this.sequenceIndex = Number(c === CharCodes2.Lt);
    }
  }
  stateBeforeTagName(c) {
    if (c === CharCodes2.ExclamationMark) {
      this.state = State.BeforeDeclaration;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Questionmark) {
      if (this.xmlMode) {
        this.state = State.InProcessingInstruction;
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
      } else {
        this.state = State.InSpecialComment;
        this.sectionStart = this.index;
      }
    } else if (this.isTagStartChar(c)) {
      this.sectionStart = this.index;
      const special = this.xmlMode || this.cbs.isInForeignContext?.() ? void 0 : specialStartSequences.get(c | 32);
      if (special === void 0) {
        this.state = State.InTagName;
      } else {
        this.isSpecial = true;
        this.currentSequence = special;
        this.sequenceIndex = 3;
        this.state = State.SpecialStartSequence;
      }
    } else if (c === CharCodes2.Slash) {
      this.state = State.BeforeClosingTagName;
    } else {
      this.state = State.Text;
      this.stateText(c);
    }
  }
  stateInTagName(c) {
    if (isEndOfTagSection(c)) {
      this.cbs.onopentagname(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateBeforeClosingTagName(c) {
    if (isWhitespace(c)) {
      if (this.xmlMode) {
      } else {
        this.state = State.InSpecialComment;
        this.sectionStart = this.index;
      }
    } else if (c === CharCodes2.Gt) {
      this.state = State.Text;
      if (!this.xmlMode) {
        this.sectionStart = this.index + 1;
      }
    } else {
      this.state = this.isTagStartChar(c) ? State.InClosingTagName : State.InSpecialComment;
      this.sectionStart = this.index;
    }
  }
  stateInClosingTagName(c) {
    if (isEndOfTagSection(c)) {
      this.cbs.onclosetag(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.AfterClosingTagName;
      this.stateAfterClosingTagName(c);
    }
  }
  stateAfterClosingTagName(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeAttributeName(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onopentagend(this.index);
      this.enterTagBody();
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Slash) {
      this.state = State.InSelfClosingTag;
    } else if (!isWhitespace(c)) {
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  /**
   * Handle `/` before `>` in an opening tag.
   *
   * In HTML mode, text-only tags ignore the self-closing flag and still enter
   * their raw-text/RCDATA/plaintext state unless self-closing tags are being
   * recognized. In XML mode, or for ordinary tags, the tokenizer returns to
   * regular text parsing after emitting the self-closing callback.
   * @param c Current character code point.
   */
  stateInSelfClosingTag(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onselfclosingtag(this.index);
      this.sectionStart = this.index + 1;
      if (!this.recognizeSelfClosing) {
        this.enterTagBody();
        return;
      }
      this.state = State.Text;
      this.isSpecial = false;
      this.currentSequence = Sequences.Empty;
    } else if (!isWhitespace(c)) {
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateInAttributeName(c) {
    if (c === CharCodes2.Eq || isEndOfTagSection(c)) {
      this.cbs.onattribname(this.sectionStart, this.index);
      this.sectionStart = this.index;
      this.state = State.AfterAttributeName;
      this.stateAfterAttributeName(c);
    }
  }
  stateAfterAttributeName(c) {
    if (c === CharCodes2.Eq) {
      this.state = State.BeforeAttributeValue;
    } else if (c === CharCodes2.Slash || c === CharCodes2.Gt) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (!isWhitespace(c)) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateBeforeAttributeValue(c) {
    if (c === CharCodes2.DoubleQuote) {
      this.state = State.InAttributeValueDq;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.SingleQuote) {
      this.state = State.InAttributeValueSq;
      this.sectionStart = this.index + 1;
    } else if (!isWhitespace(c)) {
      this.sectionStart = this.index;
      this.state = State.InAttributeValueNq;
      this.stateInAttributeValueNoQuotes(c);
    }
  }
  handleInAttributeValue(c, quote) {
    if (c === quote || !this.decodeEntities && this.fastForwardTo(quote)) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(quote === CharCodes2.DoubleQuote ? QuoteType.Double : QuoteType.Single, this.index + 1);
      this.state = State.BeforeAttributeName;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  stateInAttributeValueDoubleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.DoubleQuote);
  }
  stateInAttributeValueSingleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.SingleQuote);
  }
  stateInAttributeValueNoQuotes(c) {
    if (isWhitespace(c) || c === CharCodes2.Gt) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(QuoteType.Unquoted, this.index);
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  /**
   * Distinguish between CDATA, declarations, HTML comments, and HTML bogus
   * comments after `<!`.
   *
   * In HTML mode, only real comments and doctypes stay on declaration paths;
   * everything else becomes a bogus comment terminated by the next `>`.
   * @param c Current character code point.
   */
  stateBeforeDeclaration(c) {
    if (c === CharCodes2.OpeningSquareBracket) {
      this.state = State.CDATASequence;
      this.sequenceIndex = 0;
    } else if (this.xmlMode) {
      this.state = c === CharCodes2.Dash ? State.BeforeComment : State.InDeclaration;
    } else if ((c | 32) === Sequences.Doctype[0]) {
      this.state = State.DeclarationSequence;
      this.currentSequence = Sequences.Doctype;
      this.sequenceIndex = 1;
    } else if (c === CharCodes2.Gt) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Dash) {
      this.state = State.BeforeComment;
    } else {
      this.state = State.InSpecialComment;
    }
  }
  /**
   * Continue matching `doctype` after `<!d`.
   *
   * A full `doctype` match stays on the declaration path; any other name falls
   * back to an HTML bogus comment, which matches browser behavior for
   * non-doctype `<!...>` constructs.
   * @param c Current character code point.
   */
  stateDeclarationSequence(c) {
    if (this.sequenceIndex === this.currentSequence.length) {
      this.state = State.InDeclaration;
      this.stateInDeclaration(c);
    } else if ((c | 32) === this.currentSequence[this.sequenceIndex]) {
      this.sequenceIndex += 1;
    } else if (c === CharCodes2.Gt) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    } else {
      this.state = State.InSpecialComment;
    }
  }
  stateInDeclaration(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.ondeclaration(this.sectionStart, this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  /**
   * XML processing instructions (`<?...?>`).
   *
   * In HTML mode `<?` is routed to `InSpecialComment` instead, so this
   * state is only reachable in XML mode.
   * @param c Current character code point.
   */
  stateInProcessingInstruction(c) {
    if (c === CharCodes2.Questionmark) {
      this.sequenceIndex = 1;
    } else if (c === CharCodes2.Gt && this.sequenceIndex === 1) {
      this.cbs.onprocessinginstruction(this.sectionStart, this.index - 1);
      this.sequenceIndex = 0;
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    } else {
      this.sequenceIndex = Number(this.fastForwardTo(CharCodes2.Questionmark));
    }
  }
  stateBeforeComment(c) {
    if (c === CharCodes2.Dash) {
      this.state = State.InCommentLike;
      this.currentSequence = Sequences.CommentEnd;
      this.sequenceIndex = 0;
      this.sectionStart = this.index + 1;
    } else if (this.xmlMode) {
      this.state = State.InDeclaration;
    } else if (c === CharCodes2.Gt) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    } else {
      this.state = State.InSpecialComment;
    }
  }
  stateInSpecialComment(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  startEntity() {
    this.baseState = this.state;
    this.state = State.InEntity;
    this.entityStart = this.index;
    this.entityDecoder.startEntity(this.xmlMode ? DecodingMode.Strict : this.baseState === State.Text || this.baseState === State.InSpecialTag ? DecodingMode.Legacy : DecodingMode.Attribute);
  }
  stateInEntity() {
    const indexInBuffer = this.index - this.offset;
    const length = this.entityDecoder.write(this.buffer, indexInBuffer);
    if (length >= 0) {
      this.state = this.baseState;
      if (length === 0) {
        this.index -= 1;
      }
    } else {
      if (indexInBuffer < this.buffer.length && this.buffer.charCodeAt(indexInBuffer) === CharCodes2.Amp) {
        this.state = this.baseState;
        this.index -= 1;
        return;
      }
      this.index = this.offset + this.buffer.length - 1;
    }
  }
  /**
   * Remove data that has already been consumed from the buffer.
   */
  cleanup() {
    if (this.running && this.sectionStart !== this.index) {
      if (this.state === State.Text || this.state === State.InPlainText || this.state === State.InSpecialTag && this.sequenceIndex === 0) {
        this.cbs.ontext(this.sectionStart, this.index);
        this.sectionStart = this.index;
      } else if (this.state === State.InAttributeValueDq || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueNq) {
        this.cbs.onattribdata(this.sectionStart, this.index);
        this.sectionStart = this.index;
      }
    }
  }
  shouldContinue() {
    return this.index < this.buffer.length + this.offset && this.running;
  }
  /**
   * Iterates through the buffer, calling the function corresponding to the current state.
   *
   * States that are more likely to be hit are higher up, as a performance improvement.
   */
  parse() {
    while (this.shouldContinue()) {
      const c = this.buffer.charCodeAt(this.index - this.offset);
      switch (this.state) {
        case State.Text: {
          this.stateText(c);
          break;
        }
        case State.InPlainText: {
          this.index = this.buffer.length + this.offset - 1;
          break;
        }
        case State.SpecialStartSequence: {
          this.stateSpecialStartSequence(c);
          break;
        }
        case State.InSpecialTag: {
          this.stateInSpecialTag(c);
          break;
        }
        case State.CDATASequence: {
          this.stateCDATASequence(c);
          break;
        }
        case State.DeclarationSequence: {
          this.stateDeclarationSequence(c);
          break;
        }
        case State.InAttributeValueDq: {
          this.stateInAttributeValueDoubleQuotes(c);
          break;
        }
        case State.InAttributeName: {
          this.stateInAttributeName(c);
          break;
        }
        case State.InCommentLike: {
          this.stateInCommentLike(c);
          break;
        }
        case State.InSpecialComment: {
          this.stateInSpecialComment(c);
          break;
        }
        case State.BeforeAttributeName: {
          this.stateBeforeAttributeName(c);
          break;
        }
        case State.InTagName: {
          this.stateInTagName(c);
          break;
        }
        case State.InClosingTagName: {
          this.stateInClosingTagName(c);
          break;
        }
        case State.BeforeTagName: {
          this.stateBeforeTagName(c);
          break;
        }
        case State.AfterAttributeName: {
          this.stateAfterAttributeName(c);
          break;
        }
        case State.InAttributeValueSq: {
          this.stateInAttributeValueSingleQuotes(c);
          break;
        }
        case State.BeforeAttributeValue: {
          this.stateBeforeAttributeValue(c);
          break;
        }
        case State.BeforeClosingTagName: {
          this.stateBeforeClosingTagName(c);
          break;
        }
        case State.AfterClosingTagName: {
          this.stateAfterClosingTagName(c);
          break;
        }
        case State.InAttributeValueNq: {
          this.stateInAttributeValueNoQuotes(c);
          break;
        }
        case State.InSelfClosingTag: {
          this.stateInSelfClosingTag(c);
          break;
        }
        case State.InDeclaration: {
          this.stateInDeclaration(c);
          break;
        }
        case State.BeforeDeclaration: {
          this.stateBeforeDeclaration(c);
          break;
        }
        case State.BeforeComment: {
          this.stateBeforeComment(c);
          break;
        }
        case State.InProcessingInstruction: {
          this.stateInProcessingInstruction(c);
          break;
        }
        case State.InEntity: {
          this.stateInEntity();
          break;
        }
      }
      this.index++;
    }
    this.cleanup();
  }
  finish() {
    if (this.state === State.InEntity) {
      this.entityDecoder.end();
      this.state = this.baseState;
    }
    this.handleTrailingData();
    this.cbs.onend();
  }
  handleTrailingCommentLikeData(endIndex) {
    if (this.state !== State.InCommentLike) {
      return false;
    }
    if (this.currentSequence === Sequences.CdataEnd) {
      if (this.xmlMode) {
        if (this.sectionStart < endIndex) {
          this.cbs.oncdata(this.sectionStart, endIndex, 0);
        }
      } else {
        const cdataStart = this.sectionStart - Sequences.Cdata.length - 1;
        this.cbs.oncomment(cdataStart, endIndex, 0);
      }
    } else {
      const offset = this.xmlMode ? 0 : Math.min(this.sequenceIndex, Sequences.CommentEnd.length - 1);
      this.cbs.oncomment(this.sectionStart, endIndex, offset);
    }
    return true;
  }
  handleTrailingMarkupDeclaration(endIndex) {
    if (this.xmlMode) {
      switch (this.state) {
        case State.InSpecialComment:
        case State.BeforeComment:
        case State.CDATASequence:
        case State.DeclarationSequence:
        case State.InDeclaration: {
          this.cbs.ontext(this.sectionStart, endIndex);
          return true;
        }
        default: {
          return false;
        }
      }
    }
    switch (this.state) {
      case State.BeforeDeclaration:
      case State.InSpecialComment:
      case State.BeforeComment:
      case State.CDATASequence: {
        this.cbs.oncomment(this.sectionStart, endIndex, 0);
        return true;
      }
      case State.DeclarationSequence: {
        if (this.sequenceIndex !== Sequences.Doctype.length) {
          this.cbs.oncomment(this.sectionStart, endIndex, 0);
        }
        return true;
      }
      case State.InDeclaration: {
        return true;
      }
      default: {
        return false;
      }
    }
  }
  /** Handle any trailing data. */
  handleTrailingData() {
    const endIndex = this.buffer.length + this.offset;
    if (this.handleTrailingCommentLikeData(endIndex) || this.handleTrailingMarkupDeclaration(endIndex)) {
      return;
    }
    if (this.sectionStart >= endIndex) {
      return;
    }
    switch (this.state) {
      case State.InTagName:
      case State.BeforeAttributeName:
      case State.BeforeAttributeValue:
      case State.AfterAttributeName:
      case State.InAttributeName:
      case State.InAttributeValueSq:
      case State.InAttributeValueDq:
      case State.InAttributeValueNq:
      case State.InClosingTagName: {
        break;
      }
      default: {
        this.cbs.ontext(this.sectionStart, endIndex);
      }
    }
  }
  emitCodePoint(cp, consumed) {
    if (this.baseState !== State.Text && this.baseState !== State.InSpecialTag) {
      if (this.sectionStart < this.entityStart) {
        this.cbs.onattribdata(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.onattribentity(cp);
    } else {
      if (this.sectionStart < this.entityStart) {
        this.cbs.ontext(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.ontextentity(cp, this.sectionStart);
    }
  }
};

// node_modules/htmlparser2/dist/Parser.js
var { fromCodePoint } = String;
var formTags = /* @__PURE__ */ new Set([
  "input",
  "option",
  "optgroup",
  "select",
  "button",
  "datalist",
  "textarea"
]);
var pTag = /* @__PURE__ */ new Set(["p"]);
var headingTags = /* @__PURE__ */ new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p"]);
var tableSectionTags = /* @__PURE__ */ new Set(["thead", "tbody"]);
var ddtTags = /* @__PURE__ */ new Set(["dd", "dt"]);
var rtpTags = /* @__PURE__ */ new Set(["rt", "rp"]);
var openImpliesClose = /* @__PURE__ */ new Map([
  ["tr", /* @__PURE__ */ new Set(["tr", "th", "td"])],
  ["th", /* @__PURE__ */ new Set(["th"])],
  ["td", /* @__PURE__ */ new Set(["thead", "th", "td"])],
  ["body", /* @__PURE__ */ new Set(["head", "link", "script"])],
  ["a", /* @__PURE__ */ new Set(["a"])],
  ["li", /* @__PURE__ */ new Set(["li"])],
  ["p", pTag],
  ["h1", headingTags],
  ["h2", headingTags],
  ["h3", headingTags],
  ["h4", headingTags],
  ["h5", headingTags],
  ["h6", headingTags],
  ["select", formTags],
  ["input", formTags],
  ["output", formTags],
  ["button", formTags],
  ["datalist", formTags],
  ["textarea", formTags],
  ["option", /* @__PURE__ */ new Set(["option"])],
  ["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
  ["dd", ddtTags],
  ["dt", ddtTags],
  ["address", pTag],
  ["article", pTag],
  ["aside", pTag],
  ["blockquote", pTag],
  ["details", pTag],
  ["div", pTag],
  ["dl", pTag],
  ["fieldset", pTag],
  ["figcaption", pTag],
  ["figure", pTag],
  ["footer", pTag],
  ["form", pTag],
  ["header", pTag],
  ["hr", pTag],
  ["main", pTag],
  ["nav", pTag],
  ["ol", pTag],
  ["pre", pTag],
  ["section", pTag],
  ["table", pTag],
  ["ul", pTag],
  ["rt", rtpTags],
  ["rp", rtpTags],
  ["tbody", tableSectionTags],
  ["tfoot", tableSectionTags]
]);
var DOCUMENT_TYPE = "doctype";
var voidElements = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
var foreignContextElements = /* @__PURE__ */ new Set(["math", "svg"]);
var htmlIntegrationElements = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]);
var svgTagNameAdjustments = /* @__PURE__ */ new Map([
  ["altglyph", "altGlyph"],
  ["altglyphdef", "altGlyphDef"],
  ["altglyphitem", "altGlyphItem"],
  ["animatecolor", "animateColor"],
  ["animatemotion", "animateMotion"],
  ["animatetransform", "animateTransform"],
  ["clippath", "clipPath"],
  ["feblend", "feBlend"],
  ["fecolormatrix", "feColorMatrix"],
  ["fecomponenttransfer", "feComponentTransfer"],
  ["fecomposite", "feComposite"],
  ["feconvolvematrix", "feConvolveMatrix"],
  ["fediffuselighting", "feDiffuseLighting"],
  ["fedisplacementmap", "feDisplacementMap"],
  ["fedistantlight", "feDistantLight"],
  ["fedropshadow", "feDropShadow"],
  ["feflood", "feFlood"],
  ["fefunca", "feFuncA"],
  ["fefuncb", "feFuncB"],
  ["fefuncg", "feFuncG"],
  ["fefuncr", "feFuncR"],
  ["fegaussianblur", "feGaussianBlur"],
  ["feimage", "feImage"],
  ["femerge", "feMerge"],
  ["femergenode", "feMergeNode"],
  ["femorphology", "feMorphology"],
  ["feoffset", "feOffset"],
  ["fepointlight", "fePointLight"],
  ["fespecularlighting", "feSpecularLighting"],
  ["fespotlight", "feSpotLight"],
  ["fetile", "feTile"],
  ["feturbulence", "feTurbulence"],
  ["foreignobject", "foreignObject"],
  ["glyphref", "glyphRef"],
  ["lineargradient", "linearGradient"],
  ["radialgradient", "radialGradient"],
  ["textpath", "textPath"]
]);
var ForeignContext;
(function(ForeignContext2) {
  ForeignContext2[ForeignContext2["None"] = 0] = "None";
  ForeignContext2[ForeignContext2["Svg"] = 1] = "Svg";
  ForeignContext2[ForeignContext2["MathML"] = 2] = "MathML";
})(ForeignContext || (ForeignContext = {}));
var reNameEnd = /\s|\//;
var Parser = class {
  options;
  /** The start index of the last event. */
  startIndex = 0;
  /** The end index of the last event. */
  endIndex = 0;
  /**
   * Store the start index of the current open tag,
   * so we can update the start index for attributes.
   */
  openTagStart = 0;
  tagname = "";
  attribname = "";
  attribvalue = "";
  attribs = null;
  stack = [];
  foreignContext;
  cbs;
  lowerCaseTagNames;
  lowerCaseAttributeNames;
  recognizeSelfClosing;
  /** We are parsing HTML. Inverse of the `xmlMode` option. */
  htmlMode;
  tokenizer;
  buffers = [];
  bufferOffset = 0;
  /** The index of the last written buffer. Used when resuming after a `pause()`. */
  writeIndex = 0;
  /** Indicates whether the parser has finished running / `.end` has been called. */
  ended = false;
  constructor(cbs, options = {}) {
    this.options = options;
    this.cbs = cbs ?? {};
    this.htmlMode = !this.options.xmlMode;
    this.lowerCaseTagNames = options.lowerCaseTags ?? this.htmlMode;
    this.lowerCaseAttributeNames = options.lowerCaseAttributeNames ?? this.htmlMode;
    this.recognizeSelfClosing = options.recognizeSelfClosing ?? !this.htmlMode;
    this.tokenizer = new (options.Tokenizer ?? Tokenizer)(this.options, this);
    this.foreignContext = [ForeignContext.None];
    this.cbs.onparserinit?.(this);
  }
  // Tokenizer event handlers
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  ontext(start, endIndex) {
    const data = this.getSlice(start, endIndex);
    this.endIndex = endIndex - 1;
    this.cbs.ontext?.(data);
    this.startIndex = endIndex;
  }
  /**
   * @param cp Current Unicode code point.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  ontextentity(cp, endIndex) {
    this.endIndex = endIndex - 1;
    this.cbs.ontext?.(fromCodePoint(cp));
    this.startIndex = endIndex;
  }
  /** @internal */
  isInForeignContext() {
    return this.foreignContext[0] !== ForeignContext.None;
  }
  /**
   * Checks if the current tag is a void element. Override this if you want
   * to specify your own additional void elements.
   * @param name Name of the pseudo selector.
   */
  isVoidElement(name) {
    return this.htmlMode && voidElements.has(name);
  }
  /**
   * Read a tag name from the buffer.
   *
   * When `lowerCaseTagNames` is enabled (the default in HTML mode), the name
   * is lowercased and may be adjusted for SVG casing or the `image` → `img`
   * alias.
   * @param start Start index of the tag name in the buffer.
   * @param endIndex End index of the tag name in the buffer.
   */
  readTagName(start, endIndex) {
    const name = this.lowerCaseTagNames ? this.getSlice(start, endIndex).toLowerCase() : this.getSlice(start, endIndex);
    if (!(this.lowerCaseTagNames && this.htmlMode)) {
      return name;
    }
    if (this.foreignContext[0] === ForeignContext.Svg) {
      return svgTagNameAdjustments.get(name) ?? name;
    }
    if (this.foreignContext.length > 1) {
      const adjusted = svgTagNameAdjustments.get(name);
      if (adjusted !== void 0 && this.stack.includes(adjusted)) {
        return adjusted;
      }
    }
    if (!this.isInForeignContext()) {
      return name === "image" ? "img" : name;
    }
    return name;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onopentagname(start, endIndex) {
    this.endIndex = endIndex;
    this.emitOpenTag(this.readTagName(start, endIndex));
  }
  emitOpenTag(name) {
    this.openTagStart = this.startIndex;
    this.tagname = name;
    if (this.htmlMode && name === "form" && this.stack.includes("form")) {
      this.tagname = "";
      return;
    }
    const impliesClose = this.htmlMode && openImpliesClose.get(name);
    if (impliesClose) {
      while (this.stack.length > 0 && impliesClose.has(this.stack[0])) {
        this.popElement(true);
      }
    }
    if (!this.isVoidElement(name)) {
      this.stack.unshift(name);
      if (this.htmlMode) {
        if (name === "svg") {
          this.foreignContext.unshift(ForeignContext.Svg);
        } else if (name === "math") {
          this.foreignContext.unshift(ForeignContext.MathML);
        } else if (htmlIntegrationElements.has(name)) {
          this.foreignContext.unshift(ForeignContext.None);
        }
      }
    }
    this.cbs.onopentagname?.(name);
    if (this.cbs.onopentag)
      this.attribs = {};
  }
  endOpenTag(isImplied) {
    this.startIndex = this.openTagStart;
    if (this.attribs) {
      this.cbs.onopentag?.(this.tagname, this.attribs, isImplied);
      this.attribs = null;
    }
    if (this.cbs.onclosetag && this.isVoidElement(this.tagname)) {
      this.cbs.onclosetag(this.tagname, true);
    }
    this.tagname = "";
  }
  /**
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onopentagend(endIndex) {
    this.endIndex = endIndex;
    this.endOpenTag(false);
    this.startIndex = endIndex + 1;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onclosetag(start, endIndex) {
    this.endIndex = endIndex;
    const name = this.readTagName(start, endIndex);
    if (!this.isVoidElement(name)) {
      const pos = this.stack.indexOf(name);
      if (pos !== -1) {
        for (let index = 0; index < pos; index++) {
          this.popElement(true);
        }
        this.popElement(false);
      } else if (this.htmlMode && name === "p") {
        this.emitOpenTag("p");
        this.closeCurrentTag(true);
      }
    } else if (this.htmlMode && name === "br") {
      this.cbs.onopentagname?.("br");
      this.cbs.onopentag?.("br", {}, true);
      this.cbs.onclosetag?.("br", false);
    }
    this.startIndex = endIndex + 1;
  }
  /**
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onselfclosingtag(endIndex) {
    this.endIndex = endIndex;
    if (this.recognizeSelfClosing || this.isInForeignContext()) {
      this.closeCurrentTag(false);
      this.startIndex = endIndex + 1;
    } else {
      this.onopentagend(endIndex);
    }
  }
  /**
   * Pop the top element off the stack, emit a close event, and maintain
   * the foreign context stack.
   * @param implied Whether this close is implied (not from an explicit end tag).
   */
  popElement(implied) {
    const element = this.stack.shift();
    if (this.htmlMode && (foreignContextElements.has(element) || htmlIntegrationElements.has(element))) {
      this.foreignContext.shift();
    }
    this.cbs.onclosetag?.(element, implied);
  }
  closeCurrentTag(isOpenImplied) {
    const name = this.tagname;
    this.endOpenTag(isOpenImplied);
    if (this.stack[0] === name) {
      this.popElement(!isOpenImplied);
    }
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onattribname(start, endIndex) {
    this.startIndex = start;
    const name = this.getSlice(start, endIndex);
    this.attribname = this.lowerCaseAttributeNames ? name.toLowerCase() : name;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onattribdata(start, endIndex) {
    this.attribvalue += this.getSlice(start, endIndex);
  }
  /**
   * @param cp Current Unicode code point.
   * @internal
   */
  onattribentity(cp) {
    this.attribvalue += fromCodePoint(cp);
  }
  /**
   * @param quote Quote type used for the current attribute.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onattribend(quote, endIndex) {
    this.endIndex = endIndex;
    this.cbs.onattribute?.(this.attribname, this.attribvalue, quote === QuoteType.Double ? '"' : quote === QuoteType.Single ? "'" : quote === QuoteType.NoValue ? void 0 : null);
    if (this.attribs && !Object.hasOwn(this.attribs, this.attribname)) {
      this.attribs[this.attribname] = this.attribvalue;
    }
    this.attribvalue = "";
  }
  getInstructionName(value) {
    const index = value.search(reNameEnd);
    let name = index < 0 ? value : value.substr(0, index);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    return name;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  ondeclaration(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.htmlMode ? this.lowerCaseTagNames ? DOCUMENT_TYPE : value.slice(0, DOCUMENT_TYPE.length) : this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`!${name}`, `!${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @internal
   */
  onprocessinginstruction(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`?${name}`, `?${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @param offset Offset applied when computing parser indices.
   * @internal
   */
  oncomment(start, endIndex, offset) {
    this.endIndex = endIndex;
    this.cbs.oncomment?.(this.getSlice(start, endIndex - offset));
    this.cbs.oncommentend?.();
    this.startIndex = endIndex + 1;
  }
  /**
   * @param start Start index for the current parser event.
   * @param endIndex End index for the current parser event.
   * @param offset Offset applied when computing parser indices.
   * @internal
   */
  oncdata(start, endIndex, offset) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex - offset);
    if (!this.htmlMode || this.options.recognizeCDATA) {
      this.cbs.oncdatastart?.();
      this.cbs.ontext?.(value);
      this.cbs.oncdataend?.();
    } else if (this.isInForeignContext()) {
      this.cbs.ontext?.(value);
    } else {
      this.cbs.oncomment?.(`[CDATA[${value}]]`);
      this.cbs.oncommentend?.();
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onend() {
    if (this.cbs.onclosetag) {
      this.endIndex = this.startIndex;
      for (let index = 0; index < this.stack.length; index++) {
        this.cbs.onclosetag(this.stack[index], true);
      }
    }
    this.cbs.onend?.();
  }
  /**
   * Resets the parser to a blank state, ready to parse a new HTML document
   */
  reset() {
    this.cbs.onreset?.();
    this.tokenizer.reset();
    this.tagname = "";
    this.attribname = "";
    this.attribvalue = "";
    this.attribs = null;
    this.stack.length = 0;
    this.startIndex = 0;
    this.endIndex = 0;
    this.cbs.onparserinit?.(this);
    this.buffers.length = 0;
    this.foreignContext.length = 0;
    this.foreignContext.unshift(ForeignContext.None);
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
  }
  /**
   * Resets the parser, then parses a complete document and
   * pushes it to the handler.
   * @param data Document to parse.
   */
  parseComplete(data) {
    this.reset();
    this.end(data);
  }
  getSlice(start, end) {
    if (start === end) {
      return "";
    }
    while (start - this.bufferOffset >= this.buffers[0].length) {
      this.shiftBuffer();
    }
    let slice = this.buffers[0].slice(start - this.bufferOffset, end - this.bufferOffset);
    while (end - this.bufferOffset > this.buffers[0].length) {
      this.shiftBuffer();
      slice += this.buffers[0].slice(0, end - this.bufferOffset);
    }
    return slice;
  }
  shiftBuffer() {
    this.bufferOffset += this.buffers[0].length;
    this.writeIndex--;
    this.buffers.shift();
  }
  /**
   * Parses a chunk of data and calls the corresponding callbacks.
   * @param chunk Chunk to parse.
   */
  write(chunk) {
    if (this.ended) {
      this.cbs.onerror?.(new Error(".write() after done!"));
      return;
    }
    this.buffers.push(chunk);
    if (this.tokenizer.running) {
      this.tokenizer.write(chunk);
      this.writeIndex++;
    }
  }
  /**
   * Parses the end of the buffer and clears the stack, calls onend.
   * @param chunk Optional final chunk to parse.
   */
  end(chunk) {
    if (this.ended) {
      this.cbs.onerror?.(new Error(".end() after done!"));
      return;
    }
    if (chunk)
      this.write(chunk);
    this.ended = true;
    this.tokenizer.end();
  }
  /**
   * Pauses parsing. The parser won't emit events until `resume` is called.
   */
  pause() {
    this.tokenizer.pause();
  }
  /**
   * Resumes parsing after `pause` was called.
   */
  resume() {
    this.tokenizer.resume();
    while (this.tokenizer.running && this.writeIndex < this.buffers.length) {
      this.tokenizer.write(this.buffers[this.writeIndex++]);
    }
    if (this.ended)
      this.tokenizer.end();
  }
};

// src/lib/audit/page.ts
var VOID = /* @__PURE__ */ new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
var IN_HEAD = /* @__PURE__ */ new Set(["title", "meta", "link", "script", "style", "base", "noscript", "template"]);
var HEADING = /^h([1-6])$/;
var BLOCK = /^(p|div|li|ul|ol|dl|dt|dd|h[1-6]|br|tr|td|th|table|section|article|header|footer|nav|main|aside|figure|figcaption|blockquote|form|label|option|button|hr|pre)$/;
var squash = (s) => s.replace(/\s+/g, " ").trim();
var clip = (s, n = 90) => s.length > n ? `${s.slice(0, n - 1)}\u2026` : s;
var validLanguage = (code) => {
  try {
    const base = code.split(/[-_]/)[0];
    return /^[a-z]{2,3}$/i.test(base) && new Intl.DisplayNames(["en"], { type: "language", fallback: "none" }).of(base.toLowerCase()) !== void 0;
  } catch {
    return false;
  }
};
function readPage(html, address) {
  let base = address;
  const full = (raw) => {
    const value = raw.trim();
    if (!value || /^(javascript|mailto|tel|sms|data|blob|about|whatsapp|zalo|viber):/i.test(value)) return null;
    try {
      const url2 = new URL(value, base);
      return url2.protocol === "http:" || url2.protocol === "https:" ? url2.href : null;
    } catch {
      return null;
    }
  };
  const page = {
    lang: "",
    titles: [],
    descriptions: [],
    robots: [],
    viewport: null,
    charsetFirst: false,
    metaFragment: false,
    metaRefresh: null,
    openGraph: false,
    headings: [],
    canonicals: [],
    hreflang: [],
    next: [],
    prev: [],
    mobileAlternate: null,
    amphtml: null,
    amp: { isAmp: false, script: false, boilerplate: false },
    links: [],
    emptyLinks: 0,
    scriptLinks: [],
    images: [],
    backgrounds: [],
    forms: [],
    plugins: [],
    resources: [],
    ids: /* @__PURE__ */ new Set(),
    jsonLd: [],
    otherStructuredData: false,
    doctype: /^\uFEFF?\s*(<!--[\s\S]*?-->\s*)*<!doctype html\b/i.test(html.slice(0, 5e3)),
    headTags: 0,
    bodyTags: 0,
    beforeHtml: null,
    beforeHead: null,
    invalidInHead: null,
    text: "",
    paragraphs: "",
    a11y: /* @__PURE__ */ new Map()
  };
  const flag = (rule, where) => {
    const places = page.a11y.get(rule) ?? [];
    page.a11y.set(rule, places);
    places.push(clip(squash(where), 120));
  };
  const stack = [];
  const depth = {};
  const inside = (...names) => names.some((n) => (depth[n] ?? 0) > 0);
  let hiddenDepth = 0;
  let htmlSeen = false;
  let headEnded = false;
  let metaCount = 0;
  let elementsInHtml = 0;
  const naming = [];
  let title3 = null;
  let heading = null;
  let link2 = null;
  let script = null;
  let style = null;
  const text = [];
  const paragraphs = [];
  const labelsFor = /* @__PURE__ */ new Map();
  const fields = [];
  const idCount = /* @__PURE__ */ new Map();
  const referenced = /* @__PURE__ */ new Set();
  const frameTitles = /* @__PURE__ */ new Map();
  const accessKeys = /* @__PURE__ */ new Set();
  let mains = 0;
  let firstLink = null;
  const endHead = () => {
    headEnded = true;
  };
  const parser = new Parser(
    {
      onopentag(name, a) {
        const parent = stack.at(-1)?.name;
        const opaque = inside("noscript", "template", "svg");
        if (name === "html" && htmlSeen) {
        } else if (name === "html") {
          htmlSeen = true;
          page.lang = (a.lang ?? "").trim();
          page.amp.isAmp = "amp" in a || "\u26A1" in a;
          if (!page.lang) flag("html-has-lang", "<html>");
          else if (!validLanguage(page.lang)) flag("html-lang-valid", `lang="${page.lang}"`);
          if (page.lang && a["xml:lang"] && a["xml:lang"].slice(0, 2).toLowerCase() !== page.lang.slice(0, 2).toLowerCase()) flag("html-xml-lang-mismatch", `${page.lang} / ${a["xml:lang"]}`);
        } else if (name === "head") {
          page.headTags++;
          if (page.headTags === 1 && elementsInHtml > 0 && htmlSeen) page.beforeHead ??= "another element";
        } else {
          if (!htmlSeen && !IN_HEAD.has(name) && name !== "body") page.beforeHtml ??= name;
          if (htmlSeen) elementsInHtml++;
          if (name === "body") {
            page.bodyTags++;
            if (a["aria-hidden"] === "true") flag("aria-hidden-body", "<body>");
            endHead();
          } else if (!headEnded && !opaque && !IN_HEAD.has(name)) {
            if (inside("head")) page.invalidInHead ??= name;
            endHead();
          }
        }
        const inHead = !headEnded;
        const hidden = "hidden" in a || a["aria-hidden"] === "true" || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style ?? "") || name === "input" && a.type?.toLowerCase() === "hidden";
        const seen = hiddenDepth === 0 && !hidden && !opaque;
        if (BLOCK.test(name)) {
          text.push(" ");
          if (heading) heading.text += " ";
          if (link2) link2.text += " ";
        }
        if (name === "title" && !inside("svg")) title3 = "";
        else if (name === "base" && a.href) base = full(a.href) ?? base;
        else if (name === "meta" && !opaque) {
          metaCount++;
          const key = (a.name ?? a.property ?? "").toLowerCase();
          const content = a.content ?? "";
          if (metaCount === 1 && a.charset?.toLowerCase() === "utf-8") page.charsetFirst = true;
          if (key === "description") page.descriptions.push({ text: squash(content), inHead });
          else if (key === "robots" || key === "googlebot") page.robots.push({ text: content.toLowerCase(), inHead });
          else if (key === "viewport") page.viewport ??= content;
          else if (key === "fragment" && content.trim() === "!") page.metaFragment = true;
          else if (/^og:(title|image)$/.test(key) && content) page.openGraph = true;
          if (a["http-equiv"]?.toLowerCase() === "refresh") page.metaRefresh = content;
        } else if (name === "link" && a.href !== void 0) {
          const rel = (a.rel ?? "").toLowerCase().split(/\s+/);
          const entry = { raw: a.href, href: full(a.href), inHead, extra: ["hreflang", "lang", "media", "type"].filter((k) => k in a) };
          if (rel.includes("canonical")) page.canonicals.push(entry);
          else if (rel.includes("alternate") && a.hreflang) page.hreflang.push({ ...entry, lang: a.hreflang.trim() });
          else if (rel.includes("alternate") && /max-width|handheld/i.test(a.media ?? "")) page.mobileAlternate = entry.href;
          if (rel.includes("next")) page.next.push(entry);
          if (rel.includes("prev")) page.prev.push(entry);
          if (rel.includes("amphtml")) page.amphtml = entry.href;
          if (rel.includes("stylesheet")) page.resources.push({ raw: a.href, href: entry.href, kind: "style" });
        } else if (name === "script") {
          const type = (a.type ?? "").toLowerCase();
          script = { kind: type.includes("ld+json") ? "ld" : "other", text: "" };
          if (a.src) {
            page.resources.push({ raw: a.src, href: full(a.src), kind: "script" });
            if (/cdn\.ampproject\.org\/v0\.m?js/.test(a.src)) page.amp.script = true;
          }
        } else if (name === "style") {
          style = "";
          if ("amp-boilerplate" in a) page.amp.boilerplate = true;
        }
        if ("itemscope" in a || "typeof" in a) page.otherStructuredData = true;
        if (a.id) {
          page.ids.add(a.id);
          idCount.set(a.id, (idCount.get(a.id) ?? 0) + 1);
        }
        if (name === "a" && a.name) page.ids.add(a.name);
        for (const key of ["aria-labelledby", "aria-describedby", "aria-controls"]) for (const id of (a[key] ?? "").split(/\s+/)) if (id) referenced.add(id);
        for (const m of (a.style ?? "").matchAll(/background(?:-image)?\s*:[^;]*url\(\s*["']?([^"')]+)/gi)) if (!m[1].startsWith("data:")) page.backgrounds.push(m[1]);
        const label = squash(a["aria-label"] ?? "") || (a["aria-labelledby"] ? "labelled" : "") || squash(a.title ?? "");
        let named;
        const needsName = (rule, where) => {
          if (!label && seen) naming.push(named = { rule, where, text: "" });
        };
        const h = HEADING.exec(name);
        if (h && !opaque) heading = { level: Number(h[1]), text: "", alt: "" };
        else if (name === "a" && !opaque) {
          if (a.href === void 0) {
            if (/location|window\.open|navigate|goto/i.test(a.onclick ?? "")) page.scriptLinks.push(clip(a.onclick));
          } else if (!a.href.trim()) page.emptyLinks++;
          else if (/^javascript:/i.test(a.href.trim())) {
            if (!/^javascript:\s*(void\s*\(?\s*0\s*\)?|;|return)?\s*;?\s*$/i.test(a.href.trim())) page.scriptLinks.push(clip(a.href));
          } else {
            const rel = (a.rel ?? "").toLowerCase();
            link2 = { raw: a.href, href: full(a.href), text: label ? `${label} ` : "", nofollow: /\bnofollow\b/.test(rel), newTab: a.target?.toLowerCase() === "_blank", noopener: /noopener|noreferrer/.test(rel) };
            page.links.push(link2);
            firstLink ??= a.href;
            needsName("link-name", `<a href="${a.href}">`);
          }
          if (inside("a", "button") && seen) flag("nested-interactive", `<a> in <${inside("button") ? "button" : "a"}>`);
        } else if ((name === "span" || name === "div") && a.href) page.scriptLinks.push(`<${name} href="${clip(a.href, 60)}">`);
        else if (name === "img" && !inside("template")) {
          const src = a.src && !a.src.startsWith("data:") ? a.src : a["data-src"] ?? a["data-lazy-src"] ?? a.src ?? "";
          const alt = a.alt === void 0 ? null : squash(a.alt);
          if (!inside("noscript")) {
            if (src && !src.startsWith("data:")) page.resources.push({ raw: src, href: full(src), kind: "image" });
            if (src && !(a.width === "1" && a.height === "1")) page.images.push({ src: src.startsWith("data:") ? "(inline image)" : src, alt, title: squash(a.title ?? ""), sized: Boolean(a.width && a.height) || /width/.test(a.style ?? "") });
            if (alt === null && !label && seen && !/^(presentation|none)$/.test(a.role ?? "")) flag("image-alt", src);
            if ("ismap" in a) flag("server-side-image-map", src);
          }
          if (alt) {
            if (heading) heading.alt += ` ${alt}`;
            if (link2) link2.text += ` ${alt}`;
            for (const n of naming) n.text += alt;
          }
        } else if (name === "form") page.forms.push(a.action ?? "");
        else if (name === "iframe" || name === "frame") {
          if (a.src && !opaque) {
            page.resources.push({ raw: a.src, href: full(a.src), kind: "frame" });
            const t = squash(a.title ?? "") || label;
            if (!t && seen) flag("frame-title", a.src);
            else if (t && frameTitles.has(t) && frameTitles.get(t) !== a.src) flag("frame-title-unique", t);
            if (t) frameTitles.set(t, a.src);
          }
        } else if (name === "video" || name === "audio" || name === "source") {
          if (a.src) page.resources.push({ raw: a.src, href: full(a.src), kind: "media" });
          if (name !== "source" && "autoplay" in a && !("muted" in a) && seen) flag("no-autoplay-audio", a.src ?? `<${name}>`);
        } else if (name === "applet" || (name === "object" || name === "embed") && /flash|\.swf|x-java|silverlight/i.test(`${a.type ?? ""} ${a.data ?? ""} ${a.src ?? ""}`)) page.plugins.push(a.data ?? a.src ?? name);
        if (Number(a.tabindex) > 0 && seen) flag("tabindex", `<${name} tabindex="${a.tabindex}">`);
        if (a.accesskey) {
          if (accessKeys.has(a.accesskey)) flag("accesskeys", `accesskey="${a.accesskey}"`);
          accessKeys.add(a.accesskey);
        }
        if (name === "marquee" || name === "blink") flag(name, `<${name}>`);
        if (a.lang && name !== "html" && !validLanguage(a.lang)) flag("valid-lang", `lang="${a.lang}"`);
        if ((name === "main" || a.role === "main") && seen && ++mains > 1) flag("landmark-no-duplicate-main", "a second <main>");
        if (name === "button" && !opaque) {
          if (inside("a", "button") && seen) flag("nested-interactive", `<button> in <${inside("a") ? "a" : "button"}>`);
          needsName("button-name", `<button${a.class ? ` class="${a.class}"` : ""}>`);
        } else if (name === "summary") needsName("summary-name", "<summary>");
        else if (name === "th") needsName("empty-table-header", "<th>");
        else if (name === "label" && a.for) {
          referenced.add(a.for);
          labelsFor.set(a.for, (labelsFor.get(a.for) ?? 0) + 1);
        } else if (name === "area" && a.href && a.alt === void 0 && !label) flag("area-alt", a.href);
        else if (name === "li" && parent && !/^(ul|ol|menu)$/.test(parent) && seen) flag("listitem", `<li> in <${parent}>`);
        else if ((name === "dt" || name === "dd") && parent !== "dl" && parent !== "div") flag("dlitem", `<${name}> in <${parent ?? "body"}>`);
        if ((parent === "ul" || parent === "ol") && !/^(li|script|template)$/.test(name) && seen && !stack.at(-1)?.hidden) flag("list", `<${name}> in <${parent}>`);
        if (/^(input|select|textarea)$/.test(name) && seen) {
          const type = (a.type ?? "text").toLowerCase();
          if (name === "input" && type === "image") {
            if (!a.alt && !label) flag("input-image-alt", a.src ?? "<input type=image>");
          } else if (name === "input" && type === "button") {
            if (!a.value && !label) flag("input-button-name", "<input type=button>");
          } else if (!/^(submit|reset|hidden)$/.test(type) && !label && !inside("label")) fields.push({ id: a.id ?? "", rule: name === "select" ? "select-name" : "label", where: `<${name}${a.name ? ` name="${a.name}"` : ""}>` });
        }
        if (VOID.has(name)) return;
        stack.push({ name, hidden, name2: named });
        depth[name] = (depth[name] ?? 0) + 1;
        if (hidden) hiddenDepth++;
      },
      ontext(data) {
        if (title3 !== null) title3 += data;
        else if (script) script.text += data;
        else if (style !== null) style += data;
        else if (!inside("noscript", "template", "svg")) {
          if (!headEnded && data.trim()) {
            if (inside("head")) page.invalidInHead ??= "text";
            endHead();
          }
          if (heading) heading.text += data;
          if (link2) link2.text += data;
          for (const n of naming) n.text += data;
          if (!inside("nav", "footer")) text.push(data);
          if (inside("p") && !inside("nav", "footer")) paragraphs.push(data);
        } else if (inside("svg") && inside("title", "text")) for (const n of naming) n.text += data;
      },
      onclosetag(name) {
        const at = stack.findLastIndex((s) => s.name === name);
        if (at < 0) return;
        for (const s of stack.splice(at)) {
          depth[s.name]--;
          if (s.hidden) hiddenDepth--;
          if (s.name2) {
            naming.splice(naming.indexOf(s.name2), 1);
            if (!s.name2.text.trim()) flag(s.name2.rule, s.name2.where);
          }
        }
        if (name === "head") endHead();
        else if (name === "title" && title3 !== null) {
          page.titles.push({ text: squash(title3), inHead: !headEnded });
          title3 = null;
        } else if (name === "script" && script) {
          if (script.kind === "ld") {
            try {
              page.jsonLd.push({ data: JSON.parse(script.text.replace(/^\s*(?:<!--|\/\/<!\[CDATA\[)|(?:-->|\/\/\]\]>)\s*$/g, "").trim()) });
            } catch (e) {
              page.jsonLd.push({ error: clip(e.message, 140) });
            }
          }
          script = null;
        } else if (name === "style") style = null;
        else if (name === "a" && link2) {
          link2.text = squash(link2.text);
          link2 = null;
        } else if (heading && name === `h${heading.level}`) {
          page.headings.push({ level: heading.level, text: squash(heading.text), alt: squash(heading.alt) });
          heading = null;
        }
        if (name === "p") paragraphs.push("\n");
        if (BLOCK.test(name)) text.push(" ");
      }
    },
    { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true }
  );
  parser.write(html);
  parser.end();
  for (const l of page.links) l.text = squash(l.text);
  page.text = squash(text.join(""));
  page.paragraphs = paragraphs.join("").split("\n").map(squash).filter(Boolean).join("\n");
  for (const f of fields) if (!f.id || !labelsFor.has(f.id)) flag(f.rule, f.where);
  for (const [id, n] of labelsFor) if (n > 1) flag("form-field-multiple-labels", `#${id}`);
  for (const id of referenced) if ((idCount.get(id) ?? 0) > 1) flag("duplicate-id-aria", `#${id}`);
  if (!page.titles.some((t) => t.text)) flag("document-title", "no title");
  if (!mains) flag("landmark-one-main", "no <main>");
  const skip = firstLink?.match(/^#(.+)$/)?.[1];
  if (skip && !page.ids.has(skip)) flag("skip-link", `#${skip}`);
  if (!page.headings.some((h) => h.level === 1 && (h.text || h.alt))) flag("page-has-heading-one", "no <h1>");
  page.headings.forEach((h, i) => {
    if (!h.text && !h.alt) flag("empty-heading", `<h${h.level}>`);
    if (i && h.level > page.headings[i - 1].level + 1) flag("heading-order", `h${page.headings[i - 1].level} \u2192 h${h.level}: ${h.text}`);
  });
  const zoom = page.viewport?.replace(/\s/g, "").toLowerCase() ?? "";
  const most = Number(zoom.match(/maximum-scale=([\d.]+)/)?.[1] ?? 10);
  if (/user-scalable=(no|0)/.test(zoom) || most < 2) flag("meta-viewport", page.viewport);
  else if (most < 5) flag("meta-viewport-large", page.viewport);
  if (/^\s*[1-9]/.test(page.metaRefresh ?? "")) flag("meta-refresh-no-exceptions", page.metaRefresh);
  return page;
}
var HTML_RULES = [
  "html-has-lang",
  "html-lang-valid",
  "html-xml-lang-mismatch",
  "aria-hidden-body",
  "link-name",
  "nested-interactive",
  "image-alt",
  "server-side-image-map",
  "frame-title",
  "frame-title-unique",
  "no-autoplay-audio",
  "tabindex",
  "accesskeys",
  "marquee",
  "blink",
  "valid-lang",
  "landmark-no-duplicate-main",
  "button-name",
  "summary-name",
  "empty-table-header",
  "area-alt",
  "listitem",
  "dlitem",
  "list",
  "input-image-alt",
  "input-button-name",
  "select-name",
  "label",
  "form-field-multiple-labels",
  "duplicate-id-aria",
  "document-title",
  "landmark-one-main",
  "skip-link",
  "page-has-heading-one",
  "empty-heading",
  "heading-order",
  "meta-viewport",
  "meta-viewport-large",
  "meta-refresh-no-exceptions"
];
function countWords(text) {
  if (!/[\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF]/.test(text)) return text ? text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
  let n = 0;
  for (const part of new Intl.Segmenter(void 0, { granularity: "word" }).segment(text)) if (part.isWordLike) n++;
  return n;
}

// src/lib/audit/robots.ts
function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  let current = null;
  let naming = false;
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const at = line.indexOf(":");
    if (at < 0) continue;
    const key = line.slice(0, at).trim().toLowerCase();
    const value = line.slice(at + 1).trim();
    if (key === "sitemap") {
      if (value) sitemaps.push(value);
    } else if (key === "user-agent") {
      if (!naming || !current) groups.push(current = { agents: [], rules: [] });
      current.agents.push(value.toLowerCase());
      naming = true;
    } else if (key === "allow" || key === "disallow") {
      naming = false;
      if (current && value) current.rules.push({ allow: key === "allow", path: value });
    }
  }
  return { groups, sitemaps };
}
function matches(pattern, path2) {
  const end = pattern.endsWith("$");
  const parts = (end ? pattern.slice(0, -1) : pattern).split("*").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${parts.join(".*")}${end ? "$" : ""}`).test(path2);
}
function allowed(robots, agent, url2) {
  const name = agent.toLowerCase();
  const named = robots.groups.filter((g) => g.agents.some((a) => a !== "*" && a !== "" && name.startsWith(a)));
  const groups = named.length ? named : robots.groups.filter((g) => g.agents.includes("*"));
  const { pathname, search } = new URL(url2);
  let best = null;
  for (const rule of groups.flatMap((g) => g.rules)) {
    if (!matches(rule.path, pathname + search)) continue;
    if (!best || rule.path.length > best.path.length || rule.path.length === best.path.length && rule.allow) best = rule;
  }
  return best?.allow ?? true;
}
var AI_CRAWLERS = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended"];

// src/lib/audit/types.ts
var AuditError = class extends Error {
};

// src/lib/audit/crawl.ts
var USER_AGENT = "Mozilla/5.0 (compatible; HOPSiteAudit/1.0; technical SEO audit)";
var MAX_BYTES = 55 * 1024 * 1024;
var MAX_HTML = 5e6;
var MAX_HOPS = 10;
var FILE = /\.(pdf|jpe?g|png|gif|webp|avif|svg|ico|css|js|mjs|json|xml|txt|zip|rar|gz|docx?|xlsx?|pptx?|mp[34]|m4[av]|webm|mov|avi|woff2?|ttf|eot|ics|csv|rss|atom)$/i;
var NOT_A_PAGE = /\/(wp-json|wp-admin|wp-login\.php|xmlrpc\.php|cdn-cgi|feed)(\/|$)|\/feed\/?$/i;
function belongsTo(section, url2) {
  const { pathname } = new URL(url2);
  if (pathname === section || pathname.startsWith(`${section}/`)) return true;
  const name = section.split("/").at(-1).toLowerCase();
  return name.length >= 8 && /[-_]/.test(name) && pathname.toLowerCase().includes(name);
}
var bareHost = (host) => host.toLowerCase().replace(/^www\./, "");
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
function tidy(raw) {
  const url2 = new URL(raw);
  url2.hash = "";
  return url2.href;
}
var challenge = (status, headers, html) => headers["cf-mitigated"] === "challenge" || (status === 403 || status === 503) && /<title>\s*(just a moment|attention required|access denied|security check)/i.test(html.slice(0, 5e3));
async function crawl(startUrl, options) {
  const { fetcher, maxPages, maxMs, onProgress } = options;
  const until = Date.now() + maxMs;
  let workers = options.concurrency ?? 6;
  let turnedAway = 0;
  async function request(url2, method = "GET", ms = 15e3) {
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetcher(url2, { method, redirect: "manual", signal: AbortSignal.timeout(ms), headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en,*;q=0.5" } });
        const headers = Object.fromEntries([...res.headers].map(([k, v]) => [k.toLowerCase(), v]));
        if ((res.status === 429 || res.status === 503) && attempt === 0 && Date.now() < until) {
          workers = Math.min(workers, 2);
          await res.body?.cancel();
          await wait(Math.min(10, Number(headers["retry-after"]) || 3) * 1e3);
          continue;
        }
        const readable2 = method === "GET" && /html|xml|text|json/.test(headers["content-type"] ?? "text/html");
        if (!readable2) {
          await res.body?.cancel();
          return { status: res.status, headers, body: "", bytes: Number(headers["content-length"]) || 0 };
        }
        const data = await take(res, /xml/.test(headers["content-type"] ?? "") ? MAX_BYTES : MAX_HTML);
        const charset = headers["content-type"]?.match(/charset=["']?([\w-]+)/i)?.[1] ?? "utf-8";
        let decoder;
        try {
          decoder = new TextDecoder(charset);
        } catch {
          decoder = new TextDecoder();
        }
        return { status: res.status, headers, body: decoder.decode(data), bytes: data.byteLength };
      } catch (e) {
        const { name, message, cause } = e;
        return { status: 0, headers: {}, body: "", bytes: 0, error: name === "TimeoutError" ? "no answer in time" : typeof cause?.code === "string" && cause.code || cause?.message || message };
      }
    }
  }
  let start = tidy(startUrl);
  let first2 = await request(start);
  for (let hop = 0; hop < MAX_HOPS && first2.status >= 300 && first2.status < 400 && first2.headers.location; hop++) {
    start = tidy(new URL(first2.headers.location, start).href);
    first2 = await request(start);
  }
  if (first2.status === 0) throw new AuditError(`${new URL(start).host} didn't answer (${first2.error}). Check the address, or try again later.`);
  if (challenge(first2.status, first2.headers, first2.body)) throw new AuditError(`${new URL(start).host} only lets browsers in, so it can't be audited from here. Ask the client to let "HOPSiteAudit" through their firewall, or use a Screaming Frog export.`);
  if (first2.status >= 400) throw new AuditError(`${start} answered with error ${first2.status}, so there is nothing to audit.`);
  const origin = new URL(start).origin;
  const host = bareHost(new URL(start).host);
  const section = options.section ?? null;
  const ours = (url2) => bareHost(new URL(url2).host) === host;
  const inSection = (url2) => !section || belongsTo(section, url2);
  const [robotsRes, llms, plain] = await Promise.all([request(`${origin}/robots.txt`, "GET", 8e3), request(`${origin}/llms.txt`, "GET", 8e3), origin.startsWith("https:") ? request(`${origin.replace("https:", "http:")}/`, "GET", 8e3) : null]);
  const isText = (r) => r.status === 200 && Boolean(r.body.trim()) && !/^\s*</.test(r.body);
  const robots = isText(robotsRes) ? parseRobots(robotsRes.body) : null;
  const mayRead = (url2) => !robots || allowed(robots, "HOPSiteAudit", url2) && allowed(robots, "Googlebot", url2);
  const site = {
    start,
    host,
    section,
    robots,
    sitemaps: [],
    llmsTxt: isText(llms),
    httpRedirects: !plain || plain.status === 0 ? null : plain.status >= 300 && plain.status < 400 && /^(https:|\/)/i.test(plain.headers.location ?? ""),
    addresses: /* @__PURE__ */ new Map(),
    complete: false,
    external: /* @__PURE__ */ new Map(),
    externalUnknown: false,
    files: /* @__PURE__ */ new Map()
  };
  if (!mayRead(start)) throw new AuditError(`robots.txt on ${new URL(start).host} doesn't let crawlers read ${start}, so it can't be audited from here.`);
  const readSitemaps = async () => {
    const queue2 = robots?.sitemaps.length ? [...robots.sitemaps] : ["/sitemap.xml", "/sitemap_index.xml", "/wp-sitemap.xml"].map((p) => origin + p);
    const guessed = !robots?.sitemaps.length;
    const done = /* @__PURE__ */ new Set();
    while (queue2.length && done.size < 25 && Date.now() < until) {
      let url2;
      try {
        url2 = tidy(new URL(queue2.shift(), origin).href);
      } catch {
        continue;
      }
      if (done.has(url2)) continue;
      done.add(url2);
      let res = await request(url2);
      for (let hop = 0; hop < 3 && res.status >= 300 && res.status < 400 && res.headers.location; hop++) res = await request(new URL(res.headers.location, url2).href);
      if (res.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(res.body)) continue;
      const locs = [...res.body.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]]+?)\s*(?:\]\]>)?\s*<\/loc>/gi)].map((m) => m[1].replaceAll("&amp;", "&"));
      if (/<sitemapindex\b/i.test(res.body)) queue2.push(...locs);
      else site.sitemaps.push({ url: url2, bytes: res.bytes, urls: locs.flatMap((l) => URL.canParse(l) ? [tidy(l)] : []) });
      if (guessed && site.sitemaps.length + queue2.length > 0 && /<sitemapindex\b/i.test(res.body)) queue2.splice(0, queue2.length, ...locs);
      else if (guessed && site.sitemaps.length) break;
    }
  };
  const at = (url2) => {
    let a = site.addresses.get(url2);
    if (!a) site.addresses.set(url2, a = { url: url2, status: null, blocked: false, redirectTo: null, headers: {}, type: "", bytes: 0, depth: null, inlinks: [], page: null, html: "" });
    return a;
  };
  const queue = [];
  const queued = /* @__PURE__ */ new Set();
  const variants = /* @__PURE__ */ new Map();
  const add = (url2) => {
    if (queued.has(url2) || FILE.test(new URL(url2).pathname) || NOT_A_PAGE.test(new URL(url2).pathname) || !inSection(url2)) return;
    const { search, pathname } = new URL(url2);
    if (search) {
      const n = (variants.get(pathname) ?? 0) + 1;
      variants.set(pathname, n);
      if (n > 5) return;
    }
    queued.add(url2);
    queue.push(url2);
  };
  let pages = 0;
  async function visit(url2) {
    const a = at(url2);
    if (a.status !== null || a.blocked) return;
    if (!mayRead(url2)) {
      a.blocked = true;
      return;
    }
    const res = url2 === start && first2.status ? first2 : await request(url2);
    if (challenge(res.status, res.headers, res.body)) {
      turnedAway++;
      return;
    }
    Object.assign(a, { status: res.status, headers: res.headers, bytes: res.bytes, type: res.headers["content-type"] ?? "", error: res.error });
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      try {
        const to = tidy(new URL(res.headers.location, url2).href);
        a.redirectTo = to;
        if (ours(to)) {
          const target = at(to);
          if (a.depth !== null) target.depth = Math.min(target.depth ?? Infinity, a.depth);
          add(to);
        }
      } catch {
        a.redirectTo = res.headers.location;
      }
      return;
    }
    if (!/html/i.test(a.type || "text/html") || !res.body) return;
    a.page = readPage(res.body, url2);
    a.html = res.body;
    if (res.status === 200) {
      pages++;
      onProgress?.(pages, site.addresses.size);
      for (const l of a.page.links) {
        if (!l.href || !ours(l.href)) continue;
        const target = at(tidy(l.href));
        if (target.url === url2) continue;
        if (target.inlinks.length < 500) target.inlinks.push({ from: url2, nofollow: l.nofollow, text: l.text });
        if (a.depth !== null) target.depth = Math.min(target.depth ?? Infinity, a.depth + 1);
        add(target.url);
      }
    }
  }
  async function drain(limit) {
    const running = /* @__PURE__ */ new Set();
    while ((queue.length || running.size) && turnedAway < 5) {
      if (queue.length && running.size < workers && pages + running.size < limit && Date.now() < until) {
        const job = visit(queue.shift()).finally(() => running.delete(job));
        running.add(job);
      } else if (running.size) await Promise.race(running);
      else break;
    }
    await Promise.all(running);
    return queue.length === 0;
  }
  const sitemapsRead = readSitemaps();
  at(start).depth = 0;
  add(start);
  const linksDone = await drain(maxPages);
  await sitemapsRead;
  site.complete = linksDone && turnedAway === 0 && !section;
  if (linksDone) {
    for (const s of site.sitemaps) for (const url2 of s.urls) if (ours(url2)) add(url2);
    await drain(maxPages);
    queue.length = 0;
  }
  if (turnedAway >= 5 && pages < 5) throw new AuditError(`${new URL(start).host} turns crawlers away after a few pages, so it can't be audited from here. Ask the client to let "HOPSiteAudit" through their firewall, or use a Screaming Frog export.`);
  const named = /* @__PURE__ */ new Set();
  for (const a of site.addresses.values()) {
    if (!a.page) continue;
    const { canonicals: canonicals2, hreflang, next, prev, amphtml } = a.page;
    for (const l of [...canonicals2, ...hreflang, ...next, ...prev]) if (l.href) named.add(tidy(l.href));
    if (amphtml) named.add(tidy(amphtml));
  }
  const extra = [...named].filter((u) => site.addresses.get(u)?.status == null).slice(0, 60);
  await each(extra, workers, until + 1e4, (url2) => visit(url2));
  const unread = [...site.addresses.values()].filter((a) => a.status === null && !a.blocked && a.inlinks.length > 0 && !NOT_A_PAGE.test(new URL(a.url).pathname)).slice(0, 150);
  await each(unread, workers, until + 2e4, async (a) => {
    if (!mayRead(a.url)) {
      a.blocked = true;
      return;
    }
    let res = await request(a.url, "HEAD", 8e3);
    if (res.status >= 400 || res.status === 0) res = await request(a.url, "GET", 8e3);
    if (challenge(res.status, res.headers, res.body)) return;
    Object.assign(a, { status: res.status, headers: res.headers, type: res.headers["content-type"] ?? "", error: res.error });
    if (res.status >= 300 && res.status < 400 && res.headers.location && URL.canParse(res.headers.location, a.url)) a.redirectTo = tidy(new URL(res.headers.location, a.url).href);
  });
  const files2 = /* @__PURE__ */ new Map();
  const outside = /* @__PURE__ */ new Map();
  for (const a of site.addresses.values()) {
    if (a.status !== 200 || !a.page) continue;
    for (const r of a.page.resources) if (r.href && (r.kind === "image" || ours(r.href) && (r.kind === "script" || r.kind === "style"))) {
      if (!files2.has(tidy(r.href))) files2.set(tidy(r.href), { from: a.url, kind: r.kind });
    }
    for (const l of a.page.links) if (l.href && !ours(l.href) && !outside.has(tidy(l.href))) outside.set(tidy(l.href), a.url);
  }
  const some = (list, n) => list.slice(0, n);
  const images = [...files2].filter(([, f]) => f.kind === "image");
  const code = [...files2].filter(([, f]) => f.kind === "script" || f.kind === "style");
  await Promise.all([
    each([...some(images, 120), ...some(code, 40)], workers, until + 25e3, async ([url2, f]) => {
      if (ours(url2) && !mayRead(url2)) return;
      const res = await request(url2, "HEAD", 8e3);
      site.files.set(url2, { ...f, status: res.status, bytes: res.bytes, type: res.headers["content-type"] ?? "" });
    }),
    each(some([...outside], 60), 6, until + 25e3, async ([url2, from]) => {
      let to = url2;
      let res = await request(to, "HEAD", 8e3);
      for (let hop = 0; hop < 5 && res.status >= 300 && res.status < 400 && res.headers.location; hop++) {
        to = new URL(res.headers.location, to).href;
        res = await request(to, "HEAD", 8e3);
      }
      if (res.status >= 400 || res.status === 0) res = await request(to, "GET", 8e3);
      site.external.set(url2, { status: res.status, from });
    })
  ]);
  const silent = [...site.external.values()].filter((e) => e.status === 0).length;
  site.externalUnknown = silent >= 4 && silent > site.external.size / 2;
  return site;
}
async function take(res, limit) {
  const reader = res.body?.getReader();
  const parts = [];
  let size = 0;
  while (reader && size < limit) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    size += value.byteLength;
  }
  if (size >= limit) await reader?.cancel();
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}
async function each(list, workers, until, job) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(workers, list.length) }, async () => {
      while (next < list.length && Date.now() < until) await job(list[next++]);
    })
  );
}

// src/lib/audit/checks.ts
var clip2 = (s, n = 140) => s.length > n ? `${s.slice(0, n - 1)}\u2026` : s;
var path = (url2) => {
  const u = new URL(url2);
  return clip2(decodeURI(u.pathname + u.search), 90);
};
var directives = (a) => {
  const header = (a.headers["x-robots-tag"] ?? "").toLowerCase();
  return [...a.page.robots.map((r) => r.text), header].flatMap((t) => t.split(",").map((d) => d.trim().replace(/^(googlebot|robots)\s*:\s*/, ""))).filter(Boolean);
};
var says = (a, ...names) => directives(a).some((d) => names.includes(d.split(":")[0].trim()));
var noindexed = (a) => says(a, "noindex", "none");
var headerCanonicals = (a) => [...(a.headers.link ?? "").matchAll(/<([^>]+)>\s*;[^,]*rel="?canonical"?/gi)].map((m) => ({ raw: m[1], href: URL.canParse(m[1], a.url) ? new URL(m[1], a.url).href : null, inHead: true, extra: [] }));
var canonicals = (a) => [...a.page.canonicals, ...headerCanonicals(a)];
var canonicalOf = (a) => {
  const urls = [...new Set(canonicals(a).filter((l) => l.inHead && l.href && !l.raw.includes("#") && !l.extra.length).map((l) => tidy(l.href)))];
  return urls.length === 1 ? urls[0] : null;
};
var canonicalised = (a) => {
  const c = canonicalOf(a);
  return c !== null && c !== a.url;
};
var readable = (site, url2) => !site.robots || allowed(site.robots, "Googlebot", url2);
var isRead = (a) => a?.page != null && a.status === 200;
function whyNot(site, url2) {
  const a = site.addresses.get(url2);
  if (!a) return null;
  if (a.blocked) return "blocked by robots.txt";
  if (a.status === null) return null;
  if (a.status === 0) return "no answer";
  if (a.redirectTo) return "redirects";
  if (a.status !== 200) return `error ${a.status}`;
  if (isRead(a) && noindexed(a)) return "noindex";
  if (isRead(a) && canonicalised(a)) return `canonical to ${path(canonicalOf(a))}`;
  return null;
}
var hit = (url2, said) => {
  if (!said) return [];
  if (typeof said === "object") return [{ url: url2, note: clip2(said.note), items: said.items.map((i) => clip2(i, 160)) }];
  return [{ url: url2, ...typeof said === "string" ? { note: clip2(said) } : {} }];
};
var several = (list, one, show) => {
  if (!list.length) return null;
  const items = [...new Set(list.map(show))];
  return { note: count(list.length, one), items };
};
var on = (list, test) => (c) => ({
  of: (list === "amp" ? c.pages : c[list]).length,
  hits: c[list].flatMap((a) => hit(a.url, test(a, c)))
});
var addresses = (test, among = () => true) => (c) => {
  const list = c.all.filter(among);
  return {
    of: list.length,
    hits: list.flatMap((a) => hit(a.url, test(a, c)))
  };
};
var tried = (a) => a.status !== null || a.blocked;
var linkedFrom = (a) => a.inlinks[0] ? `linked from ${path(a.inlinks[0].from)}` : "";
var withLinks = (a, note) => {
  const from = [...new Set(a.inlinks.map((l) => `${path(l.from)}${l.text ? ` \u201C${clip2(l.text, 60)}\u201D` : ""}`))];
  return from.length ? { note: `${note}, linked from ${from.length === 1 ? from[0] : count(new Set(a.inlinks.map((l) => l.from)).size, "page")}`, items: from.length > 1 ? from.map((f) => `from ${f}`) : [] } : note;
};
var shared = (value) => (c) => {
  const groups = /* @__PURE__ */ new Map();
  for (const a of c.indexable) {
    const v = value(a).toLowerCase();
    if (v) groups.set(v, [...groups.get(v) ?? [], a]);
  }
  return { of: c.indexable.length, hits: [...groups.values()].filter((g) => g.length > 1).sort((a, b) => b.length - a.length).flatMap((g) => g.map((a) => ({ url: a.url, note: clip2(`${g.length} pages: \u201C${value(a)}\u201D`) }))) };
};
var count = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
var quoted = (s, unit = "characters") => `${s.length} ${unit}: \u201C${s}\u201D`;
var WIDTHS = Object.fromEntries(
  [
    [191, "'"],
    [222, "ijl"],
    [260, "|"],
    [278, " !,./:;I[\\]ft"],
    [333, "()-`r"],
    [334, "{}"],
    [355, '"'],
    [389, "*"],
    [469, "^"],
    [500, "ckvxyzJs"],
    [556, "#$0123456789?_abdeghnopquL"],
    [584, "+<=>~"],
    [611, "FTZ"],
    [667, "&ABEKPSVXY"],
    [722, "CDHNRUw"],
    [778, "GOQ"],
    [833, "Mm"],
    [889, "%"],
    [944, "W"],
    [1015, "@"]
  ].flatMap(([w, chars]) => [...chars].map((ch) => [ch, w]))
);
var pixels = (text, size) => Math.round([...text.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "")].reduce((n, ch) => n + (WIDTHS[ch] ?? (/[\u2E80-\u9FFF\uAC00-\uD7AF\u3040-\u30FF]/.test(ch) ? 1e3 : 556)), 0) * size / 1e3);
var titlePixels = (t) => pixels(t, 20);
var descriptionPixels = (t) => pixels(t, 14);
var syllables = (word) => Math.max(1, (word.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g) ?? []).length);
function readingEase(p) {
  if (!/^en\b/i.test(p.lang || "")) return null;
  const words = p.paragraphs.match(/[A-Za-z][A-Za-z'’-]*/g) ?? [];
  if (words.length < 150) return null;
  const sentences = p.paragraphs.split(/[.!?]+(?:\s|$)|\n/).filter((s) => /[a-z]{2}/i.test(s)).length;
  return Math.round(206.835 - 1.015 * (words.length / sentences) - 84.6 * (words.reduce((n, w) => n + syllables(w), 0) / words.length));
}
var hash = (s, seed) => {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
};
function signature(text) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.length < 50) return null;
  const sig = new Uint32Array(128).fill(4294967295);
  for (let i = 0; i + 3 <= words.length; i++) {
    const a = hash(`${words[i]} ${words[i + 1]} ${words[i + 2]}`, 2166136261);
    const b = (Math.imul(a ^ a >>> 15, 2246822507) | 1) >>> 0;
    for (let k = 0; k < sig.length; k++) {
      const v = a + Math.imul(k, b) >>> 0;
      if (v < sig[k]) sig[k] = v;
    }
  }
  return sig;
}
function nearDuplicates(pages) {
  const sigs = pages.map((a) => ({ a, sig: signature(a.page.text) }));
  const out = /* @__PURE__ */ new Map();
  for (let i = 0; i < sigs.length; i++)
    for (let j = i + 1; j < sigs.length; j++) {
      const [x, y] = [sigs[i].sig, sigs[j].sig];
      if (!x || !y) continue;
      let same = 0;
      for (let k = 0; k < x.length; k++) if (x[k] === y[k]) same++;
      if (same / x.length < 0.9) continue;
      if (!out.has(sigs[i].a.url)) out.set(sigs[i].a.url, sigs[j].a.url);
      if (!out.has(sigs[j].a.url)) out.set(sigs[j].a.url, sigs[i].a.url);
    }
  return out;
}
var REQUIRED = {
  Product: ["name", "review|aggregateRating|offers"],
  Event: ["name", "startDate", "location"],
  FAQPage: ["mainEntity"],
  BreadcrumbList: ["itemListElement"],
  JobPosting: ["title", "description", "datePosted", "hiringOrganization"],
  LocalBusiness: ["name", "address"],
  Hotel: ["name", "address"],
  Restaurant: ["name", "address"],
  Recipe: ["name", "image"],
  VideoObject: ["name", "thumbnailUrl", "uploadDate"]
};
function missingProperties(p) {
  const out = [];
  const look = (v, top) => {
    if (Array.isArray(v)) return v.forEach((x) => look(x, top));
    if (!v || typeof v !== "object") return;
    const o = v;
    if (Array.isArray(o["@graph"])) look(o["@graph"], true);
    if (!top) return;
    for (const type of [o["@type"]].flat()) {
      const need = typeof type === "string" && Object.hasOwn(REQUIRED, type) ? REQUIRED[type] : [];
      const gone = need.filter((n) => !n.split("|").some((k) => o[k] !== void 0 && o[k] !== null && o[k] !== ""));
      if (gone.length) out.push(`${type}: no ${gone.map((g) => g.split("|").join(" or ")).join(", ")}`);
    }
  };
  for (const block of p.jsonLd) if ("data" in block) look(block.data, true);
  return out;
}
var language = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });
var region = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
var NOT_REGIONS = /* @__PURE__ */ new Set(["UK", "EU", "UN", "EZ"]);
function validHreflang(code) {
  if (/^x-default$/i.test(code)) return true;
  const m = code.match(/^([a-z]{2})(?:-([a-z]{4}))?(?:-([a-z]{2}))?$/i);
  if (!m) return false;
  try {
    return language.of(m[1].toLowerCase()) !== void 0 && (!m[3] || !NOT_REGIONS.has(m[3].toUpperCase()) && region.of(m[3].toUpperCase()) !== void 0);
  } catch {
    return false;
  }
}
var versions = (a) => a.page.hreflang.flatMap((h) => h.href ? [{ lang: h.lang.toLowerCase(), url: tidy(h.href) }] : []);
var partners = (a, c) => versions(a).flatMap((v) => {
  const other = c.site.addresses.get(v.url);
  return v.url !== a.url && isRead(other) ? [{ ...v, other, back: versions(other).filter((b) => b.url === a.url || b.url === canonicalOf(a)) }] : [];
});
var sameLanguage = (a, b) => a.toLowerCase().split(/[-_]/)[0] === b.toLowerCase().split(/[-_]/)[0];
var link = (l) => `${l.raw}${l.text ? ` \u201C${clip2(l.text, 60)}\u201D` : ""}`;
var VAGUE = /^(click( here)?|here|more|read more|learn more|find out more|see more|view more|view|details|more info(rmation)?|this|this page|link|go|continue|xem( thêm)?|xem chi tiết|chi tiết|tại đây|đọc tiếp|tìm hiểu thêm)\W*$/i;
var internal = (a, c) => a.page.links.filter((l) => l.href && new URL(l.href).host.replace(/^www\./, "") === c.site.host);
var onward = (a, c) => internal(a, c).filter((l) => tidy(l.href) !== a.url);
var outbound = (a, c) => a.page.links.filter((l) => l.href && new URL(l.href).host.replace(/^www\./, "") !== c.site.host);
var redirectChain = (site, a) => {
  const hops = [a.url];
  let next = a.redirectTo;
  while (next && hops.length < 12) {
    if (hops.includes(next)) return { hops: [...hops, next], loop: true };
    hops.push(next);
    next = site.addresses.get(next)?.redirectTo ?? null;
  }
  return { hops, loop: false };
};
var follow = (a, key) => a.page[key].flatMap((l) => l.href ? [tidy(l.href)] : []);
var series = (a) => [...follow(a, "next"), ...follow(a, "prev")];
var lacks = (header, ok = Boolean) => on("pages", (a) => !ok(a.headers[header] ?? ""));
var outsideHead = (pick) => on("pages", (a) => {
  const tags = pick(a.page);
  return tags.length > 0 && !tags.some((x) => x.inHead) && (a.page.invalidInHead ? `after <${a.page.invalidInHead}> in the head` : true);
});
var directive = (...names) => on("pages", (a) => says(a, ...names) && directives(a).join(", "));
var title = (a) => a.page.titles.find((t) => t.text)?.text ?? "";
var description = (a) => a.page.descriptions.find((t) => t.text)?.text ?? "";
var headings = (a, level) => a.page.headings.filter((h) => h.level === level && (h.text || h.alt));
var first = (a, level) => headings(a, level)[0]?.text ?? "";
var url = (test) => addresses((a) => test(new URL(a.url), a.url) && (linkedFrom(a) || true), (a) => isRead(a) || a.blocked);
var files = (test, kinds) => (c) => {
  const list = [...c.site.files].filter(([, f]) => kinds.includes(f.kind));
  return { of: list.length, hits: list.flatMap(([u, f]) => test(f, u) ? [{ url: u, note: clip2(`${test(f, u)}, on ${path(f.from)}`) }] : []) };
};
var REFUSED = /* @__PURE__ */ new Set([401, 403, 405, 406, 429, 451, 503, 999]);
var external = (test, say) => (c) => ({
  of: c.site.external.size,
  hits: [...c.site.external].filter(([, e]) => !REFUSED.has(e.status) && test(e.status)).map(([u, e]) => ({ url: u, note: clip2(`${say(e.status)}, linked from ${path(e.from)}`) }))
});
var kb = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`;
var whole = (hits) => ({ hits, of: 1 });
var ampOnly = (test) => on("amp", test);
var CHECKS = {
  /* Response codes */
  "response-codes/internal-no-response": addresses((a) => a.status === 0 && withLinks(a, a.error ?? "no answer"), tried),
  "response-codes/internal-client-error-4xx": addresses((a) => a.status !== null && a.status >= 400 && a.status < 500 && a.status !== 429 && withLinks(a, `error ${a.status}`), tried),
  "response-codes/internal-server-error-5xx": addresses((a) => a.status !== null && a.status >= 500 && withLinks(a, `error ${a.status}`), tried),
  "response-codes/internal-redirect-loop": addresses((a, c) => a.redirectTo !== null && redirectChain(c.site, a).loop, tried),
  "response-codes/internal-blocked-by-robots-txt": addresses((a) => a.blocked && withLinks(a, "blocked"), tried),
  "response-codes/internal-blocked-resource": on("pages", (a, c) => {
    const blocked = a.page.resources.filter((r) => r.href && r.kind !== "frame" && new URL(r.href).host.replace(/^www\./, "") === c.site.host && !readable(c.site, r.href)).map((r) => path(r.href));
    return several(blocked, "file", (b) => b);
  }),
  "response-codes/internal-redirect-chains": addresses((a, c) => {
    const { hops, loop } = redirectChain(c.site, a);
    return !loop && hops.length > 2 && hops.map(path).join(" \u2192 ");
  }, tried),
  "response-codes/internal-redirection-3xx": addresses((a) => a.redirectTo !== null && a.inlinks.length > 0 && withLinks(a, `${a.status} to ${a.redirectTo}`), tried),
  "response-codes/internal-redirection-meta-refresh": on("pages", (a) => /url\s*=/i.test(a.page.metaRefresh ?? "") && a.page.metaRefresh),
  "response-codes/internal-redirection-http-refresh": on("pages", (a) => a.headers.refresh),
  "response-codes/external-no-response": external((s) => s === 0, () => "no answer"),
  "response-codes/external-client-error-4xx": external((s) => s >= 400 && s < 500, (s) => `error ${s}`),
  "response-codes/external-server-error-5xx": external((s) => s >= 500, (s) => `error ${s}`),
  /* Security */
  "security/http-urls": (c) => {
    const linked = c.all.filter((a) => a.url.startsWith("http:") && (a.inlinks.length > 0 || a.status === 200)).map((a) => ({ url: a.url, note: linkedFrom(a) || void 0 }));
    const open2 = c.site.httpRedirects === false ? [{ url: c.site.start.replace(/^https:\/\/([^/]+).*/, "http://$1/"), note: "doesn't redirect to https" }] : [];
    return { of: c.all.length, hits: [...open2, ...linked] };
  },
  "security/mixed-content": on("pages", (a) => {
    const http = a.url.startsWith("https:") ? a.page.resources.filter((r) => /^http:/i.test(r.raw)).map((r) => r.raw) : [];
    return several(http, "file", (h) => h);
  }),
  "security/form-url-insecure": on("pages", (a) => several(a.page.forms.filter((f) => /^http:/i.test(f)), "form", (f) => f)),
  "security/form-on-http-url": on("pages", (a) => a.url.startsWith("http:") && a.page.forms.length > 0),
  "security/missing-hsts-header": on("pages", (a) => a.url.startsWith("https:") && !a.headers["strict-transport-security"]),
  "security/unsafe-cross-origin-links": on("pages", (a, c) => {
    const bad = outbound(a, c).filter((l) => l.newTab && !l.noopener);
    return several(bad, "link", link);
  }),
  "security/protocol-relative-resource-links": on("pages", (a) => several(a.page.resources.filter((r) => /^\/\//.test(r.raw)), "file", (r) => r.raw)),
  "security/missing-content-security-policy-header": lacks("content-security-policy"),
  "security/missing-x-content-type-options-header": lacks("x-content-type-options", (v) => /nosniff/i.test(v)),
  "security/missing-x-frames-options-header": on("pages", (a) => !/deny|sameorigin/i.test(a.headers["x-frame-options"] ?? "") && !/frame-ancestors/i.test(a.headers["content-security-policy"] ?? "")),
  "security/missing-secure-referrer-policy-header": lacks("referrer-policy", (v) => /no-referrer|strict-origin|same-origin/i.test(v)),
  "security/bad-content-type": files((f, u) => {
    const ext = new URL(u).pathname.match(/\.(jpe?g|png|gif|webp|avif|svg|css|m?js)$/i)?.[1].toLowerCase();
    if (!ext || f.status !== 200 || !f.type) return null;
    const ok = ext === "css" ? /text\/css/i : /js$/.test(ext) ? /javascript|ecmascript/i : /^image\//i;
    return ok.test(f.type) ? null : `sent as ${f.type}`;
  }, ["image", "script", "style"]),
  /* Addresses */
  "url/multiple-slashes": url((u) => /\/\//.test(u.pathname)),
  "url/contains-a-space": url((_, raw) => /%20| /.test(new URL(raw).pathname)),
  "url/broken-bookmark": on("pages", (a, c) => {
    const broken = internal(a, c).filter((l) => {
      const hashPart = new URL(l.href).hash.slice(1);
      if (!hashPart || /^top$|^!|[/=&:]/i.test(hashPart)) return false;
      const target = c.site.addresses.get(tidy(l.href));
      let id = hashPart;
      try {
        id = decodeURIComponent(hashPart);
      } catch {
      }
      return isRead(target) && !target.page.ids.has(id) && !target.page.ids.has(hashPart);
    });
    return several(broken, "link", link);
  }),
  "url/non-ascii-characters": url((u) => /%[89a-f][0-9a-f]/i.test(u.pathname)),
  "url/uppercase": url((u) => /[A-Z]/.test(u.pathname.replace(/%[0-9A-F]{2}/gi, ""))),
  "url/repetitive-path": url((u) => {
    const parts = u.pathname.split("/").filter(Boolean);
    return new Set(parts).size < parts.length;
  }),
  "url/internal-search": url((u) => /\/search(\/|$)/i.test(u.pathname) || /[?&](s|q|query|search|keyword)=/i.test(u.search)),
  "url/parameters": url((u) => u.search.length > 1),
  "url/ga-tracking-parameters": url((u) => /[?&](utm_\w+|_ga|_gl|gclid)=/i.test(u.search)),
  "url/underscores": url((u) => u.pathname.includes("_")),
  "url/over-115-characters": url((_, raw) => raw.length > 115),
  /* Titles */
  "page-titles/page-title-missing": on("indexable", (a) => !title(a)),
  "page-titles/multiple": on("indexable", (a) => a.page.titles.length > 1 && several(a.page.titles, "title", (t) => t.text)),
  "page-titles/page-title-outside-head": outsideHead((p) => p.titles),
  "page-titles/duplicate": shared(title),
  "page-titles/over-60-characters": on("indexable", (a) => title(a).length > 60 && quoted(title(a))),
  "page-titles/below-30-characters": on("indexable", (a) => title(a) !== "" && title(a).length < 30 && quoted(title(a))),
  "page-titles/over-561-pixels": on("indexable", (a) => titlePixels(title(a)) > 561 && `about ${titlePixels(title(a))} px: \u201C${title(a)}\u201D`),
  "page-titles/below-200-pixels": on("indexable", (a) => title(a) !== "" && titlePixels(title(a)) < 200 && `about ${titlePixels(title(a))} px: \u201C${title(a)}\u201D`),
  "page-titles/same-as-h1": on("indexable", (a) => title(a) !== "" && title(a).toLowerCase() === first(a, 1).toLowerCase() && `\u201C${title(a)}\u201D`),
  /* Meta descriptions */
  "meta-description/meta-description-multiple": on("indexable", (a) => a.page.descriptions.length > 1 && several(a.page.descriptions, "description", (d) => d.text)),
  "meta-description/meta-description-outside-head": outsideHead((p) => p.descriptions),
  "meta-description/meta-description-missing": on("indexable", (a) => !description(a)),
  "meta-description/meta-description-duplicate": shared(description),
  "meta-description/over-155-characters": on("indexable", (a) => description(a).length > 155 && quoted(description(a))),
  "meta-description/below-70-characters": on("indexable", (a) => description(a) !== "" && description(a).length < 70 && quoted(description(a))),
  "meta-description/over-985-pixels": on("indexable", (a) => descriptionPixels(description(a)) > 985 && `about ${descriptionPixels(description(a))} px`),
  "meta-description/below-400-pixels": on("indexable", (a) => description(a) !== "" && descriptionPixels(description(a)) < 400 && `about ${descriptionPixels(description(a))} px: \u201C${description(a)}\u201D`),
  /* Headings */
  "h1/h1-missing": on("indexable", (a) => !headings(a, 1).length),
  "h1/h1-multiple": on("indexable", (a) => headings(a, 1).length > 1 && several(headings(a, 1), "H1", (h) => h.text || h.alt)),
  "h1/alt-text-in-h1": on("indexable", (a) => headings(a, 1).find((h) => h.alt)?.alt),
  "h1/h1-non-sequential": on("indexable", (a) => headings(a, 1).length > 0 && a.page.headings[0].level !== 1 && `h${a.page.headings[0].level} first: \u201C${a.page.headings[0].text}\u201D`),
  "h1/h1-duplicate": shared((a) => first(a, 1)),
  "h1/h1-over-70-characters": on("indexable", (a) => first(a, 1).length > 70 && quoted(first(a, 1))),
  "h2/h2-missing": on("indexable", (a) => !headings(a, 2).length),
  "h2/h2-multiple": on("indexable", (a) => headings(a, 2).length > 1 && several(headings(a, 2), "H2", (h) => h.text || h.alt)),
  "h2/h2-non-sequential": on("indexable", (a) => {
    const i = a.page.headings.findIndex((h) => h.level === 1);
    const next = a.page.headings[i + 1];
    return i >= 0 && next && next.level > 2 && headings(a, 2).length > 0 && `h${next.level} after the H1: \u201C${next.text}\u201D`;
  }),
  "h2/h2-duplicate": shared((a) => first(a, 2)),
  "h2/h2-over-70-characters": on("indexable", (a) => {
    const long = headings(a, 2).filter((h) => h.text.length > 70);
    return several(long, "H2", (h) => `${h.text.length} characters: ${h.text}`);
  }),
  /* Content */
  "content/exact-duplicates": (c) => {
    const groups = /* @__PURE__ */ new Map();
    for (const a of c.indexable) groups.set(a.html, [...groups.get(a.html) ?? [], a]);
    return { of: c.indexable.length, hits: [...groups.values()].filter((g) => g.length > 1).flatMap((g) => g.map((a) => ({ url: a.url, note: `same as ${path(g.find((b) => b !== a).url)}` }))) };
  },
  "content/soft-404-pages": on("pages", (a) => {
    const said = [title(a), first(a, 1)].find((t) => /\b404\b|(page|site|trang)\b.{0,25}(not found|can.?t be found|doesn.?t exist|no longer (available|exists)|không (tìm thấy|tồn tại))|^(not found|không tìm thấy)/i.test(t));
    return said && `\u201C${said}\u201D`;
  }),
  "content/lorem-ipsum-placeholder": on("pages", (a) => /lorem ipsum dolor/i.test(a.page.text)),
  "content/near-duplicates": on("indexable", (a, c) => {
    const other = c.content.get(a.url)?.near;
    return other && c.site.addresses.get(other)?.html !== a.html && `very like ${path(other)}`;
  }),
  "content/low-content-pages": on("indexable", (a, c) => {
    const { words } = c.content.get(a.url);
    return words < 200 && count(words, "word");
  }),
  "content/readability-difficult": on("indexable", (a) => {
    const s = readingEase(a.page);
    return s !== null && s >= 30 && s < 50 && `Flesch score ${s}`;
  }),
  "content/readability-very-difficult": on("indexable", (a) => {
    const s = readingEase(a.page);
    return s !== null && s < 30 && `Flesch score ${s}`;
  }),
  /* Images */
  "images/missing-alt-text": on("pages", (a) => {
    return several(a.page.images.filter((i) => i.alt === ""), "image", (i) => i.src);
  }),
  "images/missing-alt-attribute": on("pages", (a) => {
    return several(a.page.images.filter((i) => i.alt === null), "image", (i) => i.src);
  }),
  "images/background-images": on("pages", (a) => several(a.page.backgrounds, "image", (b) => b)),
  "images/over-100-kb": files((f) => f.status === 200 && f.bytes > 1e5 ? kb(f.bytes) : null, ["image"]),
  "images/alt-text-over-100-characters": on("pages", (a) => {
    return several(a.page.images.filter((i) => (i.alt?.length ?? 0) > 100), "image", (i) => `${i.alt.length} characters: ${i.alt}`);
  }),
  "images/missing-size-attributes": on("pages", (a) => {
    return several(a.page.images.filter((i) => !i.sized), "image", (i) => i.src);
  }),
  "images/missing-image-title": on("pages", (a) => {
    return several(a.page.images.filter((i) => !i.title), "image", (i) => i.src);
  }),
  /* Canonicals */
  "canonicals/multiple-conflicting": on("pages", (a) => {
    const urls = [...new Set(canonicals(a).map((l) => l.href ?? l.raw))];
    return urls.length > 1 && several(urls, "canonical", (u) => u);
  }),
  "canonicals/non-indexable-canonical": on("pages", (a, c) => {
    const target = canonicalOf(a);
    const why = target && target !== a.url ? whyNot(c.site, target) : null;
    return why && `${path(target)}: ${why}`;
  }),
  "canonicals/invalid-attribute-in-annotation": on("pages", (a) => {
    const bad = a.page.canonicals.find((l) => l.extra.length);
    return bad && `has ${bad.extra.join(", ")}`;
  }),
  "canonicals/contains-fragment-url": on("pages", (a) => canonicals(a).find((l) => l.raw.includes("#"))?.raw),
  "canonicals/canonicals-outside-head": outsideHead((p) => p.canonicals),
  "canonicals/canonicalised": on("pages", (a) => canonicalised(a) && `to ${canonicalOf(a)}`),
  "canonicals/canonical-missing": on("pages", (a) => !noindexed(a) && !canonicals(a).length),
  "canonicals/unlinked": on("pages", (a, c) => {
    const target = canonicalOf(a);
    return target !== null && target !== a.url && c.site.addresses.has(target) && !c.site.addresses.get(target).inlinks.length && target !== c.site.start && target;
  }),
  "canonicals/canonical-multiple": on("pages", (a) => canonicals(a).length > 1 && `${canonicals(a).length} canonicals`),
  "canonicals/canonical-is-relative": on("pages", (a) => canonicals(a).find((l) => l.raw.trim() && !/^https?:\/\//i.test(l.raw.trim()))?.raw),
  /* Pagination */
  "pagination/pagination-url-not-in-anchor-tag": on("pages", (a) => {
    const links = new Set(a.page.links.flatMap((l) => l.href ? [tidy(l.href)] : []));
    return series(a).find((u) => !links.has(u));
  }),
  "pagination/non-200-pagination-urls": on("pages", (a, c) => {
    const bad = series(a).find((u) => {
      const t = c.site.addresses.get(u);
      return t && (t.blocked || t.status !== null && t.status !== 200);
    });
    return bad && `${path(bad)}: ${whyNot(c.site, bad)}`;
  }),
  "pagination/unlinked-pagination-urls": on("pages", (a, c) => series(a).find((u) => c.site.addresses.has(u) && !c.site.addresses.get(u).inlinks.length)),
  "pagination/multiple-pagination-urls": on("pages", (a) => (a.page.next.length > 1 || a.page.prev.length > 1) && `${a.page.next.length} next, ${a.page.prev.length} prev`),
  "pagination/pagination-loop": on("pages", (a, c) => {
    const visited = /* @__PURE__ */ new Set([a.url]);
    let next = follow(a, "next")[0];
    while (next) {
      if (visited.has(next)) return next === a.url && [...visited].map(path).join(" \u2192 ");
      visited.add(next);
      const t = c.site.addresses.get(next);
      next = isRead(t) ? follow(t, "next")[0] : "";
    }
    return false;
  }),
  "pagination/sequence-error": on("pages", (a, c) => {
    const after = c.site.addresses.get(follow(a, "next")[0] ?? "");
    return isRead(after) && !follow(after, "prev").includes(a.url) && `${path(after.url)} doesn't name this page as prev`;
  }),
  "pagination/non-indexable": on("pages", (a, c) => series(a).length > 0 && whyNot(c.site, a.url)),
  /* Directives */
  "directives/directive-outside-head": outsideHead((p) => p.robots),
  "directives/noimageindex": directive("noimageindex"),
  "directives/noindex": directive("noindex"),
  "directives/nofollow": directive("nofollow"),
  "directives/none": directive("none"),
  "directives/unavailable-after": directive("unavailable_after"),
  "directives/nosnippet": directive("nosnippet"),
  "directives/noodp": directive("noodp"),
  "directives/noydir": directive("noydir"),
  "directives/notranslate": directive("notranslate"),
  /* hreflang */
  "hreflang/non-200-hreflang-urls": on("pages", (a, c) => {
    const bad = versions(a).find((v) => {
      const t = c.site.addresses.get(v.url);
      return t && (t.blocked || t.status !== null && t.status !== 200);
    });
    return bad && `${bad.lang} ${bad.url}: ${whyNot(c.site, bad.url)}`;
  }),
  "hreflang/missing-return-links": on("pages", (a, c) => {
    const bad = partners(a, c).find((p) => !p.back.length);
    return bad && `${bad.url} doesn't link back`;
  }),
  "hreflang/inconsistent-language-region-confirmation-links": on("pages", (a, c) => {
    const own = versions(a).filter((v) => v.url === a.url && v.lang !== "x-default").map((v) => v.lang);
    const bad = partners(a, c).find((p) => own.length > 0 && p.back.some((b) => b.lang !== "x-default" && !own.includes(b.lang)));
    return bad && `${own.join(", ")} here, ${bad.back.map((b) => b.lang).join(", ")} on ${path(bad.url)}`;
  }),
  "hreflang/non-canonical-return-links": on("pages", (a, c) => {
    const bad = partners(a, c).find((p) => canonicalised(p.other));
    return bad && `${path(bad.url)} has another canonical`;
  }),
  "hreflang/noindex-returns-links": on("pages", (a, c) => {
    const bad = partners(a, c).find((p) => noindexed(p.other));
    return bad && `${path(bad.url)} is noindex`;
  }),
  "hreflang/incorrect-language-region-codes": on("pages", (a) => several(a.page.hreflang.filter((h) => !validHreflang(h.lang)), "code", (h) => `${h.lang} for ${h.raw}`)),
  "hreflang/multiple-entries": on("pages", (a) => {
    const by = /* @__PURE__ */ new Map();
    for (const v of versions(a)) by.set(v.lang, (by.get(v.lang) ?? /* @__PURE__ */ new Set()).add(v.url));
    const twice = [...by].find(([, urls]) => urls.size > 1);
    return twice && `${twice[0]}: ${twice[1].size} addresses`;
  }),
  "hreflang/self-reference-only": on("pages", (a) => versions(a).length > 0 && versions(a).every((v) => v.url === a.url)),
  "hreflang/not-using-canonical": on("pages", (a) => {
    const target = canonicalOf(a);
    return versions(a).length > 0 && target !== null && !versions(a).some((v) => v.url === target);
  }),
  "hreflang/hreflang-outside-head": outsideHead((p) => p.hreflang),
  "hreflang/unlinked-hreflang-urls": on("pages", (a, c) => versions(a).find((v) => c.site.addresses.has(v.url) && v.url !== c.site.start && !c.site.addresses.get(v.url).inlinks.length)?.url),
  "hreflang/mismatch-with-html-lang-attribute": on("pages", (a) => {
    const own = versions(a).filter((v) => v.url === a.url && v.lang !== "x-default");
    return a.page.lang !== "" && own.length > 0 && !own.some((v) => sameLanguage(v.lang, a.page.lang)) && `lang="${a.page.lang}", hreflang ${own.map((v) => v.lang).join(", ")}`;
  }),
  "hreflang/missing-self-reference": on("pages", (a) => versions(a).length > 0 && !versions(a).some((v) => v.url === a.url)),
  "hreflang/missing-x-default": on("pages", (a) => versions(a).length > 0 && !versions(a).some((v) => v.lang === "x-default")),
  /* JavaScript: the two that show in the HTML */
  "javascript/uses-old-ajax-crawling-scheme-urls": on("pages", (a) => several(a.page.links.filter((l) => l.raw.includes("#!")), "link", link)),
  "javascript/uses-old-ajax-crawling-scheme-meta-fragment-tag": on("pages", (a) => a.page.metaFragment),
  /* Links */
  "links/pages-with-empty-anchor-tags": on("pages", (a) => a.page.emptyLinks > 0 && count(a.page.emptyLinks, "link")),
  "links/outlinks-to-localhost": on("pages", (a) => several(a.page.links.filter((l) => /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/i.test(l.raw)), "link", link)),
  "links/pages-with-uncrawlable-internal-outlinks": on("pages", (a) => several(a.page.scriptLinks, "link", (l) => l)),
  "links/pages-without-internal-outlinks": on("pages", (a, c) => !onward(a, c).length),
  "links/non-indexable-page-inlinks-only": on("indexable", (a, c) => a.inlinks.length > 0 && a.inlinks.length < 500 && a.inlinks.every((l) => whyNot(c.site, l.from)) && linkedFrom(a)),
  "links/internal-nofollow-outlinks": on("pages", (a, c) => {
    return several(onward(a, c).filter((l) => l.nofollow), "link", link);
  }),
  "links/pages-with-high-external-outlinks": on("pages", (a, c) => {
    const n = outbound(a, c).filter((l) => !l.nofollow).length;
    return n > 100 && count(n, "link");
  }),
  "links/pages-with-high-internal-outlinks": on("pages", (a, c) => {
    const n = internal(a, c).filter((l) => !l.nofollow).length;
    return n > 1e3 && count(n, "link");
  }),
  "links/follow-nofollow-internal-inlinks-to-page": on("pages", (a) => a.inlinks.some((l) => l.nofollow) && a.inlinks.some((l) => !l.nofollow)),
  "links/internal-nofollow-inlinks-only": on("pages", (a) => a.inlinks.length > 0 && a.inlinks.every((l) => l.nofollow)),
  "links/pages-with-high-crawl-depth": on("pages", (a) => (a.depth ?? 0) >= 4 && `${a.depth} clicks`),
  "links/internal-outlinks-with-no-anchor-text": on("pages", (a, c) => {
    return several(onward(a, c).filter((l) => !l.text), "link", link);
  }),
  "links/non-descriptive-anchor-text-in-internal-outlinks": on("pages", (a, c) => {
    return several(onward(a, c).filter((l) => VAGUE.test(l.text)), "link", link);
  }),
  /* AMP */
  "amp/non-200-response": on("pages", (a, c) => {
    const why = a.page.amphtml ? whyNot(c.site, tidy(a.page.amphtml)) : null;
    return why && /error|answer|redirects|robots/.test(why) && `${a.page.amphtml}: ${why}`;
  }),
  "amp/missing-non-amp-return-link": ampOnly((a, c) => {
    const main2 = c.site.addresses.get(canonicalOf(a) ?? "");
    return isRead(main2) && main2.url !== a.url && (!main2.page.amphtml || tidy(main2.page.amphtml) !== a.url) && path(main2.url);
  }),
  "amp/missing-canonical-to-non-amp": ampOnly((a, c) => {
    const main2 = c.site.addresses.get(canonicalOf(a) ?? "");
    return isRead(main2) && main2.url !== a.url && main2.page.amp.isAmp && path(main2.url);
  }),
  "amp/amp-non-indexable-canonical": ampOnly((a, c) => {
    const main2 = canonicalOf(a);
    return main2 !== null && main2 !== a.url && whyNot(c.site, main2);
  }),
  "amp/missing-htmlamp-tag": ampOnly((a) => !a.page.amp.isAmp),
  "amp/missing-invalid-doctype-html-tag": ampOnly((a) => !a.page.doctype),
  "amp/amp-missing-head-tag": ampOnly((a) => a.page.headTags === 0),
  "amp/amp-missing-body-tag": ampOnly((a) => a.page.bodyTags === 0),
  "amp/amp-missing-canonical": ampOnly((a) => !canonicals(a).length),
  "amp/missing-invalid-meta-charset-tag": ampOnly((a) => !a.page.charsetFirst),
  "amp/missing-invalid-meta-viewport-tag": ampOnly((a) => !/width=device-width/.test(a.page.viewport ?? "")),
  "amp/missing-invalid-amp-script": ampOnly((a) => !a.page.amp.script),
  "amp/missing-invalid-amp-boilerplate": ampOnly((a) => !a.page.amp.boilerplate),
  "amp/indexable": ampOnly((a, c) => c.pages.some((p) => p.url !== a.url && p.page.amphtml && tidy(p.page.amphtml) === a.url) && whyNot(c.site, a.url) === null),
  /* Structured data */
  "structured-data/rich-result-validation-errors": on("pages", (a) => several(missingProperties(a.page), "item", (m) => m)),
  "structured-data/parse-errors": on("pages", (a) => several(a.page.jsonLd.flatMap((b) => "error" in b ? [b.error] : []), "block", (e) => e)),
  "structured-data/structured-data-missing": on("indexable", (a) => !a.page.jsonLd.length && !a.page.otherStructuredData),
  /* Sitemaps */
  "sitemaps/xml-sitemap-missing": (c) => whole(c.site.sitemaps.length ? [] : [{ url: `${new URL(c.site.start).origin}/sitemap.xml` }]),
  "sitemaps/xml-sitemap-with-over-50k-urls": (c) => ({ of: c.site.sitemaps.length, hits: c.site.sitemaps.filter((s) => s.urls.length > 5e4).map((s) => ({ url: s.url, note: count(s.urls.length, "address", "addresses") })) }),
  "sitemaps/xml-sitemap-over-50mb": (c) => ({ of: c.site.sitemaps.length, hits: c.site.sitemaps.filter((s) => s.bytes > 50 * 1024 * 1024).map((s) => ({ url: s.url, note: kb(s.bytes) })) }),
  "sitemaps/urls-not-in-sitemap": on("indexable", (a, c) => c.site.sitemaps.length > 0 && !c.sitemapUrls.has(a.url)),
  "sitemaps/orphan-urls": (c) => ({ of: c.sitemapUrls.size, hits: [...c.sitemapUrls].filter((u) => u !== c.site.start && new URL(u).host.replace(/^www\./, "") === c.site.host && (!c.site.section || belongsTo(c.site.section, u)) && !c.site.addresses.get(u)?.inlinks.length).map((u) => ({ url: u })) }),
  "sitemaps/non-indexable-urls-in-sitemap": (c) => ({ of: [...c.sitemapUrls].filter((u) => c.site.addresses.get(u)?.status != null || c.site.addresses.get(u)?.blocked).length, hits: [...c.sitemapUrls].flatMap((u) => whyNot(c.site, u) ? [{ url: u, note: whyNot(c.site, u) }] : []) }),
  "sitemaps/urls-in-multiple-sitemaps": (c) => {
    const n = /* @__PURE__ */ new Map();
    for (const s of c.site.sitemaps) for (const u of new Set(s.urls)) n.set(u, (n.get(u) ?? 0) + 1);
    return { of: n.size, hits: [...n].filter(([, k]) => k > 1).map(([u, k]) => ({ url: u, note: `in ${k} sitemaps` })) };
  },
  /* Mobile */
  "mobile/viewport-not-set": (c) => {
    const { hits, of } = on("pages", (a) => !/(^|[,;\s])width\s*=/.test(a.page.viewport ?? "") && (a.page.viewport === null ? "no viewport tag" : `content="${a.page.viewport}"`))(c);
    return { hits, of, minor: hits.every((h) => /initial-scale\s*=\s*1(\.0+)?\b/.test(h.note ?? "")) };
  },
  "mobile/contains-unsupported-plugins": on("pages", (a) => a.page.plugins[0]),
  "mobile/mobile-alternate-link": on("pages", (a) => a.page.mobileAlternate),
  /* Validation */
  "validation/missing-head-tag": on("pages", (a) => a.page.headTags === 0),
  "validation/multiple-head-tags": on("pages", (a) => a.page.headTags > 1 && `${a.page.headTags} head tags`),
  "validation/missing-body-tag": on("pages", (a) => a.page.bodyTags === 0),
  "validation/multiple-body-tags": on("pages", (a) => a.page.bodyTags > 1 && `${a.page.bodyTags} body tags`),
  "validation/html-document-over-2mb": on("pages", (a) => a.bytes > 2 * 1024 * 1024 && kb(a.bytes)),
  "validation/resource-over-2mb": files((f) => f.status === 200 && f.bytes > 2 * 1024 * 1024 ? kb(f.bytes) : null, ["script", "style"]),
  "validation/invalid-html-elements-in-head": on("pages", (a) => a.page.invalidInHead && (a.page.invalidInHead === "text" ? "loose text" : `<${a.page.invalidInHead}>`)),
  "validation/body-element-preceding-html": on("pages", (a) => a.page.beforeHtml && `<${a.page.beforeHtml}>`),
  "validation/head-not-first-in-html-element": on("pages", (a) => a.page.beforeHead),
  /* AI search and social */
  "ai-search/ai-crawlers-blocked": (c) => {
    const blocked = AI_CRAWLERS.filter((bot) => c.site.robots && !allowed(c.site.robots, bot, c.site.start));
    return whole(blocked.length ? [{ url: `${new URL(c.site.start).origin}/robots.txt`, note: blocked.join(", ") }] : []);
  },
  "ai-search/llms-txt-missing": (c) => whole(c.site.llmsTxt ? [] : [{ url: `${new URL(c.site.start).origin}/llms.txt` }]),
  "social/open-graph-missing": on("indexable", (a) => !a.page.openGraph)
};
for (const issue of ISSUES) if (issue.by === "axe" && HTML_RULES.includes(issue.rule)) CHECKS[issue.id] = on("pages", (a) => several(a.page.a11y.get(issue.rule) ?? [], "place", (w) => w));
var KEPT_HITS = 100;
var KEPT_ITEMS = 10;
var HITS_WITH_ITEMS = 25;
var USED = [
  { group: "Hreflang", what: "hreflang", test: (c) => c.pages.some((a) => a.page.hreflang.length > 0) },
  { group: "Pagination", what: "rel next and prev", test: (c) => c.pages.some((a) => a.page.next.length + a.page.prev.length > 0) },
  { group: "AMP", what: "AMP pages", test: (c) => c.amp.length > 0 || c.pages.some((a) => a.page.amphtml) }
];
function runChecks(site) {
  const all2 = [...site.addresses.values()];
  const own = (a) => new URL(a.url).host.replace(/^www\./, "") === site.host;
  const pages = all2.filter((a) => isRead(a) && own(a));
  const indexable = pages.filter((a) => whyNot(site, a.url) === null);
  const near = nearDuplicates(indexable);
  const ampUrls = new Set(pages.flatMap((a) => a.page.amphtml ? [tidy(a.page.amphtml)] : []));
  const c = {
    site,
    all: all2.filter(own),
    pages,
    indexable,
    content: new Map(pages.map((a) => [a.url, { words: countWords(a.page.text), near: near.get(a.url) ?? null }])),
    amp: pages.filter((a) => a.page.amp.isAmp || ampUrls.has(a.url)),
    sitemapUrls: new Set(site.sitemaps.flatMap((s) => s.urls))
  };
  const findings = [];
  const passed = [];
  const skipped = /* @__PURE__ */ new Map();
  const skip = (reason, id) => skipped.set(reason, [...skipped.get(reason) ?? [], id]);
  const REASON = {
    axe: "Needs a real browser",
    browser: "Needs a real browser",
    lighthouse: "Needs a PageSpeed key",
    "search-console": "Needs Search Console data",
    analytics: "Needs Google Analytics data",
    review: "Needs a person or another tool"
  };
  for (const issue of ISSUES) {
    const check = CHECKS[issue.id];
    const unused = USED.find((u) => u.group === issue.group && !u.test(c));
    if (!check) skip(REASON[issue.by] ?? "Not checked", issue.id);
    else if (site.externalUnknown && issue.id.startsWith("response-codes/external-")) skip("Other websites couldn't be reached from here", issue.id);
    else if (unused) skip(`The site doesn't use ${unused.what}`, issue.id);
    else if (issue.by === "full-crawl" && (!site.complete || issue.id === "sitemaps/orphan-urls" && !site.sitemaps.length)) skip(site.complete ? "The site has no sitemap" : "Only certain when every page was read", issue.id);
    else {
      const { hits, of, minor } = check(c);
      const kept = hits.slice(0, KEPT_HITS).map(({ items, ...h }, i) => items?.length && i < HITS_WITH_ITEMS ? { ...h, items: items.slice(0, KEPT_ITEMS) } : h);
      if (hits.length) findings.push({ id: issue.id, count: hits.length, of: Math.max(of, hits.length), hits: kept, ...minor ? { minor } : {} });
      else passed.push(issue.id);
    }
  }
  return { findings, passed, skipped: [...skipped].map(([reason, ids]) => ({ reason, ids })), pages: pages.length };
}

// src/lib/audit/lighthouse.ts
var clip3 = (s) => s.length > 140 ? `${s.slice(0, 139)}\u2026` : s;
function noteOf(a) {
  const first2 = a.details?.items?.[0];
  const node = first2?.node;
  const text = a.displayValue || node?.snippet || (typeof first2?.url === "string" ? first2.url : "");
  return text ? clip3(text.replace(/\u00a0/g, " ")) : void 0;
}
async function pageSpeed(url2, key, signal) {
  const query = new URLSearchParams({ url: url2, key, strategy: "mobile" });
  for (const c of ["performance", "accessibility"]) query.append("category", c);
  const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${query}`, { signal });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.lighthouseResult) throw new Error(body?.error?.message ?? `PageSpeed answered ${res.status}`);
  return readLighthouse(url2, body.lighthouseResult);
}
function readLighthouse(url2, result) {
  const { audits, categories } = result;
  const findings = [];
  const passed = [];
  for (const issue of ISSUES) {
    if (issue.by !== "lighthouse" && issue.by !== "axe") continue;
    const a = audits[issue.rule];
    if (!a || a.score === null || a.scoreDisplayMode === "manual") continue;
    if (a.score >= 0.9) passed.push(issue.id);
    else findings.push({ id: issue.id, count: 1, of: 1, hits: [{ url: url2, note: noteOf(a) }] });
  }
  const percent = (c) => categories[c]?.score == null ? null : Math.round(categories[c].score * 100);
  const value = (id, per = 1, digits = 0) => audits[id]?.numericValue === void 0 ? null : Number((audits[id].numericValue / per).toFixed(digits));
  return {
    findings,
    passed,
    vitals: { performance: percent("performance"), accessibility: percent("accessibility"), lcp: value("largest-contentful-paint", 1e3, 1), fcp: value("first-contentful-paint", 1e3, 1), tbt: value("total-blocking-time"), cls: value("cumulative-layout-shift", 1, 2) }
  };
}

// src/lib/audit/run.ts
function merge(audit, more) {
  const known = new Map(audit.findings.map((f) => [f.id, f]));
  for (const f of more.findings) if (!known.has(f.id)) known.set(f.id, f);
  const findings = [...known.values()].sort(byUrgency);
  const passed = [.../* @__PURE__ */ new Set([...audit.passed, ...more.passed])].filter((id) => !known.has(id));
  const checked = /* @__PURE__ */ new Set([...known.keys(), ...passed]);
  return { ...audit, findings, passed, skipped: audit.skipped.map((s) => ({ ...s, ids: s.ids.filter((id) => !checked.has(id)) })).filter((s) => s.ids.length), score: scoreOf(findings) };
}
async function auditSite(website, options) {
  const address = /^https?:\/\//i.test(website.trim()) ? website.trim() : `https://${website.trim()}`;
  if (!URL.canParse(address) || !new URL(address).hostname.includes(".")) throw new AuditError("That isn't a website address.");
  const startedAt = (/* @__PURE__ */ new Date()).toISOString();
  const path2 = sectionOf(address);
  const section = path2 && !/\.\w+$/.test(path2) ? path2 : null;
  const speed = options.pageSpeedKey ? pageSpeed(address, options.pageSpeedKey, AbortSignal.timeout(11e4)).catch((e) => ({ error: e.message })) : Promise.resolve(null);
  const site = await crawl(address, { ...options, section });
  const { findings, passed, skipped, pages } = runChecks(site);
  if (!pages) throw new AuditError(`No page of ${new URL(site.start).host} could be read. If it opens in a browser, it is built entirely with JavaScript or keeps crawlers out.`);
  const audit = {
    url: site.start,
    section,
    startedAt,
    finishedAt: "",
    pages,
    addresses: site.addresses.size,
    complete: site.complete,
    score: 0,
    findings,
    passed,
    skipped,
    site: {
      robotsTxt: site.robots !== null,
      sitemaps: site.sitemaps.length,
      sitemapUrls: new Set(site.sitemaps.flatMap((s) => s.urls)).size,
      llmsTxt: site.llmsTxt,
      blockedAiCrawlers: findings.find((f) => f.id === "ai-search/ai-crawlers-blocked")?.hits[0].note?.split(", ") ?? []
    },
    vitals: null
  };
  const measured = await speed;
  const ok = measured && "findings" in measured ? measured : null;
  const done = merge(audit, ok ?? { findings: [], passed: [] });
  if (measured && "error" in measured) done.skipped = done.skipped.map((s) => s.reason === "Needs a PageSpeed key" ? { ...s, reason: `The speed test failed: ${measured.error.slice(0, 160)}` } : s);
  return { audit: { ...done, vitals: ok?.vitals ?? null, finishedAt: (/* @__PURE__ */ new Date()).toISOString() }, site };
}

// src/lib/audit/summary.ts
var JOBS = [
  { key: "errors", title: "Broken pages and redirects", groups: ["Response Codes"] },
  { key: "indexing", title: "What Google may index", groups: ["Canonicals", "Directives", "Sitemaps", "Search Console"] },
  { key: "snippets", title: "Titles and descriptions", groups: ["Page Titles", "Meta Description"] },
  { key: "headings", title: "Headings that state the topic", groups: ["H1", "H2"] },
  { key: "content", title: "Page content", groups: ["Content"] },
  { key: "schema", title: "Structured data", groups: ["Structured Data"] },
  { key: "ai", title: "Access for AI assistants", groups: ["AI Search", "Social"] },
  { key: "code", title: "Code search engines can read", groups: ["Validation", "JavaScript", "AMP"] },
  { key: "links", title: "Internal links and addresses", groups: ["Links", "URL", "Pagination"] },
  { key: "languages", title: "Language versions", groups: ["Hreflang"] },
  { key: "speed", title: "Speed and images", groups: ["PageSpeed", "Images"] },
  { key: "usability", title: "Mobile and accessibility", groups: ["Mobile", "Accessibility"] },
  { key: "security", title: "Security", groups: ["Security"] }
];
var DETAILS = /* @__PURE__ */ new Set(["images/missing-image-title", "images/background-images", "h2/h2-multiple", "url/underscores", "meta-description/below-400-pixels", "meta-description/over-985-pixels", "page-titles/over-561-pixels", "page-titles/below-200-pixels"]);
function jobsOf(audit) {
  return JOBS.flatMap(({ key, title: title3, groups }) => {
    const findings = audit.findings.filter((f) => groups.includes(issueOf(f.id).group) && !DETAILS.has(f.id)).sort(byUrgency);
    if (!findings.length) return [];
    const impacts = new Set(findings.map((f) => issueOf(f.id).impact));
    const impact = impacts.has("SEO + GEO") || impacts.has("SEO") && impacts.has("GEO") ? "SEO + GEO" : impacts.has("SEO") ? "SEO" : impacts.has("GEO") ? "GEO" : "GEO + UX";
    return [{ key, title: title3, urgency: urgencyOf(findings[0]), impact, findings }];
  }).sort((a, b) => a.urgency.localeCompare(b.urgency) || total(b) - total(a));
}
var total = (j) => j.findings.reduce((n, f) => n + weightOf(f), 0);
var UNIT = { "response-codes": "addresses", "security/http-urls": "addresses", url: "addresses", "sitemaps/urls-in-multiple-sitemaps": "addresses", "sitemaps/non-indexable-urls-in-sitemap": "addresses in the sitemap", "sitemaps/orphan-urls": "addresses in the sitemap", "sitemaps/xml-sitemap-with-over-50k-urls": "sitemaps", "sitemaps/xml-sitemap-over-50mb": "sitemaps", "images/over-100-kb": "images checked" };
function howMany(f) {
  if (f.of === 1) return "";
  const external2 = f.id.includes("/external-");
  const unit = external2 ? "links to other sites" : UNIT[f.id] ?? UNIT[f.id.split("/")[0]] ?? "pages";
  return `${f.count.toLocaleString("en-US")} of ${f.of.toLocaleString("en-US")} ${unit}`;
}
function strengths(audit) {
  const ok = (...ids) => ids.every((id) => audit.passed.includes(id));
  const pages = `${audit.pages} ${audit.pages === 1 ? "page" : "pages"}`;
  return [
    ok("security/http-urls", "security/mixed-content") && { title: "Secure connection", detail: "Every page read is served over https, without insecure files." },
    ok("response-codes/internal-client-error-4xx", "response-codes/internal-server-error-5xx") && { title: "No broken pages", detail: `No internal link among the ${pages} read leads to an error.` },
    ok("mobile/viewport-not-set") && { title: "Set up for phones", detail: "Every page read adapts its width to the screen." },
    ok("sitemaps/xml-sitemap-missing", "sitemaps/non-indexable-urls-in-sitemap") && { title: "Clean XML sitemap", detail: `The sitemap lists ${audit.site.sitemapUrls.toLocaleString("en-US")} addresses, and none of the ones checked fails or redirects.` },
    audit.site.robotsTxt && ok("ai-search/ai-crawlers-blocked", "response-codes/internal-blocked-by-robots-txt") && { title: "Open to search and AI crawlers", detail: "robots.txt doesn't keep them out of any page read." },
    ok("page-titles/page-title-missing", "page-titles/duplicate") && { title: "Unique page titles", detail: "Every page read has a title of its own." },
    ok("canonicals/canonical-missing", "canonicals/multiple-conflicting", "canonicals/non-indexable-canonical") && { title: "Consistent canonicals", detail: "Every page read names one valid canonical." }
  ].filter((x) => x !== false);
}
var statusLabel = (score) => score < 60 ? "Action Required" : score < 80 ? "Needs Work" : "Search & AI Ready";
function summaryText(audit) {
  const jobs = jobsOf(audit);
  const urgent = jobs.filter((j) => j.urgency === "P1");
  const host = new URL(audit.url).host.replace(/^www\./, "");
  const names = (list) => list.map((j) => j.title[0].toLowerCase() + j.title.slice(1)).join(", ").replace(/, ([^,]*)$/, " and $1");
  return [
    `We read ${audit.pages.toLocaleString("en-US")} ${audit.pages === 1 ? "page" : "pages"} of ${host}${audit.complete ? "" : ", not the whole site,"} and checked ${(audit.findings.length + audit.passed.length).toLocaleString("en-US")} points: ${audit.findings.length} need attention, the other ${audit.passed.length} are fine.`,
    urgent.length ? `Start with ${names(urgent.slice(0, 3))}.` : jobs.length ? `Nothing blocks search engines. The most useful next steps are ${names(jobs.slice(0, 2))}.` : ""
  ].filter(Boolean).join(" ");
}

// tools/site-audit/browser.ts
var clip4 = (s, n = 140) => s.length > n ? `${s.slice(0, n - 1)}\u2026` : s;
var squash2 = (s) => s.replace(/\s+/g, " ").trim();
async function open(browser, url2, axeSource) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  const failed = [];
  let bytes = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => {
    if (/^(script|stylesheet|image|font)$/.test(r.resourceType()) && !/ABORTED/.test(r.failure()?.errorText ?? "")) failed.push(r.url());
  });
  page.on("response", (r) => {
    bytes += Number(r.headers()["content-length"] ?? 0);
    if (r.status() >= 400 && /^(script|stylesheet|image|font)$/.test(r.request().resourceType())) failed.push(r.url());
  });
  try {
    const response = await page.goto(url2, { waitUntil: "load", timeout: 3e4 });
    await page.waitForLoadState("networkidle", { timeout: 6e3 }).catch(() => {
    });
    if (!response || response.status() >= 400) return null;
    const measured = await page.evaluate(() => {
      const visible = [...document.querySelectorAll("body *")].filter((e) => e.childNodes.length > 0 && e.offsetParent !== null);
      let all2 = 0;
      let small = 0;
      for (const e of visible) {
        const own = [...e.childNodes].filter((n) => n.nodeType === 3).reduce((n, t) => n + (t.textContent ?? "").trim().length, 0);
        all2 += own;
        if (parseFloat(getComputedStyle(e).fontSize) < 12) small += own;
      }
      const oversized = [...document.images].filter((i) => i.complete && i.naturalWidth > 0 && i.clientWidth > 0 && !/\.svg(\?|$)/i.test(i.currentSrc)).filter((i) => i.naturalWidth > i.clientWidth * devicePixelRatio * 1.5 && i.naturalWidth * i.naturalHeight - i.clientWidth * i.clientHeight * devicePixelRatio ** 2 > 6e4).map((i) => `${i.currentSrc.slice(0, 120)} is ${i.naturalWidth}\xD7${i.naturalHeight}, shown at ${i.clientWidth}\xD7${i.clientHeight}`);
      return { oversized, tooWide: Math.max(0, document.documentElement.scrollWidth - innerWidth), smallText: all2 ? Math.round(small / all2 * 100) : 0 };
    });
    const html = await page.content();
    let axe = { broken: [], fine: [] };
    if (axeSource) {
      axe = await page.evaluate(async (source) => {
        const run = new Function("module", "exports", "define", `${source};return window.axe;`);
        const r = await run(void 0, void 0, void 0).run(document, { resultTypes: ["violations"], rules: { "color-contrast-enhanced": { enabled: true }, "target-size": { enabled: true }, "identical-links-same-purpose": { enabled: true }, "meta-refresh-no-exceptions": { enabled: true } } });
        return { broken: r.violations.map((v) => ({ id: v.id, where: v.nodes[0]?.html.slice(0, 160) ?? "" })), fine: r.passes.map((p) => p.id) };
      }, axeSource).catch(() => ({ broken: [], fine: [] }));
    }
    const end = page.url();
    return { after: readPage(html, end), errors, failed, bytes, redirectedTo: new URL(end).href.replace(/#.*$/, "") === url2 ? null : end, ...measured, axe };
  } catch {
    return null;
  } finally {
    await context.close();
  }
}
var title2 = (p) => p.titles.find((t) => t.text)?.text ?? "";
var description2 = (p) => p.descriptions.find((t) => t.text)?.text ?? "";
var h1 = (p) => p.headings.find((h) => h.level === 1 && h.text)?.text ?? "";
var canonical = (p) => p.canonicals[0]?.href ?? "";
var says2 = (p, word) => p.robots.some((r) => r.text.split(",").some((d) => d.trim() === word || d.trim() === "none"));
var only = (get) => (b, o) => !get(b) && get(o.after) && `\u201C${get(o.after)}\u201D`;
var changed = (get) => (b, o) => get(b) !== "" && get(o.after) !== "" && squash2(get(b)) !== squash2(get(o.after)) && `\u201C${get(b)}\u201D becomes \u201C${get(o.after)}\u201D`;
var CHECKS2 = {
  "response-codes/external-blocked-resource": (_, o, a) => o.failed.find((u) => new URL(u).host !== new URL(a.url).host),
  "response-codes/internal-redirection-javascript": (_, o) => o.redirectedTo && `to ${o.redirectedTo}`,
  "images/incorrectly-sized-images": (_, o) => o.oversized[0] && `${o.oversized.length} ${o.oversized.length === 1 ? "image" : "images"}: ${o.oversized[0]}`,
  "javascript/noindex-only-in-original-html": (b, o) => says2(b, "noindex") && !says2(o.after, "noindex"),
  "javascript/nofollow-only-in-original-html": (b, o) => says2(b, "nofollow") && !says2(o.after, "nofollow"),
  "javascript/canonical-mismatch": changed(canonical),
  "javascript/canonical-only-in-rendered-html": only(canonical),
  "javascript/pages-with-blocked-resources": (_, o) => o.failed.length > 0 && `${o.failed.length}: ${o.failed[0]}`,
  "javascript/contains-javascript-links": (b, o) => {
    const known = new Set(b.links.map((l) => l.href));
    const added = o.after.links.filter((l) => l.href && !known.has(l.href));
    return added.length > 0 && `${added.length} ${added.length === 1 ? "link" : "links"}, such as ${added[0].href}`;
  },
  "javascript/contains-javascript-content": (b, o) => {
    const [before, after] = [countWords(b.text), countWords(o.after.text)];
    return after - before > Math.max(20, after * 0.1) && `${before} words in the HTML, ${after} after scripts`;
  },
  "javascript/page-title-only-in-rendered-html": only(title2),
  "javascript/page-title-updated-by-javascript": changed(title2),
  "javascript/meta-description-only-in-rendered-html": only(description2),
  "javascript/meta-description-updated-by-javascript": changed(description2),
  "javascript/h1-only-in-rendered-html": only(h1),
  "javascript/h1-updated-by-javascript": changed(h1),
  "javascript/pages-with-javascript-errors": (_, o) => o.errors[0],
  "mobile/content-not-sized-correctly": (_, o) => o.tooWide > 5 && `${o.tooWide} pixels wider than the screen`,
  "mobile/illegible-font-size": (_, o) => o.smallText > 40 && `${o.smallText}% of the text is under 12 pixels`,
  "validation/high-carbon-rating": (_, o) => o.bytes > 24e5 && `at least ${(o.bytes / 1e6).toFixed(1)} MB`
};
async function browserChecks(browser, site, limit, axeSource, onProgress) {
  const pages = [...site.addresses.values()].filter((a) => a.status === 200 && a.page && new URL(a.url).host === new URL(site.start).host);
  const sections = /* @__PURE__ */ new Map();
  for (const a of pages) {
    const key = a.url === site.start ? "" : new URL(a.url).pathname.split("/").slice(1, 3).join("/");
    sections.set(key, [...sections.get(key) ?? [], a]);
  }
  const lists = [...sections.values()].sort((a, b) => Number(b[0].url === site.start) - Number(a[0].url === site.start) || b.length - a.length);
  const chosen = [];
  for (let i = 0; chosen.length < Math.min(limit, pages.length); i++) for (const l of lists) if (l[i] && chosen.length < limit) chosen.push(l[i]);
  const hits = /* @__PURE__ */ new Map();
  const add = (id, hit2) => hits.set(id, [...hits.get(id) ?? [], hit2]);
  const byRule = new Map(ISSUES.filter((i) => i.by === "axe" || i.rule === "target-size").map((i) => [i.rule, i.id]));
  const checked = /* @__PURE__ */ new Set();
  let opened = 0;
  let next = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < chosen.length) {
        const a = chosen[next++];
        const o = await open(browser, a.url, axeSource);
        if (o) {
          opened++;
          for (const [id, check] of Object.entries(CHECKS2)) {
            checked.add(id);
            const r = o.redirectedTo && id !== "response-codes/internal-redirection-javascript" ? false : check(a.page, o, a);
            if (r) add(id, { url: a.url, ...typeof r === "string" ? { note: clip4(r) } : {} });
          }
          for (const v of o.axe.broken) if (byRule.has(v.id)) add(byRule.get(v.id), { url: a.url, note: clip4(squash2(v.where)) });
          for (const id of o.axe.fine) if (byRule.has(id)) checked.add(byRule.get(id));
        }
        onProgress(opened, chosen.length);
      }
    })
  );
  if (axeSource && opened) for (const id of byRule.values()) checked.add(id);
  const findings = [...hits].map(([id, list]) => ({ id: issueOf(id).id, count: list.length, of: opened, hits: list }));
  return { findings, passed: [...checked].filter((id) => !hits.has(id)), opened };
}

// tools/site-audit/cli.ts
var HELP = `Audits a website against ${ISSUES.length} known SEO, AI-search and accessibility issues.

  node site-audit.mjs <website> [options]

  --out <folder>      where the files go (default: audit-<host>)
  --max <n>           pages to read (default 200)
  --minutes <n>       longest time to spend reading pages (default 5)
  --browser [n]       also open n pages in a real browser (default 12). Needs Playwright; axe-core adds accessibility
  --list              print every issue and how it is found, then stop
  --catalogue         the same with explanations and fixes, as Markdown

  PAGESPEED_API_KEY   if set, the start page's speed is measured too (the key is free)

Files: audit.json (everything), issues.csv (Screaming Frog's columns), report.md (to read).
A website with a path, such as example.com/en/hotel-name, is read only below that path.`;
function find(name) {
  for (const from of [import.meta.url, pathToFileURL(join(process.cwd(), "x.js")).href, pathToFileURL("/x.js").href]) {
    try {
      return createRequire(from).resolve(name);
    } catch {
    }
  }
  return null;
}
async function launch() {
  const at = find("playwright");
  if (!at) return "Playwright isn't installed";
  try {
    const playwright = await import(pathToFileURL(at).href);
    return await (playwright.chromium ?? playwright.default.chromium).launch();
  } catch (e) {
    return `the browser didn't start: ${e.message.split("\n")[0]}`;
  }
}
function report(audit) {
  const cell = (s) => s.replaceAll("|", "\\|").replace(/\s+/g, " ");
  const jobs = jobsOf(audit);
  return [
    `# Website audit: ${new URL(audit.url).host}${audit.section ?? ""}`,
    `${audit.finishedAt.slice(0, 10)} \xB7 ${audit.pages} pages read${audit.complete ? "" : " (not the whole site)"} \xB7 score ${audit.score} of 100, ${statusLabel(audit.score)}`,
    summaryText(audit),
    ...audit.vitals ? [`Start page on a phone: speed ${audit.vitals.performance ?? "?"} of 100, LCP ${audit.vitals.lcp ?? "?"} s, TBT ${audit.vitals.tbt ?? "?"} ms, CLS ${audit.vitals.cls ?? "?"}.`] : [],
    ...jobs.flatMap((j) => [
      `## ${j.urgency} \xB7 ${j.title}`,
      ["| Urgency | Issue | Found on | What is wrong | Fix | Example |", "| --- | --- | --- | --- | --- | --- |", ...j.findings.map((f) => `| ${urgencyOf(f)} | \`${f.id}\` | ${howMany(f) || "site"} | ${cell(issueOf(f.id).what)} | ${cell(issueOf(f.id).fix)} | ${cell(`${f.hits[0].url}${f.hits[0].note ? ` (${f.hits[0].note})` : ""}`)} |`)].join("\n")
    ]),
    "## Details of the urgent ones",
    ...[...audit.findings].sort(byUrgency).filter((f) => urgencyOf(f) !== "P3").map((f) => {
      const i = issueOf(f.id);
      const d = guideOf(f.id);
      const more = f.count > 10 ? `
- \u2026and ${f.count - 10} more in audit.json` : "";
      return [
        `### ${urgencyOf(f)} \xB7 ${fullName(i)}${howMany(f) ? ` (${howMany(f)})` : ""}`,
        `${i.what} ${d.why}`,
        d.steps.map((x, n) => `${n + 1}. ${x}`).join("\n"),
        `Where:

${f.hits.slice(0, 10).map((h) => `- ${h.url}${h.note ? `: ${h.note}` : ""}${(h.items ?? []).slice(0, 5).map((x) => `
  - \`${x.replaceAll("`", "'")}\``).join("")}`).join("\n")}${more}`
      ].join("\n\n");
    }),
    "## Good already",
    strengths(audit).map((s) => `- **${s.title}.** ${s.detail}`).join("\n") || "Nothing stood out.",
    "## Not checked",
    audit.skipped.map((s) => `- ${s.reason}: ${s.ids.length} issues (${[...new Set(s.ids.map((id) => issueOf(id).group))].join(", ")})`).join("\n") || "Everything was checked."
  ].join("\n\n") + "\n";
}
var FOUND_BY = {
  crawl: "script",
  "full-crawl": "script, when every page was read",
  browser: "script with --browser",
  axe: "script with --browser and axe-core",
  lighthouse: "script with PAGESPEED_API_KEY",
  "search-console": "Search Console",
  analytics: "Google Analytics",
  review: "a person or another tool"
};
function catalogue() {
  const cell = (s) => s.replaceAll("|", "\\|").replace(/<([^>]+)>/g, "`<$1>`");
  const code = (t) => `\`\`\`
${t}
\`\`\``;
  const groups = [...new Set(ISSUES.map((i) => i.group))];
  return [
    `# ${ISSUES.length} technical issues`,
    "Names, types and priorities follow the [Screaming Frog issue library](https://www.screamingfrog.co.uk/seo-spider/issues/), so they match its exports. The explanations are our own. Each heading is the issue's id: search for it, don't read the whole file. Generated by `site-audit.mjs --catalogue`: don't edit by hand.",
    ...groups.flatMap((g) => {
      const list = ISSUES.filter((i) => i.group === g);
      return [
        `## ${g} (${list.length})`,
        ...list.map((i) => {
          const d = guideOf(i.id);
          const library = libraryLink(i.id);
          const read = [...d.links, ...library ? [["Screaming Frog", library]] : []].map(([t, u]) => `[${t}](${u})`).join(" \xB7 ");
          return [`### ${i.id}`, `**${cell(i.name)}** \xB7 ${i.type}, ${i.priority} priority \xB7 found by ${FOUND_BY[i.by]}`, `${cell(i.what)} ${cell(d.why)}`, `**When:** ${cell(d.when)}`, code(d.example), d.steps.map((x, n) => `${n + 1}. ${cell(x)}`).join("\n"), `Read more: ${read}`].join("\n\n");
        })
      ];
    })
  ].join("\n\n");
}
async function main() {
  const args = process.argv.slice(2);
  const option = (name) => {
    const i = args.indexOf(`--${name}`);
    return i < 0 ? void 0 : args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true;
  };
  const number = (name, fallback) => {
    const n = Number(option(name));
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };
  if (option("list")) {
    for (const i of ISSUES) console.log([i.id, i.type, i.priority, i.by, libraryLink(i.id) ?? "own check"].join("	"));
    return;
  }
  if (option("catalogue")) return console.log(catalogue());
  const valued = ["out", "max", "minutes", "browser"];
  const website = args.find((a, i) => !a.startsWith("--") && !(valued.includes(args[i - 1]?.replace(/^--/, "")) && !(args[i - 1] === "--browser" && !/^\d+$/.test(a))));
  if (!website || option("help")) {
    console.log(HELP);
    process.exitCode = website ? 0 : 1;
    return;
  }
  let shown = 0;
  const { audit: crawled, site } = await auditSite(website, {
    fetcher: (url2, init) => fetch(url2, init),
    maxPages: number("max", 200),
    maxMs: number("minutes", 5) * 6e4,
    pageSpeedKey: process.env.PAGESPEED_API_KEY?.trim() || void 0,
    onProgress: (pages, found) => {
      if (pages < shown + 10) return;
      shown = pages;
      console.error(`${pages} pages read, ${found} addresses found`);
    }
  });
  let audit = crawled;
  if (option("browser")) {
    const browser = await launch();
    const note = (reason, groups) => {
      audit = { ...audit, skipped: audit.skipped.flatMap((s) => s.reason === "Needs a real browser" ? [{ ...s, ids: s.ids.filter((id) => !groups(id)) }, { reason, ids: s.ids.filter(groups) }] : [s]).filter((s) => s.ids.length) };
    };
    if (typeof browser === "string") note(`No browser: ${browser}`, () => true);
    else {
      const axe = find("axe-core");
      const { opened, ...more } = await browserChecks(browser, site, number("browser", 12), axe ? readFileSync(axe, "utf8") : null, (done, of) => console.error(`${done} of ${of} pages opened in the browser`));
      await browser.close();
      if (opened) audit = merge(audit, more);
      note(!opened ? "No page opened in the browser" : axe ? "Not covered by this version of axe" : "Needs axe-core: run `npm i --no-save axe-core`", () => true);
    }
  }
  const folder = resolve(typeof option("out") === "string" ? option("out") : `audit-${new URL(audit.url).host}`);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "audit.json"), `${JSON.stringify(audit, null, 1)}
`);
  writeFileSync(join(folder, "issues.csv"), `\uFEFF${issuesCsv(audit, guideOf)}\r
`);
  writeFileSync(join(folder, "report.md"), report(audit));
  const top = [...audit.findings].sort(byUrgency).filter((f) => urgencyOf(f) === "P1");
  console.log(`${summaryText(audit)}
Score ${audit.score} of 100, ${statusLabel(audit.score)}.`);
  for (const f of top) console.log(`P1  ${fullName(issueOf(f.id))}${howMany(f) ? ` (${howMany(f)})` : ""}`);
  console.log(`Files in ${folder}: audit.json, issues.csv, report.md`);
}
var proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
if (proxy && !process.env.NODE_USE_ENV_PROXY) {
  process.exitCode = spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } }).status ?? 1;
} else {
  main().catch((e) => {
    console.error(e instanceof AuditError ? e.message : e.stack ?? e.message);
    if (proxy && e instanceof AuditError && /didn't answer/.test(e.message)) console.error("This session reaches the internet through a proxy that may not allow this website. Add its host under the environment's network access, or run the audit on your own computer.");
    process.exitCode = 1;
  });
}

/*
This file contains:

htmlparser2

Copyright 2010, 2011, Chris Winberry <chris@winberry.net>. All rights reserved.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
 
The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
 
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.

---

domhandler

Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---

domutils

Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---

domelementtype

Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---

dom-serializer

Copyright © 2022 The Cheerio contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

entities

Copyright (c) Felix Böhm
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
