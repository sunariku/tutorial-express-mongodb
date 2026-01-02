const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

let clients = [];

app.use(
  cors({
    origin: "http://localhost:4200",
    credentials: true,
  })
);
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

app.post("/notifications", async (req, res) => {
  const { title, message } = req.body;

  const event = new NotificationModel({
    title,
    message,
  });

  await event.save();

  res.status(200).json({ message: "Data Created" });
});

app.get("/sse", async (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });

  const total = await NotificationModel.countDocuments();

  res.write(`data: ${JSON.stringify({ total })}\n\n`);

  clients.push(res);

  req.on("close", () => {
    clients = clients.filter((client) => client !== res);

    res.end();
  });
});

app.post("/sse", async (req, res) => {
  try {
    const { title, message } = req.body;

    const notification = await NotificationModel.create({ title, message });

    const total = await NotificationModel.countDocuments();

    clients.forEach((client) => {
      client.write(`data: ${JSON.stringify({ total })}\n\n`);
    });

    res.status(201).json(notification);
  } catch (error) {
    res.status(500).send("Error");
  }
});

app.listen(3000, () => {
  console.log("Server Running");
});
