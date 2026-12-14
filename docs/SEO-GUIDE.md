# Search engine guide

## What is already built in (all three sites)
- **sitemap.xml** with a last-changed date for each page, and a **Sitemap page** for visitors (linked in the footer).
- **robots.txt** that allows the public pages, hides the admin, portal, staff, verify and API areas, and points to the sitemap. Those private areas also send a noindex header.
- **Canonical address, Open Graph and Twitter cards** on every page, with a 1200 x 630 share image (`og-image.png`) drawn in the site colours and fonts.
- **Structured data (JSON-LD):** Organization and WebSite on the home page, BreadcrumbList and page type on inner pages, ContactPage on the contact page.
- **Language and region:** `en-IN`, with hreflang.
- **Speed:** fonts are hosted on the site and the two main fonts are preloaded. No third-party scripts.
- **humans.txt** and **.well-known/security.txt** (a contact for security reports).
- **404 page** marked noindex.
- **Admin > SEO check** (admin panel versions): reads every page as a search engine does and lists title and description length, the single h1, image alt text, word count, canonical and structured data, with a plain fix for each.
- **Admin > Pages > Search engine:** edit each page title and description. Share tags follow automatically.

## Before the site goes live
1. Replace the sample domain `www.i3mitrakosh.example` (or `www.adminmitra.example`, `www.ngomitra.example`) with the real domain. For the static zips, put it in `details.txt` and run `fill_details.py`. For the admin version, set `SITE_URL=https://yourdomain.com` in `.env` and the site fills it in by itself.
2. Fill in the real company name, address, phone and email so the structured data is correct.
3. Replace `Sample Developer` and `https://developer.example` in the footer, `humans.txt` and the author tag with the developer or studio name.
4. Add Google Business Profile for the real office and use the same name, address and phone everywhere.
5. Verify the domain in Google Search Console and Bing Webmaster Tools, then submit `/sitemap.xml`.
6. Add real photos with alt text, and real case studies. Pages with useful, specific text rank better than pages with sample text.
7. Use HTTPS only, and redirect `http` and the bare domain to one address.
8. If you add analytics later, load it only after consent (see the compliance audit).

## Writing rules the SEO check follows
- Title 20 to 65 characters, unique per page, with the main topic first.
- Description 70 to 165 characters, written for a person, not a robot.
- One h1 per page, then h2 and h3 in order.
- Every image has alt text that says what it shows.
- At least 150 words of real content on each page.
