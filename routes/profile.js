const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile.js');
const auth = require('../middleware/auth.js');

// Get user profile
router.get("/", auth, async(req,res) => {
  try {
    const profile = await Profile.findOne({user: req.user.id});
    if(!profile){
      return res.status(404).json({message: "Profile not found"});
    }
    res.json(profile);
  } catch (error) {
    res.status(500).json({message: "Server Error" });
  }
})

// post user profile
router.post("/", auth, async(req, res) => {
  try {
    const profileData = {...req.body, user: req.user.id};
    const existingProfile = await Profile.findOne({user: req.user.id});
    if(!existingProfile){
      return res.status(400).json({message: "Profile already exists"});
    }
    const profile = new Profile(profileData);
    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({message: "Server Error" });
  }
})

// put update user profile
router.put("/", auth, async(req, res) => {
  try {
    const updateProfile = await Profile.findOneAndUpdate(
      {user: req.user.id},
      {$set: req.body},
      {new: true}
    );
    if(!updateProfile){
      return res.status(404).json({message: "Profile not found"});
    }
    res.json(updateProfile);
  } catch (error) {
    res.status(500).json({message: "Server Error" });
  }
})

// Delete user profile
router.delete("/", auth, async(req, res) => {
  try{
    const profile = await Profile.findOneAndDelete({user: req.user.id});
    if(!profile){
      return res.status(404).json({message: "Profile not found"});
    }
    res.json({message: "Profile deleted successfully"});
  } catch (error) {
    res.status(500).json({message: "Server Error" });
  }
})


module.exports = router;

