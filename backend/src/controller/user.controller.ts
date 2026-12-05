import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function getUserProfile(req: Request, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        picture: true,
        role: true,
        emailVerified: true,
        createdAt: true,
      },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({
      message: "User profile",
      user: { ...user, emailVerified: Boolean(user.emailVerified) },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(errorMessage);
    return res.status(500).json({ message: "Internal server error" });
  }
}
