# AI Usage

This section documents how AI tools were used during the development of this Event Ticket Booking System kata.

## AI Tool Used
- GitHub Copilot / ChatGPT (this AI assistant) — used throughout the session to generate boilerplate, structure the codebase, write tests, and debug issues.

## How AI Was Used
- **Project scaffolding:** I asked the AI to generate the initial Express + JavaScript + MongoDB backend structure (models, services, controllers, routes, middleware) and the React + Vite + Tailwind frontend structure.
- **Backend implementation:** The AI helped draft the service layer (authService, eventService, bookingService), Express controllers, route definitions, JWT authentication middleware, and error handling.
- **TDD test writing:** The AI generated Jest test suites for the service layer (authService, eventService, bookingService) and API integration tests using Supertest against an in-memory MongoDB (mongodb-memory-server).
- **Frontend implementation:** The AI helped scaffold React components/pages (Navbar, Home, EventCard, EventDetail, MyBookings, Admin, Login, Register), the AuthContext, Axios API client with auth interceptor, and Tailwind styling.
- **Debugging:** When the Vite build failed due to JSX syntax errors (`{error && (...)}` missing closing `)`), the AI helped identify and fix them. Also helped reconcile route mounting (`POST /api/events/:id/book` under the events router rather than bookings router).
- **README/documentation:** The AI assisted in drafting setup instructions and the test report summary.

## Reflection on AI Impact
AI significantly accelerated the initial scaffolding and reduced boilerplate-writing time, allowing me to focus on business logic (unique event codes, seat decrement/increment atomicity, booking validation, authorization rules). However, AI-generated code required careful review and manual correction — for example, route mounting, JSX syntax, and test-data setup needed hands-on adjustments. I treated AI as a pair-programming assistant: it produced drafts, and I verified, tested, and refined everything against the kata requirements. All tests were run locally to confirm correctness before considering any feature complete.

## Commit Attribution
Per the kata's AI usage policy, every commit that used AI assistance includes the co-author trailer:
`Co-authored-by: AI Tool <AI@users.noreply.github.com>`

## AI Chat History
As this assessment was conducted within a single continuous conversation with this AI assistant, the complete chat history is the conversation itself. No separate export files (.md/.json/.jsonl/.txt) were produced by the tool. The full transcript is available in the chat session.
