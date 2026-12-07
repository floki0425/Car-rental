# Content migration to Sanity

## Inventory and mapping

| Current source | Count | Sanity destination |
| --- | ---: | --- |
| `src/data/fallbackCars.js` | 3 cars | `car` documents with slug, specifications, starting rate, location rates, features, requirements, listing flag, and image fields |
| `src/data/landingPageData.js` | 1 homepage set | `homePage` document with hero, services, reasons, testimonials, and FAQs |
| Local image files | 12 car images plus hero image | Sanity image assets uploaded by the seed script |

The source is repository code and local images. There are no drafts, locales, redirects, or reusable references in the current source. Existing `/cars/:id` and `/booking/:carId` links continue using the car slug. The seed script creates missing documents only and retains the current content as the local fallback. It does not import Supabase inquiries or reservation data.

## Import and validation

1. Create the Sanity project and dataset. Install Studio dependencies.
2. Run `studio/scripts/seed-content.js` with a Sanity write token. It uploads local assets and creates three car documents and the homepage document if absent.
3. In Studio, compare car counts, names, images, rates, and representative homepage sections against the current site. Check every car image and route.
4. Connect a preview deployment to the Sanity project, then publish verified content. Confirm a rate edit is reflected on the public page and in the server-generated inquiry email.
5. Connect production only after the preview checks pass. Preserve `fallbackCars.js` and `landingPageData.js` until the live cutover is verified.

The seed script is safe to rerun because it skips existing documents. Sanity-generated images are uploaded only for missing documents. Any future content changes should be made in Studio, not by rerunning the seed.
