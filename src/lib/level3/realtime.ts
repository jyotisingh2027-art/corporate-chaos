// Tiny Supabase Realtime (broadcast only) client over a raw WebSocket.
// No extra npm package needed. The anon key is a public, browser-safe key.

const SUPABASE_REF = "hbmqrwipgcjvjowznfpf";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhibXFyd2lwZ2Nqdmpvd3puZnBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1MjQxMzUsImV4cCI6MjExNDEwMDEzNX0.zRojm9CVJGUyPIfosjVvIqs5eoKeUuXdr56r_WIw9T4";

type Handler = (event: string, payload: any) => void;

export class RoomChannel {
  private ws: WebSocket | null = null;
  private ref = 0;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private queue: string[] = [];
  private joined = false;
  private closed = false;
  private retry = 0;
  readonly topic: string;

  constructor(
    room: string,
    private onMessage: Handler,
    private onStatus: (s: "connecting" | "online" | "offline") => void = () => {},
  ) {
    this.topic = `realtime:corporate-chaos-l3-${room}`;
    this.connect();
  }

  private connect() {
    if (this.closed) return;
    this.onStatus("connecting");
    const url = `wss://${SUPABASE_REF}.supabase.co/realtime/v1/websocket?apikey=${SUPABASE_ANON_KEY}&vsn=1.0.0`;
    const ws = new WebSocket(url);
    this.ws = ws;
    ws.onopen = () => {
      this.raw({
        topic: this.topic,
        event: "phx_join",
        payload: {
          config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false },
          access_token: SUPABASE_ANON_KEY,
        },
        ref: String(++this.ref),
      });
      this.heartbeat = setInterval(() => {
        this.raw({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++this.ref) });
      }, 25000);
    };
    ws.onmessage = (e) => {
      let msg: any;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      if (msg.topic !== this.topic) return;
      if (msg.event === "phx_reply" && !this.joined && msg.payload?.status === "ok") {
        this.joined = true;
        this.retry = 0;
        this.onStatus("online");
        const q = this.queue;
        this.queue = [];
        q.forEach((m) => this.ws?.send(m));
        return;
      }
      if (msg.event === "broadcast" && msg.payload) {
        this.onMessage(msg.payload.event, msg.payload.payload);
      }
    };
    ws.onclose = () => {
      this.joined = false;
      if (this.heartbeat) clearInterval(this.heartbeat);
      this.heartbeat = null;
      if (this.closed) return;
      this.onStatus("offline");
      const wait = Math.min(8000, 800 * 2 ** this.retry++);
      setTimeout(() => this.connect(), wait);
    };
    ws.onerror = () => ws.close();
  }

  private raw(obj: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(obj));
  }

  send(event: string, payload: unknown) {
    const msg = JSON.stringify({
      topic: this.topic,
      event: "broadcast",
      payload: { type: "broadcast", event, payload },
      ref: String(++this.ref),
    });
    if (this.joined && this.ws?.readyState === WebSocket.OPEN) this.ws.send(msg);
    else if (event !== "pos") this.queue.push(msg);
  }

  close() {
    this.closed = true;
    if (this.heartbeat) clearInterval(this.heartbeat);
    this.ws?.close();
  }
}

export function makeRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export function makeId() {
  return Math.random().toString(36).slice(2, 10);
}
