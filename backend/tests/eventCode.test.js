
const { generateNextEventCode } = require("../src/services/eventService");
const { connectTestDB, disconnectTestDB } = require("./helpers/dbHelper");
const { getDB } = require("../src/db/connection");

beforeAll(async () => {
    await connectTestDB();
});

afterAll(async () => {
    await disconnectTestDB();
});

beforeEach(async () => {
    await getDB().collection("events").deleteMany({});
});

describe("generateNextEventCode", () => {

    it("should generate EVT001 when collection is empty", async () => {
        const code = await generateNextEventCode();

        expect(code).toBe("EVT001");
    });

    it("should ignore character-only event codes", async () => {
        await getDB().collection("events").insertOne({
            eventCode: "XY"
        });

        const code = await generateNextEventCode();

        expect(code).toBe("EVT001");
    });

    it("should ignore unrelated event codes", async () => {
        await getDB().collection("events").insertOne({
            eventCode: "MUSIC_12"
        });

        const code = await generateNextEventCode();

        expect(code).toBe("EVT001");
    });

    it("should generate the next sequential event code", async () => {
        await getDB().collection("events").insertMany([
            { eventCode: "EVT001" },
            { eventCode: "EVT002" },
            { eventCode: "EVT003" }
        ]);

        const code = await generateNextEventCode();

        expect(code).toBe("EVT004");
    });

    it("should generate the next code based on the highest number", async () => {
        await getDB().collection("events").insertMany([
            { eventCode: "EVT001" },
            { eventCode: "EVT005" },
            { eventCode: "EVT003" }
        ]);

        const code = await generateNextEventCode();

        expect(code).toBe("EVT006");
    });

    it("should handle event codes with an uppercase suffix", async () => {
        await getDB().collection("events").insertMany([
            { eventCode: "EVT001" },
            { eventCode: "EVT005A" }
        ]);

        const code = await generateNextEventCode();

        expect(code).toBe("EVT006");
    });

    it("should generate EVT1000 when the highest number is 999", async () => {
        await getDB().collection("events").insertOne({
            eventCode: "EVT999"
        });

        const code = await generateNextEventCode();

        expect(code).toBe("EVT1000");
    });
});
