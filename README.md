# Z-Group API

The API behind the Z-Group company promotion website. It adds reviews and Google sign-in to the first version.

## Features

- `/api/companies`: company profiles
- `/api/categories`: business categories
- `/api/promotions`: promotions
- `/api/feedback`: feedback
- `/api/admins`: admin accounts

## Built with

Node.js, Express, MongoDB (Mongoose), Passport (Google OAuth), Twilio

## Getting started

You need Node.js and MongoDB. Set these variables in `.env`:

| Variable | What it is for |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET, JWT_EXPIRES` | Secret and lifetime for login tokens |
| `GOOGLE_CLIENT_ID_PASSPORT, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL` | Google sign-in settings |
| `CLIENT_URL` | Address of the front end |
| `TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER` | Twilio settings for SMS |
| `CLICKATELL_API_KEY` | Clickatell key for SMS |
| `PORT` | API port (default 3005) |

```bash
git clone https://github.com/zeruhabesha/zgroup-backend.git
cd zgroup-backend
npm install
npm start
```

Keep your `.env` file out of Git.

## Related

- [zgroup-promotion](https://github.com/zeruhabesha/zgroup-promotion): the website
- [zgroup](https://github.com/zeruhabesha/zgroup): the first version
