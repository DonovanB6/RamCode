const User = require("../models/user");

// Runs after check-auth. The role is read from the database, never from the request.
module.exports = (req, res, next) => {
  User.findById(req.userData.userId)
    .then(user => {
      if (!user || user.role !== "Teacher") {
        return res.status(403).json({message: "Not Authorized!"});
      }
      next();
    })
    .catch(next);
};
