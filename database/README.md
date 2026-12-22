# Database assets

`seed-data.json` documents the exact initial services and provider mapping from the assignment. Run `npm run seed` to insert these records into your MongoDB database. Mongoose creates the collections and unique indexes automatically when the API is first used.

MongoDB is a server/database service, not a project file that can be bundled as a portable `.db` file. Your connection string belongs in `.env.local`; no database password is included in this ZIP.
