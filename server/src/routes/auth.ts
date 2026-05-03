import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  type AuthedRequest,
} from "../lib/auth";

const router: IRouter = Router();

const USERNAME_RE = /^[a-zA-Z0-9_-]{3,32}$/;
const PASSWORD_MIN = 6;

router.post("/signup", async (req, res) => {
  try {
    const { username, password, email } = req.body ?? {};
    if (typeof username !== "string" || typeof password !== "string") {
      res.status(400).json({ message: "username and password are required" });
      return;
    }
    if (!USERNAME_RE.test(username)) {
      res.status(400).json({
        error:
          "Username must be 3-32 chars, letters/numbers/underscore/hyphen only",
      });
      return;
    }
    if (password.length < PASSWORD_MIN) {
      res
        .status(400)
        .json({ message: `Password must be at least ${PASSWORD_MIN} characters` });
      return;
    }
    const existing = await User.findOne({ username });
    if (existing) {
      res.status(409).json({ message: "Username already taken" });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email: typeof email === "string" ? email : undefined,
      passwordHash,
      role: "user",
    });
    const token = signToken({
      sub: String(user._id),
      username: user.username,
      role: user.role,
    });
    setAuthCookie(res, token);
    res.status(201).json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "signup failed");
    res.status(500).json({ message: "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body ?? {};
    if (typeof username !== "string" || typeof password !== "string") {
      res.status(400).json({ message: "username and password are required" });
      return;
    }
    const user = await User.findOne({ username });
    if (!user) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }
    const token = signToken({
      sub: String(user._id),
      username: user.username,
      role: user.role,
    });
    setAuthCookie(res, token);
    res.json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "login failed");
    res.status(500).json({ message: "Login failed" });
  }
});

router.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const user = await User.findById(req.user!.sub);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.json({
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    req.log?.error({ err }, "me failed");
    res.status(500).json({ message: "Failed to load user" });
  }
});

export default router;
