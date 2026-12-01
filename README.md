# CompileFox — Feature Flag Ignored

Larder & Lane sells kitchenware and pantry goods online. The team is building a new one-page checkout for the spring relaunch. It sits behind a feature flag, `BETA_CHECKOUT`, and it is nowhere near finished: it does not take payment or charge delivery yet, so it saves orders as drafts the warehouse never sees.

On 27 November ops added the flag to the production deployment template, set firmly to `BETA_CHECKOUT=false`. Since that deploy, every customer gets the beta checkout. Find out why the shop ignores the setting, and make it impossible for a flag to be misread again.

This project is intentionally broken. Everything you need is on your machine: no database, no external services.

## Requirements

- Node.js 20.12+ (22 recommended)
- npm

## Start locally

From this project root:

```bash
npm ci
cp .env.example .env
npm run api
```

`.env.example` holds the same settings as the production deployment template. The API listens on `127.0.0.1:3016` with eight seeded products (`LL-1001` … `LL-1008`).

Try it:

```bash
curl "http://127.0.0.1:3016/api/features"
curl -X POST "http://127.0.0.1:3016/api/checkout" \
  -H "content-type: application/json" \
  -d '{"items":[{"sku":"LL-1001","quantity":1}],"deliveryPostcode":"YO1 7HH"}'
curl "http://127.0.0.1:3016/api/warehouse/picklist"
```

## Incident

Customer services write:

> Since Thursday's deploy we've had 40-odd "where is my order?" emails. Customers get an order number and a confirmation, but nothing ever ships, and nobody was charged for delivery. The warehouse pick list has been empty since Thursday afternoon. Ops swear the beta checkout is switched off: the template says `BETA_CHECKOUT=false`.

The first lines the API prints when it starts are the place to begin. You can also print the configuration without starting the server:

```bash
npm run show-config
BETA_CHECKOUT=0 npm run show-config
```

## How flags must be read

Ops and the developers agreed on this rule for every feature flag (`BETA_CHECKOUT`, `GIFT_WRAP`):

- `true` or `1` switches the flag on; `false` or `0` switches it off. Letter case and spaces around the value do not matter (`FALSE`, ` 0 `).
- An unset or empty variable means the flag's default. Both flags default to **off**.
- Anything else (`yes`, `off`, `ture`, `2` …) is a mistake in the deployment. The app must **refuse to start**, exit with a non-zero code and print an error that names the variable and the value it got. A shop that guesses is worse than a shop that does not start.

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/features` | the flags the app is running with |
| GET | `/api/products` | the catalogue |
| POST | `/api/checkout` | `{ items: [{ sku, quantity }], deliveryPostcode, giftWrap? }` places an order |
| GET | `/api/orders/:id` | one order |
| GET | `/api/warehouse/picklist` | confirmed orders the warehouse packs next |

Classic checkout: delivery is £3.95, free from £40; gift wrap is £2.50 when `GIFT_WRAP` is on. Money in responses is a string with two decimals (`"32.45"`). Keep the routes, the request format and the response shapes as they are. Do not delete the beta checkout: the team still needs it behind the flag.

## Tests

```bash
npm test
```

The API contract tests in `tests/shop.contract.spec.ts` pass on the starter. `tests/feature-flags.spec.ts` starts the real server with different values for the flag variables; several of those tests fail until the bug is fixed.

## Project map

- `src/server.ts` — startup: loads `.env`, logs the environment and the features, starts listening
- `src/config.ts` — reads configuration from environment variables
- `src/checkout/` — the classic and beta checkouts, validation and routes
- `src/orders/` — in-memory orders and the warehouse pick list
- `src/catalogue/` — products (deterministic seed data)
- `scripts/show-config.ts` — prints the configuration the API would start with
- `tests/` — API contract tests and the feature-flag tests

## Hints

1. Compare the two startup lines: `environment` and `features`. What type is `BETA_CHECKOUT` on one line, and `betaCheckout` on the other?
2. In a Node prompt, try `Boolean('false')`, `Boolean('0')`, `Boolean('')` and `!!process.env.ANYTHING`. Environment variables are always strings.
3. Write one small function that turns a flag's string into a boolean following the rule above, and throws for anything it does not recognise. Use it for both flags; `server.ts` already turns a `ConfigError` into a clear startup failure.
