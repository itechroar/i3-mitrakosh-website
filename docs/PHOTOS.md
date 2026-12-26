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
