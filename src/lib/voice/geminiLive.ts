import { openMic, type Mic } from './conversation';
import { audioMessage, fromBase64, geminiTicket, LIVE_MODEL, openGemini, readMessage, reportUsage, type GeminiUsage } from './gemini';
import { PcmPlayer } from './speaker';
import { rms } from './vad';

/*
 * Talking with the tutor through Gemini Live: his voice goes in, the tutor's Bengali voice comes out, both written
 * down by Google. The server writes the whole setup (the tutor's rules + the lesson context sent from here) and locks
 * the token to it. Google hears when he starts and stops (automatic activity detection); talking over the tutor stops
 * its voice (`interrupted`). A session is moved to a fresh one with its resumption handle when Google says it will end.
 */

const TALK_DOWN = 'দিদির সাথে কথা বলা এখন চলছে না। প্রশ্নটা লিখে বা মাইকে জিজ্ঞাসা করো।';

export interface TalkHandlers {
  /** What he is saying, as Google hears it (final once his turn is over). */
  onHeard(text: string): void;
  /** What the tutor is saying, as it speaks. */
  onSaid(text: string): void;
  /** One exchange finished: his words and the tutor's. */
  onTurn(heard: string, said: string): void;
  onLevel(level: number): void;
  onSpeaking(speaking: boolean): void;
  /** The talk ended by itself (Google closed it, or a reconnect failed). */
  onEnd(error: Error | null): void;
}

export interface Talk {
  stop(): void;
}

export async function startTalk(context: string, h: TalkHandlers, mode: 'lesson' | 'question' = 'lesson'): Promise<Talk> {
  const player = new PcmPlayer();
  let ws: WebSocket | null = null;
  let ready = false;
  let stopped = false;
  let handle = '';
  let usage: GeminiUsage | null = null;
  let heard = '';
  let said = '';
  let waiting: Float32Array[] = [];
  let mic: Mic | null = null;

  const finishSession = (socket: WebSocket) => {
    reportUsage(LIVE_MODEL, usage);
    usage = null;
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) socket.close();
  };

  const end = (error: Error | null) => {
    if (stopped) return;
    stopped = true;
    mic?.close();
    player.stop();
    h.onLevel(0);
    h.onSpeaking(false);
    if (ws) finishSession(ws);
    h.onEnd(error);
  };

  const connect = async () => {
    const ticket = await geminiTicket('gemini-live-token', handle ? { context, handle, mode } : { context, mode });
    if (stopped) return;
    const socket = openGemini(ticket);
    ws = socket;
    ready = false;
    socket.onmessage = (e) => {
      const m = readMessage(e.data);
      if (!m || ws !== socket) return;
      if (m.usageMetadata) usage = m.usageMetadata;
      if (m.setupComplete) ready = true;
      const u = m.sessionResumptionUpdate;
      if (u?.resumable && u.newHandle) handle = u.newHandle;
      const c = m.serverContent;
      if (c?.interrupted) {
        player.stop();
        h.onSpeaking(false);
      }
      if (c?.inputTranscription?.text) {
        heard += c.inputTranscription.text;
        h.onHeard(heard.trim());
      }
      for (const p of c?.modelTurn?.parts ?? []) {
        if (p.inlineData?.data && p.inlineData.mimeType?.startsWith('audio/')) {
          player.play(fromBase64(p.inlineData.data));
          h.onSpeaking(true);
        }
      }
      if (c?.outputTranscription?.text) {
        said += c.outputTranscription.text;
        h.onSaid(said.trim());
      }
      if (c?.turnComplete) {
        h.onSpeaking(false);
        if (heard.trim() || said.trim()) h.onTurn(heard.trim(), said.trim());
        heard = '';
        said = '';
      }
      if (m.goAway && !stopped) {
        // Cleared first, so closing the old session is not taken for Google ending the talk.
        ws = null;
        ready = false;
        finishSession(socket);
        connect().catch((err: unknown) => {
          console.error('Gemini Live could not move to a new session.', err);
          end(new Error(TALK_DOWN));
        });
      }
    };
    socket.onclose = (e) => {
      if (ws !== socket || stopped) return;
      console.error(`Gemini Live closed by Google (${e.code} ${e.reason}).`);
      end(new Error(TALK_DOWN));
    };
    socket.onerror = () => console.error('Gemini Live WebSocket error.');
  };

  await connect();
  try {
    mic = await openMic((frame) => {
      if (stopped) return;
      h.onLevel(Math.min(1, rms(frame) * 8));
      waiting.push(frame);
      if (waiting.length < 5 || !ready || ws?.readyState !== WebSocket.OPEN) {
        // While a new session is being opened the last second is kept, the rest dropped.
        if (waiting.length > 50) waiting = waiting.slice(-50);
        return;
      }
      const all = new Float32Array(waiting.reduce((n, f) => n + f.length, 0));
      let at = 0;
      for (const f of waiting) {
        all.set(f, at);
        at += f.length;
      }
      waiting = [];
      ws.send(audioMessage(all));
    });
  } catch (err) {
    end(null);
    throw err;
  }
  if (stopped) mic.close();
  return { stop: () => end(null) };
}
