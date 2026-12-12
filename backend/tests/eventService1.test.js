const { connectTestDB, disconnectTestDB } = require('./helpers/dbHelper');
const { ObjectId } = require('mongodb');
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
  decreaseSeats,
  increaseSeats,
} = require('../src/services/eventService');


//const { eventCode, name, venue, category, dateTime, price, seatsAvailable } = input;

const sampleEvent = {
    eventCode: "12Code",
    name: "Music event",
    venue: "Chennai",
    category: "concert",
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    price: 50,
    seatsAvailable: 100
}
describe("test event",()=>{
  beforeAll(async () => {
    await connectTestDB();
  });
  afterAll(async () => {
    await disconnectTestDB();
  });
  it("compare data", async()=>{
    const event = await createEvent(sampleEvent);
    expect(event.eventCode).toBe("12Code");
    expect(event.name).toBe("Music event")
  })
})