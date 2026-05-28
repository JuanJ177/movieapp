global.crypto = require('crypto');

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   MONGO SAFE CONNECT
========================= */

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("❌ MONGO_URI no definida");
    process.exit(1);
}

mongoose.connect(MONGO_URI)
.then(() => {
    console.log("MongoDB conectado");
})
.catch((err) => {
    console.log("Mongo error:", err);
    process.exit(1);
});

/* =========================
   MODEL
========================= */

const RatingSchema = new mongoose.Schema({
    username: String,
    movieTitle: String,
    poster: String,
    rating: Number,
    review: String
});

const Rating = mongoose.model("Rating", RatingSchema);

/* =========================
   ROUTES
========================= */

app.post("/ratings", async (req, res) => {
    try {
        const {
            username,
            movieTitle,
            poster,
            rating,
            review
        } = req.body;

        const existingRating = await Rating.findOne({
            username,
            movieTitle
        });

        // actualizar
        if (existingRating) {
            existingRating.rating = rating;
            existingRating.review = review;

            await existingRating.save();

            return res.json({
                message: "Calificación actualizada"
            });
        }

        // crear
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

app.get("/ratings/:username", async (req, res) => {
    try {
        const ratings = await Rating.find({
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

/* =========================
   RAILWAY PORT FIX
========================= */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Ratings service running on port", PORT);
});