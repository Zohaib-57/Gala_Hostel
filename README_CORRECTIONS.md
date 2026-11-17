# Gala Hotel FYP – correction notes

This archive is a source-level correction of the supplied `Gala-Hotel-main.zip` project. It is not a claim that the application has been deployed or fully runtime-tested.

## Changes made

1. **Employee creation authorization**
   - Removed trust in the browser-supplied `isAdmin` flag.
   - The API now requires a bearer access token, validates it with Supabase Auth, and checks the caller's `profiles.role` on the server.
   - Employee records are always created with the `employee` role; a request cannot create another administrator through this endpoint.
   - Added basic input/branch validation and cleanup if profile/employee creation fails.
   - The employee form now sends the current Supabase access token.

2. **Stripe payment verification**
   - Added `/api/verify-checkout-session` to retrieve the Checkout Session server-side, verify its booking metadata and `payment_status`, and only then mark the matching booking paid.
   - Updated the success page so a URL session ID alone cannot mark a booking as paid.
   - Updated the webhook to verify signatures, use the service-role key server-side, and only update payment state for a paid session.
   - Removed the behavior that marks a room occupied immediately after advance payment; payment and physical occupancy are different states.

3. **Checkout input validation**
   - The checkout API now derives the number of nights from the submitted dates instead of trusting a client-supplied number.
   - Added date-range, stay-length, guest-existence, and application-level overlapping-booking checks.
   - The source still uses a fixed PKR/USD conversion rate of 278. This is a project assumption, not a live exchange rate.

4. **Cancellation behavior**
   - Returning from Stripe's cancel URL no longer directly updates a booking through a public client-side request. The page now reports that checkout was cancelled; the pending booking requires an explicit and authorized cleanup/cancellation workflow.

## Required environment variables

Configure these only in the local server environment / deployment secret manager. Never commit real values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_KEY`
- `SUPABASE_URL`
- `SUPABASE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never `NEXT_PUBLIC_`)
- `STRIPE_SECRET_KEY` (server only)
- `STRIPE_WEBHOOK_SECRET` (server only)
- `NEXT_PUBLIC_BASE_URL`

The application currently uses both `NEXT_PUBLIC_SUPABASE_*` and server-side `SUPABASE_*` naming conventions. Ensure they refer to the same Supabase project and appropriate keys.

## Important work still required before submission or production

- The ZIP did not include SQL migrations or RLS policies. Export the real schema and policies from the Supabase project and test Admin, Employee, and Customer access using separate accounts.
- The overlap query is an application-level check and is vulnerable to a race if two requests arrive at the same time. Implement a PostgreSQL transaction/RPC or exclusion constraint that matches the actual booking status and date schema.
- The checkout route should be protected against unauthorized creation of bookings for arbitrary guest IDs. The current project’s guest model does not expose a verified customer-to-guest ownership relationship in the supplied archive; design and implement that mapping before treating customer booking as secure.
- Add an expiry/reconciliation process for pending bookings when Stripe checkout is abandoned or expires.
- Confirm the actual currency, tax policy, and conversion-rate source with the project owner. Store the currency explicitly and avoid a hard-coded exchange rate for a real deployment.
- Verify the deployed platform. The archive contains `netlify.toml`, while the thesis text mentions Vercel; the actual platform must be confirmed from deployment records.
- Add automated unit/integration/security tests, run the production build, and attach actual test results. No build or runtime test is claimed in this correction package because the archive did not include configured external services and no live credentials were supplied.

## Verification boundary

The changes above were made by source inspection. They have not been tested against the user's Supabase project, Stripe account, or production deployment. Do not submit the test matrix as passed results until the tests have actually been run and documented.
