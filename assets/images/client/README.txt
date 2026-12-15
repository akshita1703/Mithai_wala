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
  community-1.jpg   large arched photo (portrait, about 900 x 1200 px)
  community-2.jpg   small photo (about 900 x 700 px)
  community-3.jpg   small photo
  community-4.jpg   small photo

Product photos
  These go in assets/images/photos/ instead, named after the product id,
  e.g. besan-laddoo.jpg, milk-cake.jpg, methi-mathri.jpg, malai-kulfi.jpg,
  or cat-kulfi.jpg for the Kulfi category (square, about 1000 x 1000 px).
  The full list of product ids is in assets/js/products.js.
  Then run:  node tools/generate-assets.js
