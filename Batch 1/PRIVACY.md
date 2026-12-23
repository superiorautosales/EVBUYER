# How we handle data

The public version is at `/privacy`. Keep the two in step. Not legal advice: an attorney reviews both before launch.

| Data | Why | Where | Who can open it | Kept |
| --- | --- | --- | --- | --- |
| Name, email, phone, ZIP | Contact and offers | Postgres `cars`, `user` | The seller, staff | Until the seller deletes the car, or as sale records require |
| VIN, options, condition, loan amount | Pricing | Postgres `cars` | The seller, staff | Same |
| Photos, title, payoff letter | Checking the car | Vercel Blob, private | The seller, staff | Deleted with the car |
| Offers, appointments, address | The sale | Postgres `offers`, `visits` | The seller, staff | Same as the car |
| Messages about a car | Answering questions | Postgres `messages` | The seller, staff | Same as the car |
| Contact page: name, email, phone, message | Answering people without an account | Postgres `contacts` | Staff only | Staff delete it from the desk once it's settled |
| Dealer bids, desk notes, plan | Our decision | Postgres `bids`, `events`, `cars` | Staff only | Same |
| Sign-in codes | Sign-in | Postgres `verification`, hashed | Nobody | 10 minutes of use |
| IP address and browser | Account safety | Postgres `session`, `rate_limit` | Staff with database access | Up to 30 days per session |
| Email log (the message itself is erased once sent) | No duplicate emails, and a retry if one fails | Postgres `mails` | Staff with database access | No limit yet. Decide before launch |

## Who else gets data

- **Vercel:** hosting and files
- **Database host** (such as Supabase): everything in Postgres
- **Resend:** email address and the message
- **NHTSA:** the VIN only, for decoding. Staff can also press Check recalls, which opens NHTSA's site with the VIN
- **Lender and DMV:** when we buy a car

## Rules

- Never ask for a driver's license, Social Security or bank number online.
- Photos are redrawn in the browser before upload, which removes their location.
- Files open only through `/api/files/[id]`, which checks who is asking.
- The half-finished form stays in the browser without name, email or phone.
- No ad trackers or tracking cookies. Adding any changes this file, the privacy page, and what California law asks of us.
- Never use real sellers in the preview, tests, screenshots or an AI chat.

## When a seller asks

- **Delete:** they press "Delete this car and its files" in their account. It removes the car, files, offers, appointments, messages and history. Their sign-in and the email log stay, so remove those by hand if they ask.
- **Contact page messages:** open Website messages on the desk and press Delete.
- **Copy or correction:** staff handle it by hand for now.
- **Cars we bought** can't be deleted online, because the dealer has to keep sale records.
