import { Request, Response } from "express";
import { events } from "../models/events.model";

export const getEvent = async (req: Request, res: Response) => {
    let return_data: any = {
        status: "ok",
        event: null
    }

    try {
        let eventsObj = new events();
        let eventsList = await eventsObj.getEventById(req.body.event_id);

        if (!eventsList || eventsList?.length == 0) {
            return res.status(200).json({ status: "error", message: "Event not found" });
        }

        return_data.event = events;
        return res.status(200).json(return_data);
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
};

export const createEvent = async (req: Request, res: Response) => {
    let return_data: any = {
        status: "ok",
        event: null
    }

    try {
        // Create Event 
        let eventsObj = new events();
        let eventDetails = await eventsObj.createEvent(req.body);

        if (eventDetails?.error) {
            return res.status(200).json({ status: "error", message: "Failed to create event" });
        }

        return_data.event = eventDetails;
        return res.status(200).json(return_data);
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
}