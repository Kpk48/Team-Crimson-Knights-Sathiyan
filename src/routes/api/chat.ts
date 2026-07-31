import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          
          // Forward POST requests to the local FastAPI backend on port 8000
          const res = await fetch("http://localhost:8000/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: body.messages,
              session_id: body.session_id || "default_session"
            }),
          });

          if (!res.ok) {
            const errText = await res.text();
            return new Response(errText, { status: res.status });
          }

          // Directly stream raw tokens to React frontend
          return new Response(res.body, {
            headers: {
              "Content-Type": "text/event-stream",
              "Cache-Control": "no-cache",
              "Connection": "keep-alive",
            },
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Local backend connection failed";
          return new Response(message, { status: 500 });
        }
      },
    },
  },
});
