global.crypto = require('crypto');

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   MONGO CONNECT (MEJORADO)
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

const FavoriteSchema = new mongoose.Schema({
    username: String,
    movieTitle: String,
    poster: String
});

const Favorite = mongoose.model("Favorite", FavoriteSchema);

/* =========================
   ROUTES
========================= */

app.post("/favorites", async (req, res) => {
    try {
        const { username, movieTitle, poster } = req.body;

        const existingFavorite = await Favorite.findOne({
            username,
            movieTitle
        });

        if (existingFavorite) {
            await Favorite.deleteOne({ _id: existingFavorite._id });

            return res.json({ favorite: false });
        }

        const favorite = new Favorite({
            username,
            movieTitle,
            poster
        });

        await favorite.save();

        res.json({ favorite: true });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Error del servidor"
        });
    }
});

app.get("/favorites/:username", async (req, res) => {
    try {
        const favorites = await Favorite.find({
            username: req.params.username
        });

        res.json(favorites);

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
    console.log("Favorites service running on port", PORT);
});