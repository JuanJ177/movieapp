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


const FavoriteSchema = new mongoose.Schema({

    username: String,
    movieTitle: String,
    poster: String

});

const Favorite = mongoose.model(
    "Favorite",
    FavoriteSchema
);


// AGREGAR FAVORITO
app.post("/favorites", async (req, res) => {

    try {

        const {
            username,
            movieTitle,
            poster
        } = req.body;

        const existingFavorite =
            await Favorite.findOne({
                username,
                movieTitle
            });

        if(existingFavorite){

            await Favorite.deleteOne({
                _id: existingFavorite._id
            });

            return res.json({
                favorite: false
            });

        }

        const favorite = new Favorite({
            username,
            movieTitle,
            poster
        });

        await favorite.save();

        res.json({
            favorite: true
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Error del servidor"
        });

    }

});


// OBTENER FAVORITOS
app.get("/favorites/:username", async (req, res) => {

    try {

        const favorites =
            await Favorite.find({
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


app.listen(3003, () => {

    console.log("Favorites service running on port 3003");

});