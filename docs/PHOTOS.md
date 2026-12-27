# Adding photos to the I3 Mitrakosh site

The site works without photos. Each photo slot below shows your picture when the file exists, and keeps the drawing when it does not.

Put files in `site/images/` (inside the admin panel folder) or upload them through the admin Images page if your plan has it.

| File name | Where it appears |
|---|---|
| `photo-home-team.jpg` | Home page, above "Why teams choose us" |
| `photo-services.jpg`, `photo-products.jpg`, `photo-industries.jpg`, `photo-case-studies.jpg`, `photo-insights.jpg`, `photo-support.jpg`, `photo-clients.jpg`, `photo-careers.jpg`, `photo-contact.jpg` | Header of that page, replacing the drawing |
| `office-1.jpg`, `office-2.jpg`, `office-3.jpg` | About page picture slots |

## Tips
- Use JPG, about 1600 pixels wide, under 300 KB. Header photos are shown at 13:8 (landscape); the middle of the picture is kept.
- Use photos you own or that allow commercial use (Unsplash and Pexels do). Keep a record of the credit if the licence asks for one.
- Do not use photos of real people without their written permission.
- Header photos are hidden on phones to keep pages fast.

## Place many photos at once
Put all your pictures in one folder and name each after its slot (`home-team.jpg`, `services.png`, `case-studies.webp`, `careers.jpg`, `office-1.jpg`, and so on; any common image format works). Then run, from the admin panel folder:

```
npm install
npm run photos -- ./my-photos
```

The script resizes each picture to about 1600 pixels wide, keeps it under 300 KB, saves it as the right `photo-*.jpg` or `office-*.jpg` in `site/images/`, and lists any file it could not match.

## Admin Mitra and NGO Mitra
Same idea, with these files in the panel's `site/images/` folder (the photo replaces the page's illustration; a missing file keeps the illustration). `npm run photos -- ./folder` works for them too: name each file after its slot.

| Admin Mitra | NGO Mitra | Where |
|---|---|---|
| `photo-home.jpg` | `photo-home.jpg` | Home page hero |
| `photo-services.jpg` | `photo-solutions.jpg` | Services / Solutions header |
| `photo-plans.jpg` | `photo-impact.jpg` | Plans / Impact header |
| `photo-about.jpg` | `photo-about.jpg` | About header |
| `photo-contact.jpg` | `photo-contact.jpg` | Contact header |

## Wide photo bands (I3 site)
Twelve wide pictures sit between text-only sections. Each is optional: if the file is missing, the whole band disappears and the page looks as before. Use a landscape picture, about 1400 x 480 px (the script resizes it). Name the file as shown, or use the `npm run photos` command with the name after `photo-band-`.

| File | Page and position | Prompt idea |
|---|---|---|
| `photo-band-home-process.jpg` | Home, before "How a project runs" | Two developers and a client reviewing screens on a large monitor in a bright office |
| `photo-band-home-tech.jpg` | Home, before "Technology we use" | Close view of a developer's desk, two monitors with code, notebook and coffee |
| `photo-band-services-workshop.jpg` | Services, before "Project stages" | A team standing at a whiteboard with sticky notes planning an app |
| `photo-band-services-team.jpg` | Services, before "Engagement models" | A small team meeting around a table with laptops, one person presenting |
| `photo-band-products-demo.jpg` | Products, before "Getting started" | A staff member demonstrating business software on a tablet to a client |
| `photo-band-industries-field.jpg` | Industries, before "Typical needs" | A shopkeeper, a teacher and an office worker using tablets in their workplaces |
| `photo-band-cases-review.jpg` | Case studies, before the first case | Project team reviewing a results dashboard on a wall screen |
| `photo-band-clients-meeting.jpg` | Clients, before "Our clients" | Handshake between a consultant and a client in a meeting room |
| `photo-band-support-desk.jpg` | Support, before "Ways we help" | A support engineer with a headset at a desk helping a customer |
| `photo-band-careers-interview.jpg` | Careers, before "Hiring process" | An interviewer and a candidate talking in a friendly office setting |
| `photo-band-careers-learning.jpg` | Careers, before "Learn and grow" | Young developers learning together at a shared desk with a mentor |
| `photo-band-contact-office.jpg` | Contact, before "Office location" | Reception area of a modern small software office, plants and glass door, no readable signs |

For every prompt add: "realistic photo, natural light, Indian professionals, wide 3:1 framing, no text, no logos, no watermark".

The 12 bands currently use crops of the photos already supplied (home team, offices, header photos). To use new pictures, drop files with the same names into `site/images/` or run `npm run photos`.
