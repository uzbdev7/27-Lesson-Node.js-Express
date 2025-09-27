import express from "express";
import postRouter from "./router/post.router.js";

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/posts", postRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
