const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const API_KEY = "67f9a82ef51257d285f0f32b89b0408a";

app.get("/movies/search", async (req, res) => {
    const query = req.query.q;

    try {
        const response = await axios.get(
            `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${query}`
        );

        res.json(response.data.results);
    } catch (error) {
        res.status(500).json({ error: "Error buscando películas" });
    }
});

app.listen(3001, () => {
    console.log("Movies service running on port 3001");
});