const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const { jwtSecret } = require("../config");


const router = express.Router();

// A JSON body can hold objects such as {"$gt": ""}, which MongoDB would run as a query.
const requireCredentials = (req, res, next) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return res.status(400).json({message: "Email and password are required"});
  }
  next();
};

router.post("/signup", requireCredentials, (req, res, next) => {
  bcrypt.hash(req.body.password, 10)
  .then(hash=> {
    const user = new User({
      email: req.body.email,
      password: hash
    });
    user.save()
    .then(result => {
      res.status(201).json({
        message: 'User created!!',
        userId: result._id
      });
    })
    .catch(err =>{
      res.status(500).json({
        error: err
      });
    })
  });
});

router.post("/login", requireCredentials, (req,res,next) => {
  let fetchedUser;
  User.findOne({ email: req.body.email})
  .then(user => {

    if(!user)
    {
      return res.status(404).json({
        message: "Auth Failed"
      });
    }
    fetchedUser = user;
    return bcrypt.compare(req.body.password, user.password)
  })
    .then(result => {
      if(!result){
        return res.status(401).json({
          message: "Auth Failed"
        });
      }
      const token = jwt.sign({email: fetchedUser.email, userId: fetchedUser._id}, jwtSecret,{expiresIn: "1h"});
      res.status(200).json({
        token: token,
        expiresIn: 3600,
        userId: fetchedUser._id,
        role: fetchedUser.role
      })
    })
    .catch(err => {
      return res.status(401).json({
        message: "Auth Failed"
      });
    });

});

module.exports = router;
