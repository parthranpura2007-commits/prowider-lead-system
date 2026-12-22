# Database setup

The project uses MongoDB. You said you already created a database, so keep that database and put its connection URI in `.env.local`.

Example URI format:
`mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/YOUR_DATABASE?retryWrites=true&w=majority`

Replace:
- `YOUR_USER` — database username
- `YOUR_PASSWORD` — database user's password (URL-encode special characters)
- `YOUR_CLUSTER` — your Atlas cluster host
- `YOUR_DATABASE` — database name

The application creates collections and indexes through Mongoose. Run `npm run seed` once to insert the three services and eight providers.

Do not put the password in source files. `.env.local` is ignored by Git.
