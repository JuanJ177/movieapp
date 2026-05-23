global.crypto = require('crypto');

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB conectado");
})
.catch((err) => {
    console.log(err);
});



const RatingSchema = new mongoose.Schema({

    username: String,

    movieTitle: String,

    poster: String,

    rating: Number,

    review: String

});



const Rating = mongoose.model(
    "Rating",
    RatingSchema
);



// GUARDAR O ACTUALIZAR CALIFICACIÓN
app.post("/ratings", async (req, res) => {

    try {

        const {
            username,
            movieTitle,
            poster,
            rating,
            review
        } = req.body;


        const existingRating =
            await Rating.findOne({
                username,
                movieTitle
            });


        // SI YA EXISTE → ACTUALIZAR
        if(existingRating){

            existingRating.rating = rating;

            existingRating.review = review;

            await existingRating.save();

            return res.json({
                message: "Calificación actualizada"
            });

        }


        // SI NO EXISTE → CREAR
        const newRating = new Rating({

            username,

            movieTitle,

            poster,

            rating,

            review

        });


        await newRating.save();


        res.json({
            message: "Calificación guardada"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Error del servidor"
        });

    }

});



// OBTENER CALIFICACIONES
app.get("/ratings/:username", async (req, res) => {

    try {

        const ratings =
            await Rating.find({
                username: req.params.username
            });

        res.json(ratings);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Error del servidor"
        });

    }

});



app.listen(3004, () => {

    console.log(
        "Ratings service running on port 3004"
    );

});