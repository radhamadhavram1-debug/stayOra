const express = require("express");
const app = express();
const mongoose = require("mongoose");
const listing = require("./models/listing.js");
const Mongo_Url = 'mongodb://127.0.0.1:27017/stayOra';
const path = require('path');
const methodOverride = require("method-override"); 
const ejsMate = require("ejs-mate"); 
const wrapAsync = require('./utils/wrapAsync.js'); 
const expressError = require('./utils/expressError.js'); 
const {listingSchema, reviewSchema} = require("./schema.js"); 
const review = require('./models/review.js'); 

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
    res.render('./listings/home.ejs'); 
})

const validateListing = (req, res, next) =>{
    let {error} = listingSchema.validate(req.body); 
    
    if(error){
        let errMessage = error.details.map((el)=>el.message).join(","); 
        throw new expressError(40, errMessage); 
    }else{
        next(); 
    }
}


const validateReview = (req, res, next) =>{
    let {error} = reviewSchema.validate(req.body); 
    
    if(error){
        let errMessage = error.details.map((el)=>el.message).join(","); 
        throw new expressError(40, errMessage); 
    }else{
        next(); 
    }
}


app.get('/listings', wrapAsync (async (req, res) => {
    const allListings = await listing.find({});
   
    res.render('./listings/index.ejs', { allListings });
}))


app.post('/listings', validateListing ,wrapAsync (async (req, res, next) => {
   
   
    const newListing = new listing(req.body.listing);

    await newListing.save();
    res.redirect('/listings');
  
}))


app.get('/listings/new', (req, res) => {
    res.render('./listings/new.ejs');
})



app.get('/listings/:id', wrapAsync( async (req, res) => {
    
    const listingData = await listing.findById(req.params.id).populate("review");
    res.render('./listings/show.ejs', { listingData });
}))


app.get('/listings/:id/edit', wrapAsync( async (req, res) => {
    let { id } = req.params;
    const listingData = await listing.findById(req.params.id);
    res.render('./listings/edit.ejs', { listingData });
}))


app.put('/listings/:id', validateListing , wrapAsync( async (req, res) => {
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

app.post('/listings/:id/review', validateReview, wrapAsync( async (req, res, next)=>{
    let listing1 = await listing.findById(req.params.id); 
    let newReview = new review(req.body.review); 
    console.log(req.body.review); // Debugging line
    listing1.review.push(newReview);
    await newReview.save();
    await listing1.save();

    
    res.redirect(`/listings/${listing1._id}`); 
}))

// Catch-all route
app.all("/{*splat}", (req, res, next) => {
    next(new expressError(404, "Page not found"));
});


// Error-handling middleware
app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    let { statusCode = 500, message = "Something went wrong" } = err;

    res.status(statusCode).render("./listings/error.ejs", { message });
});

app.listen(3000, () => {
    console.log("on port 3000");
})