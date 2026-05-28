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

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    }
});

const User = mongoose.model("User", UserSchema);

/* =========================
   ROUTES
========================= */

// REGISTER
app.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "Faltan datos"
            });
        }

        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(400).json({
                message: "Usuario ya existe"
            });
        }

        const newUser = new User({ username, password });

        await newUser.save();

        res.json({
            message: "Usuario registrado correctamente"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Error del servidor"
        });
    }
});

// LOGIN
app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({
            username,
            password
        });

        if (!user) {
            return res.status(401).json({
                message: "Credenciales incorrectas"
            });
        }

        res.json({
            message: "Login exitoso",
            username: user.username
        });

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
    console.log("Users service running on port", PORT);
});