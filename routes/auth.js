const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.js');
const Profile = require('../models/Profile.js');

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email,
      password: hashedPassword
    });
    await user.save();

    const profile = new Profile({
      user: user._id,
      bio: '',
      phone: '',
      gender: '',
      dob: null,
      avatar: '',
      location: '',
    });
    await profile.save();

    const token = jwt.sign(
      { Id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name
      }
    });

  } catch (error) {
    console.error("REGISTER ERROR 👉", error);
    res.status(500).json({ message: "Error creating User" });
  }
});

// Login User
router.post('/login', async(req,res) => {
  const {email,password} = req.body;

  const user = await User.findOne({email});
  if(!user){
    return  res.status(401).json({message: "Invalid Credentials"});
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if(!isMatch){
    return res.status(401).json({message: "Invalid Credentials"});
  }

  const existingProfile = await Profile.findOne({user: user._id});
  if(!existingProfile){
    const profile = new Profile({
      user: user._id,
      bio: '',
      phone: '',
      gender: '',
      dob: 'null',
      avatar: '',
      location:'',
    })
    await profile.save();
  }

  const token = jwt.sign(
    {
     Id: user._id,
     isHost: user.isHost
    },
    process.env.JWT_SECRET,
    {expiresIn: '1d'}
  );
  res.json({
    user:{
      _id: user._id,
      name: user.name,
      isHost: user.isHost
    }
  })
})

module.exports = router;

