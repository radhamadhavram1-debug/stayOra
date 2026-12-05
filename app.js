const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const Mongo_Url = 'mongodb://127.0.0.1:27017/stayOra';
const path = require('path');
const methodOverride = require("method-override"); 
const ejsMate = require("ejs-mate"); 
const wrapAsync = require('./utils/wrapAsync.js'); 
const expressEror = require('./utils/expressError.js'); 

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method")); 
app.engine('ejs', ejsMate); 
app.use(express.static(path.join(__dirname, "/public"))); 

main()
    .then(() => {
        console.log("connected");
    })
    .catch((err) => {
        console.log(err);
    })

async function main() {
    await mongoose.connect(Mongo_Url);
}

app.get('/', (req, res) => {
    res.send("working");
})

app.get('/listings', wrapAsync (async (req, res) => {
    const allListings = await listing.find({});
    console.log(allListings[0].image);
    res.render('./listings/index.ejs', { allListings });
}))


app.post('/listings', wrapAsync (async (req, res, next) => {
   
    if(!req.body.listing){
        throw new ExpressError(400, "Send valid data for listing"); 
    }

    const newListing = new listing(req.body.listing);
    await newListing.save();
    res.redirect('/listings');
  
}))


app.get('/listings/new', (req, res) => {
    res.render('./listings/new.ejs');
})



app.get('/listings/:id', wrapAsync( async (req, res) => {
    // const id = req.params;
    const listingData = await listing.findById(req.params.id);
    res.render('./listings/show.ejs', { listingData });
}))


app.get('/listings/:id/edit', wrapAsync( async (req, res) => {
    let { id } = req.params;
    const listingData = await listing.findById(req.params.id);
    res.render('./listings/edit.ejs', { listingData });
}))


app.put('/listings/:id', wrapAsync( async (req, res) => {
    let { id } = req.params;

    await listing.findByIdAndUpdate(id, {
        ...req.body.listing
    });

    res.redirect(`/listings/${id}`);
}));


app.delete("/listings/:id", wrapAsync( async (req, res)=>{
    let {id} = req.params;
    let deletedListing = await listing.findByIdAndDelete(id);
    
    res.redirect("/listings"); 
})) 

app.all('/{*splat}', (req, res, next)=>{
    res.send(new expressEror(404, "Page not found")); 
})

app.use((err, req, res, next)=>{
    let {statusCode= 500, message = "something went wrong "} = err;
    res.status(statusCode).send(message); 
})

app.listen(3000, () => {
    console.log("on port 3000")
})