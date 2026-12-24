# BetMojaBets

Mobile-first sports betting platform for Uganda.

## Branding

- **Header**: Dark green `#0b3d2e`
- **Buttons / accents**: Yellow `#ffc400`
- **Cards**: White
- **Background**: Light grey `#f0f2f5`

## Features

- Home with Live + Popular matches
- Live betting
- Sports list + upcoming fixtures
- Games & casino
- Account, Deposit (MTN / Airtel Money)
- Withdrawals with fee confirmation and payment verification
- Floating betslip with multi-bet support
- Login / Register
- Transaction history (deposits, bets, withdrawals)

## How to run

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python -m http.server 8080
```

## Account

| Field    | Value        |
|----------|--------------|
| Phone    | 0754659951   |
| Password | 12345678ug   |

Balance and transaction history load automatically for this account.

## Structure

```
betmojabets/
├── index.html
├── css/styles.css
├── js/data.js
├── js/app.js
├── images/logo.svg
└── pages/
    ├── live.html
    ├── sports.html
    ├── games.html
    ├── account.html
    ├── deposit.html
    ├── withdraw.html
    └── history.html
```
