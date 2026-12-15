Client photos
=============
Drop the client's photos into this folder using these exact file names (JPG).
Until a file is here, the page shows one of the shop photos instead, so the site never looks broken.

Home page, "Straight from our kitchen" (Facebook videos)
  video-1.jpg   cover photo for video 1 (sweets)
  video-2.jpg   cover photo for video 2 (namkeen)
  video-3.jpg   cover photo for video 3 (sweets)
  Landscape works best, about 1200 x 900 px.
  Also paste each Facebook video link into data-fb-video="" on the matching
  card in index.html, and set the Facebook page link (facebook: '#') in
  assets/js/main.js.

Home page, "Part of the community" (Diwali Mela and community photos)
  community-1.jpg   wide photo across the top (landscape 16:9, about 1600 x 900 px)
  community-2.jpg   smaller photo (landscape 16:9)
  community-3.jpg   smaller photo (landscape 16:9)
  Use 16:9 landscape photos so nothing gets cropped. Until these exist, the restaurant murals are shown.

Product photos
  These go in assets/images/photos/ instead, named after the product id,
  e.g. besan-laddoo.jpg, milk-cake.jpg, methi-mathri.jpg, malai-kulfi.jpg,
  or cat-kulfi.jpg for the Kulfi category (square, about 1000 x 1000 px).
  The full list of product ids is in assets/js/products.js.
  Then run:  node tools/generate-assets.js
