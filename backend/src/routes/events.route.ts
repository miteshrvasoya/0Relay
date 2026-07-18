import express, { Router } from "express";
import { createEvent, getEvent } from "../controllers/events.controller";

const router = Router();

router.post("/create", createEvent);
router.get("/:id", getEvent);
// router.put("/:id",);
// router.delete("/:id",);

export default router;
