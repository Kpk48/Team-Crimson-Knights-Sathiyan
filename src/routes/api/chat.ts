import { createFileRoute } from "@tanstack/react-router";
import { queryLocalCopilot } from "@/lib/local_copilot";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const messages = body.messages || [];
          const userQuery = messages[messages.length - 1]?.content || "";

          try {
            // 1. Attempt to forward request to the local FastAPI backend on port 8000
            const res = await fetch("http://localhost:8000/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                messages: body.messages,
                session_id: body.session_id || "default_session"
              }),
            });

            if (res.ok) {
              // Return the streaming response directly from FastAPI
              return new Response(res.body, {
                headers: {
                  "Content-Type": "text/event-stream",
                  "Cache-Control": "no-cache",
                  "Connection": "keep-alive",
                },
              });
            }
          } catch (fetchErr) {
            // Local FastAPI is unreachable (e.g. running in cloud / deployed production site)
            console.log("Local FastAPI backend unreachable. Activating local client-side NLP fallback.");
          }

          // 2. Fallback: Run client-side NLP Copilot Engine
          const responseText = queryLocalCopilot(userQuery);

          // Return a readable text stream to simulate backend event-streaming
          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(responseText));
              controller.close();
            },
          });

          return new Response(stream, {
            headers: {
              "Content-Type": "text/event-stream",
              "Cache-Control": "no-cache",
              "Connection": "keep-alive",
            },
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Local assistant execution failed";
          return new Response(message, { status: 500 });
        }
      },
    },
  },
});
