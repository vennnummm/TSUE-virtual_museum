# Museum Exhibit Assets

Drop real museum photographs and scans into this folder, then reference them
from `src/data/exhibits.json` via `imageUrl` (e.g. `"imageUrl": "/assets/exhibits/ex-001.jpg"`).
No 3D code changes are needed — `TextureHelper.js` loads the image, fits it to
the frame's `aspectRatio` without stretching, and applies a subtle emissive
boost so photos stay crisp under track lighting.

## Naming

- Use the exhibit `id` as the file name: `ex-001.webp`, `ex-005.webp`, …
- Keep file names lowercase, hyphen-separated, no spaces.

## Format tips

- **Preferred: WebP** (smallest size, great quality). Fall back to JPG for
  very old scans that only exist as JPG.
- **Resolution:** at least 1600px on the long edge for wall frames;
  1200px is enough for portraits and pedestal plaques.
- **Color space:** sRGB. Avoid CMYK scans — convert to sRGB before exporting.
- **Orientation:** match the exhibit's `aspectRatio` in `exhibits.json`
  (width ÷ height). E.g. `1.33` = landscape 4:3, `0.8` = portrait 4:5.
  The loader crops-to-fit, so slight mismatches are safe, but matching
  avoids cropping important content.
- **Size budget:** aim for < 400 KB per image so the museum loads fast
  on mobile networks.

## Example

```json
{
  "id": "ex-001",
  "imageUrl": "/assets/exhibits/ex-001.webp"
}
```
