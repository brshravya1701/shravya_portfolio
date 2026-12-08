# Landscape pictures

The hero shows these pictures as crisp mosaic cells on the white page, one at a time, in a
full-width strip that is the same size for every picture (330 × 60 cells, its top fading into the page). A click switches to
the next picture.

- Your original pictures: the `.png` files with long names (kept untouched).
- `girl.jpg`, `balloons.jpg`, `lake.jpg`, `meadow.jpg`, `cherry.jpg`, `twilight.jpg`: working copies.
- `cells/`: what the website actually uses. Made by `prep_cells.py`.

To add or change a picture:

1. Save it as a jpg here.
2. Add an entry to `SCENES` in `prep_cells.py`: moving parts, flower areas, trees and water.
   `crop_y` (picture pixels) picks where the 60-row window starts; leave it out to sit the ground on the bottom edge.
3. Run `python3 prep_cells.py`.
4. List it in `../content.js` as `{ art: "name", title: "Shown under the band" }`.
5. Change `CELLS_V` in `../main.js` (any new value) so browsers fetch the new cells instead of cached ones.
