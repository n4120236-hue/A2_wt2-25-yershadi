import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`City Bike Sharing A2 running on http://localhost:${PORT}`);
});
