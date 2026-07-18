export class events {
    async getEventById(id: string) {
        return [];
    }

    async createEvent(event: any) {
        return { error: false, data: "Event created successfully" };
    }

    async updateEvent(id: string, event: any) {
        return {};
    }

    async deleteEvent(id: string) {
        return "";
    }

    async getAllEvents() {
        return "";
    }
}