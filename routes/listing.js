const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing.js');
const auth = require('../middleware/auth.js');

// Get listings
router.get('/', async(req,res) => {
  try {
    const {location, minPrice, maxPrice} = req.query;
    const filter = {};

    if(location){
      filter.location = { $regex: location, $options: 'i' };
    }

    if(minPrice || maxPrice){
      filter.price = {};
    }

    if(minPrice){
      filter.price.$gte = +minPrice;
    }

    if(maxPrice){
      filter.price.$lte = +maxPrice;
    }

    const listings = await Listing.find(filter);
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching listings' });
  }
})

// Get listing by Id
router.get('/:id', async(req, res)=> {
  try {
    const listing = await listing.findById(req.params.id);
    if(!listing){
      return res.status(404).json({message: "listing Not Found"})
    }
    res.json(listing);
  } catch (error) {
    res.status(500).json({message: "Error Fetching Listings"})
  }
})

//post listing by Host
router.post("/", auth, async(req, res) => {
  try {
    if(!req.user.isHost){
      return res.status(403).json({message: "only hosts can add listings"})
    }
    const listing = new Listing({...req.body, hostId: req.user.id});
    await listing.save();
    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({message: "Error creating listings"})
  }
})

//put by host
router.put("/:id", auth, async(req, res)=> {
  try {
    const listing = await Listing.findById(req.params.id);
    if(!listing){
      return res.status(404).json({message: "Listing not found"})
    }
    if(listing.hostId.toString() !== req.user.id){
      return res.status(403).json({message: "Unauthorized"});
    }
    const updated = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    })
    res.json(updated)
  } catch (error) {
    res.status(500).json({message: "Error updating Listing"})
  }
})

// Delete Listing By Host
router.delete("/:id", auth, async(req,res)=> {
  try {
    const listing = await Listing.findById(req.params.id);
    if(!listing){
      return res.status(404).json({message: "Listing not found"})
    }
    if(listing.hostId.toString() !== req.user.id){
      return res.status(403).json({message: "Unauthorized"})
    }
    await listing.deleteOne();
    res.json({message: "Deleted successfully"});
  } catch (error) {
    res.status(500).json({message: "Error in deleting Listings"});
  }
})

router.get("/my-listing", auth, async(req,res) => {
  try {
    if(!req.user.isHost){
      return res.status(403).json({message: "Only host can view their listing"});
    }
    const listing = await Listing.find({hostId: req.user.id});
    res.json(listing);
  } catch (error) {
    res.status(500).json({message: "Error in fetching the listing"})
  }
})

module.exports = router;
