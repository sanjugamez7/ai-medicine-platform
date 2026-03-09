const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const prescriptionRoutes = require("./routes/prescriptionRoutes");
const pharmacyRoutes = require("./routes/pharmacyRoutes");
const orderRoutes = require("./routes/orderRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const medicineCatalogRoutes = require("./routes/medicineCatalog");
const { startOrderProgressScheduler } = require("./utils/orderProgressScheduler");

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.set("io", io);

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/api/pharmacy", pharmacyRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/medicine-catalog", medicineCatalogRoutes);

const PORT = process.env.PORT || 5000;

io.on("connection", (socket) => {
  socket.on("join-prescription", (prescriptionId) => {
    if (prescriptionId) {
      socket.join(`prescription:${prescriptionId}`);
    }
  });

  socket.on("join-order", (orderId) => {
    if (orderId) {
      socket.join(`order:${orderId}`);
    }
  });

  socket.on("join-user", (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
    }
  });
});

startOrderProgressScheduler(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
