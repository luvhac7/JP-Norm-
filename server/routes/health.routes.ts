import { Router } from "express";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "online", version: "2.0.4", system: "JP-Norm++" });
});

export default router;
