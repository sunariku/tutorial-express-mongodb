const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/event")
  .then(() => {
    console.log("DB Connected");
  })
  .catch((error) => console.log(error));

const EventsSchema = new mongoose.Schema({
  title: String,
  picture: String,
  description: String,
});

const NotificationSchema = new mongoose.Schema({
  title: String,
  message: String,
});

const EventsModel = mongoose.model("Events", EventsSchema);

const NotificationModel = mongoose.model("Notifications", NotificationSchema);

app.get("/", (req, res) => {
  res.status(200).json({ message: "Hello World" });
});

app.get("/events", async (req, res) => {
  const data = await EventsModel.find({});

  res.status(200).json(data);
});

app.post("/events", async (req, res) => {
  const { title, picture, description } = req.body;

  const event = new EventsModel({
    title,
    picture,
    description,
  });

  await event.save();

  res.status(200).json({ message: "Data Created" });
});

app.get("/notifications", async (req, res) => {
  try {
    const data = await NotificationModel.find({});

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: "Error" });

    console.log(error);
  }
});

app.listen(3000, () => {
  console.log("Server Running");
});
