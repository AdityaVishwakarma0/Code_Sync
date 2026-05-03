import { Router, type IRouter } from "express";
import { User } from "../models/User";
import { FileModel } from "../models/File";
import { requireAdmin, type AuthedRequest } from "../lib/auth";
import { getActiveRooms, getActiveUserCount } from "../socket";

const router: IRouter = Router();

router.use(requireAdmin);

router.get("/users", async (req: AuthedRequest, res) => {
  try {
    const users = await User.find()
      .sort({ createdAt: -1 })
      .select("username email role createdAt updatedAt");
    res.json({
      users: users.map((u) => ({
        id: String(u._id),
        username: u.username,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
    });
  } catch (err) {
    req.log?.error({ err }, "admin list users failed");
    res.status(500).json({ message: "Failed to load users" });
  }
});

router.delete("/users/:id", async (req: AuthedRequest, res) => {
  try {
    if (req.params.id === req.user!.sub) {
      res.status(400).json({ message: "Cannot delete yourself" });
      return;
    }
    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    await FileModel.deleteMany({ ownerId: target._id });
    await target.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "admin delete user failed");
    res.status(500).json({ message: "Failed to delete user" });
  }
});

router.patch("/users/:id/role", async (req: AuthedRequest, res) => {
  try {
    const { role } = req.body as { role?: string };
    if (role !== "user" && role !== "admin") {
      res.status(400).json({ message: "Role must be 'user' or 'admin'" });
      return;
    }
    if (req.params.id === req.user!.sub) {
      res.status(400).json({ message: "Cannot change your own role" });
      return;
    }
    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    target.role = role;
    await target.save();
    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "admin update role failed");
    res.status(500).json({ message: "Failed to update role" });
  }
});

router.get("/stats", async (req: AuthedRequest, res) => {
  try {
    const [totalUsers, totalAdmins, totalFiles] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      FileModel.countDocuments(),
    ]);
    res.json({
      stats: {
        totalUsers,
        totalAdmins,
        totalFiles,
        activeRooms: getActiveRooms(),
        activeUsers: getActiveUserCount(),
      },
    });
  } catch (err) {
    req.log?.error({ err }, "admin stats failed");
    res.status(500).json({ message: "Failed to load stats" });
  }
});

export default router;
