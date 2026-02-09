import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.all("/api/auth/*splat", toNodeHandler(auth));

// Custom endpoint that updates the user name directly in the DB.
app.post("/api/update-name", async (req, res) => {
  const sessionResult = await auth.api.getSession({
    headers: req.headers as Headers,
  });

  if (!sessionResult) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { name } = req.body as { name: string };

  await auth.api.updateUser({
    body: { name },
    headers: req.headers as Headers,
  });

  res.json({ ok: true });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
