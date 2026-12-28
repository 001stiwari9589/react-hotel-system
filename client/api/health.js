import { connectMongo, lastMongoError } from "./_lib/db.js";

export default async function handler(_req, res) {
  const mongo = await connectMongo();
  res.status(200).json({
    ok: true,
    storage: mongo ? "mongodb" : "tmp-json",
    mongoConfigured: Boolean(process.env.MONGO_URI),
    mongoError: mongo ? null : lastMongoError,
    emailConfigured: Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS),
  });
}
