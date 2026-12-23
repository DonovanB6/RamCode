const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error("Set JWT_SECRET (see .env.example)");
}

module.exports = { jwtSecret };
