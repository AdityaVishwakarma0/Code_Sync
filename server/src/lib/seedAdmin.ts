import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { logger } from "./logger";

export const ADMIN_USERNAME = process.env["ADMIN_USERNAME"] ?? "admin";
const ADMIN_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "Admin@CodeSync2026";

export async function seedAdmin(): Promise<void> {
  try {
    const existing = await User.findOne({ username: ADMIN_USERNAME });
    if (existing) {
      if (existing.role !== "admin") {
        existing.role = "admin";
        await existing.save();
        logger.info({ username: ADMIN_USERNAME }, "Promoted existing user to admin");
      }
      return;
    }
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({
      username: ADMIN_USERNAME,
      passwordHash,
      role: "admin",
    });
    logger.info(
      { username: ADMIN_USERNAME },
      "Admin user seeded (use ADMIN_USERNAME / ADMIN_PASSWORD env vars to override)",
    );
  } catch (err) {
    logger.error({ err }, "Failed to seed admin user");
  }
}
