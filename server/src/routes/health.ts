import { Router, type IRouter } from "express";
import { isDbReady } from "../lib/db";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  res.json({ status: "ok", db: isDbReady() ? "connected" : "disconnected" });
});

export default router;
