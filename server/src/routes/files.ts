import { Router, type IRouter } from "express";
import mongoose from "mongoose";
import { FileModel } from "../models/File";
import { requireAuth, type AuthedRequest } from "../lib/auth";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/", async (req: AuthedRequest, res) => {
  try {
    const files = await FileModel.find({ ownerId: req.user!.sub })
      .sort({ updatedAt: -1 })
      .select("name language roomId createdAt updatedAt");
    res.json({
      files: files.map((f) => ({
        id: String(f._id),
        name: f.name,
        language: f.language,
        roomId: f.roomId ?? null,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      })),
    });
  } catch (err) {
    req.log?.error({ err }, "list files failed");
    res.status(500).json({ message: "Failed to load files" });
  }
});

router.get("/:id", async (req: AuthedRequest, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    const file = await FileModel.findOne({
      _id: req.params.id,
      ownerId: req.user!.sub,
    });
    if (!file) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json({
      file: {
        id: String(file._id),
        name: file.name,
        content: file.content,
        language: file.language,
        roomId: file.roomId ?? null,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "get file failed");
    res.status(500).json({ message: "Failed to load file" });
  }
});

router.post("/", async (req: AuthedRequest, res) => {
  try {
    const { name, content, language, roomId } = req.body ?? {};
    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({ message: "name is required" });
      return;
    }
    const file = await FileModel.create({
      ownerId: req.user!.sub,
      name: name.trim(),
      content: typeof content === "string" ? content : "",
      language: typeof language === "string" ? language : undefined,
      roomId: typeof roomId === "string" ? roomId : null,
    });
    res.status(201).json({
      file: {
        id: String(file._id),
        name: file.name,
        content: file.content,
        language: file.language,
        roomId: file.roomId,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "create file failed");
    res.status(500).json({ message: "Failed to create file" });
  }
});

router.put("/:id", async (req: AuthedRequest, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    const updates: Record<string, unknown> = {};
    const { name, content, language, roomId } = req.body ?? {};
    if (typeof name === "string" && name.trim()) updates["name"] = name.trim();
    if (typeof content === "string") updates["content"] = content;
    if (typeof language === "string") updates["language"] = language;
    if (typeof roomId === "string" || roomId === null) updates["roomId"] = roomId;

    const file = await FileModel.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user!.sub },
      updates,
      { new: true },
    );
    if (!file) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json({
      file: {
        id: String(file._id),
        name: file.name,
        content: file.content,
        language: file.language,
        roomId: file.roomId,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "update file failed");
    res.status(500).json({ message: "Failed to update file" });
  }
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    const result = await FileModel.deleteOne({
      _id: req.params.id,
      ownerId: req.user!.sub,
    });
    if (result.deletedCount === 0) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "delete file failed");
    res.status(500).json({ message: "Failed to delete file" });
  }
});

export default router;
