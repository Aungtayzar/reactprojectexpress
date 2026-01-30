// const express = require("express");
// const cors = require("cors"); // Cross-Origin Resource Sharing
// const { v4: uuidv4 } = require("uuid");
// const bodyParser = require("body-parser"); // Express Middleware

// const Stripe = require("stripe");
import express from "express";
import cors from "cors";

import Stripe from "stripe";
import multer from "multer";

import { v4 as uuidv4 } from "uuid";
import bodyParser from "body-parser";
import path from "path";
import fs from "fs";

import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

// console.log(import.meta.url); //file:///C:/Users/MSI%20True%20Gaming/OneDrive%20-%20KMD%20Institute/Documents/reactjsb1/part23-bootstrapproject/expressapi/server.js
const filepath = fileURLToPath(import.meta.url);
// console.log(filepath); //C:\Users\MSI True Gaming\OneDrive - KMD Institute\Documents\reactjsb1\part23-bootstrapproject\expressapi\server.js
const dirname = path.dirname(filepath);
// console.log(dirname); //C:\Users\MSI True Gaming\OneDrive - KMD Institute\Documents\reactjsb1\part23-bootstrapproject\expressapi

// const filepath =
// "./C:/Users/MSI True Gaming/OneDrive - KMD Institute/Documents/reactjsbatch1/part23-bootstrapproject/expressapi/server.js";
// const dirname = path.dirname(filepath);
// console.log(dirname);

app.use(cors());
app.use(bodyParser.json());

const stripe = new Stripe(
    "your_stripe_secret_key_here"
);

let aboutUsDatas = {
    whyChooseUs: [
        {
            icon: "fa-solid fa-bolt",
            title: "Fast Delivery",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
        {
            icon: "fa-regular fa-lightbulb",
            title: "Creative Solutions",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
        {
            icon: "fa-regular fa-handshake",
            title: "Client Collaboration",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
    ],
    coreValues: [
        {
            title: "Integrity",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
        {
            title: "Innovation",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
        {
            title: "Customer Focus",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
        {
            title: "Excellence",
            desc: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestiae, suscipit. Maxime",
        },
    ],
};

const ClientSayDatas = [
    {
        name: "Myint Mho",
        role: "CEO, TechSolutions",
        feedback: "The support team was incredibly responsive...",
        rating: 3.2,
        gender: "female",
        avaterId: 30,
    },

    {
        name: "Maung Oo",
        role: "Director,Global Innovations",
        feedback: "24/7 support that actually responds...",
        rating: 4.5,
        gender: "male",
        avaterId: 45,
    },

    {
        name: "Cho Lae",
        role: "MD, Digital Ventures",
        feedback: "We've worked with many support teams...",
        rating: 5,
        gender: "female",
        avaterId: 65,
    },
];

//Aboutus Page
//https://localhost:5000/api/aboutus
app.get("/api/aboutus", (req, res) => {
    res.json(aboutUsDatas);
});

app.listen(PORT, () => {
    console.log(`Express Server is running on http://localhost:${PORT}`);
});

//ContactPage
//https://localhost:5000/api/contacts/clientsays
app.get("/api/contacts/clientsays", (req, res) => {
    res.json(ClientSayDatas);
});

//https://localhost:5000/api/contacts/formsubmit
app.post("/api/contacts/formsubmit", (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: "All fields are required" });
    }

    console.log("Form Data: ", { name, email, message }); // server.js terminal
    // Process the form data (e.g., save to database)
    res.status(200).json({
        success: true,
        message: "Form submitted successfully",
        data: { name, email, message },
    });
});

//stripe payment gateway integration
app.post("/create-payment-intent", async (req, res) => {
    try {
        const { amount } = req.body;
        // check amount and is valid
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: "Invalid payment amount" });
        }
        // create paymentIntent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // amount in cents *****
            currency: "usd",
            automatic_payment_methods: {
                enabled: true,
            },
        });

        //Example :
        // if your grandtotal = 20.99
        // Stripe expects 2999 (not 29)
        return res.json({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (err) {
        return res.status(400).json({ error: err.message });
    }
});

//Config Directory
const uploaddir = path.join(dirname, "uploads");
// console.log(uploaddir); //C:\Users\MSI True Gaming\OneDrive - KMD Institute\Documents\reactjsb1\part23-bootstrapproject\expressapi\uploads
if (!fs.existsSync(uploaddir)) fs.mkdirSync(uploaddir);

//multer config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploaddir),
    filename: function (req, file, cb) {
        cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
    },
});

const upload = multer({
    storage: storage,
    fileFilter(req, file, cb) {
        // The function should call `cb` with a boolean
        // to indicate if the file should be accepted
        const allowed = ["image/jpeg", "image/png", "application/pdf"];
        allowed.includes(file.mimetype)
            ? cb(null, true)
            : cb(new Error("Invalid file type!"));
    },
});

//bank Transfer
app.post("/api/payments/bank", upload.single("bankslip"), async (req, res) => {
    if (!req.file)
        return res.status(400).json({ error: "Bank slip reqquired" });
    const orderData = {
        id: uuidv4(),
        fullname: req.body.fullname,
        email: req.body.email,
        phone: req.body.phone,
        address: req.body.address,
        city: req.body.city,
        zip: req.body.zip,
        country: req.body.country,
        grandtotal: req.body.grandtotal,
        bankslip: `/uploads/${req.file.filename}`,
        paymentmethod: "bank",
        status: "pending Verification",
        createdAt: new Date(),
    };

    console.log(`New Bank Order`, orderData);
    res.json({ message: "Slip upload successfully", orderData });
});
// 6MT
