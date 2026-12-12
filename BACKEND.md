# Connecting WordPress + WooCommerce

The site reads products and places orders through the WooCommerce **Store API**, which needs no keys.
Until `js/config.js` has an address, the site runs on the built-in demo catalogue.

## Set up WordPress

1. Install WordPress on an HTTPS address, then WooCommerce.
2. Settings, then Permalinks: choose **Post name**.
3. WooCommerce settings: country India, currency INR.
4. Shipping: add a zone for India with at least one method and rate.
5. Payments: enable Cash on delivery and/or your gateway plugin (test mode first). The gateway must support the WooCommerce **block checkout**.

## Categories, attributes and tags (names matter)

| What | How |
|---|---|
| Deities | A category with slug `deity`; each deity is a child of it (`shiva`, `hanuman`, `ganesha` ...) |
| Collections | A category with slug `collection`; each collection is a child of it (`mahadev`, `golden` ...) |
| Menu images | Set a thumbnail on each category, otherwise the first product's photo is used |
| Filters | Product attributes named `Finish`, `Height` (number in cm) and `Pose` |
| New arrivals | Product tag `new` |

## Each product

- Name, regular price, sale price, stock status
- Short description (shown beside the price) and full description (the "About this idol" section)
- Photos: the first is the main one
- One transparent PNG with `cutout` in its file name. It is used inside the temple frames
- Use these slugs so the home page features the same pieces: `maa-kali`, `panchmukhi-hanuman`, `ayyappa-swamy`,
  `shiva-mahayogi`, `nataraja`, `shiva-standing`, `dhyanveer-hanuman`, `ram-rasik-hanuman`, `murugan-golden`, `ram-darbar`

## Point the site at the store

In Vercel (Settings, Environment Variables), or in a `.env.local` file on your computer, set `STORE_URL` to the WordPress address, then deploy again.
`NEXT_PUBLIC_ACCOUNT_URL` and `NEXT_PUBLIC_TRACK_URL` are optional. The site forwards `/wp-json` to WordPress itself, so there is nothing else to set up.
Product changes in WordPress show on the site within about five minutes.

A secret key (such as `X-Akrinity-Key`) must only be used in server code (`src/app/api/...`), never in a `NEXT_PUBLIC_` value.

## Real 3D models

Add a product attribute named `Model` whose value is the full `https://` address of a `.glb` file. The product page then shows that model, turning all the way round.
Anyone can download a file shown on a website, so upload a simplified copy, never your print-ready design file.

## Known limits

- The first 100 products and categories are loaded.
- Tested against a stand-in server, **not yet against a real WooCommerce install**.
- Each online payment gateway needs a test order in test mode before launch.
- Customer sign-in and order tracking open the WordPress pages; they are not rebuilt here.
