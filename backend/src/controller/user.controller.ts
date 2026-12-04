import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export async function getUserProfile(req: Request, res: Response) {
  const userId = req.user?.id;
  console.log("User ID from request:", userId);
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    return res.status(200).json({ message: "User profile", user });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(errorMessage);
    return res.status(500).json({ message: "Internal server error" });
  }
}