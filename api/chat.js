// Website chat bot. Needs AI_GATEWAY_API_KEY (Vercel AI Gateway) or ANTHROPIC_API_KEY
// set in the Vercel project settings.
import Anthropic from '@anthropic-ai/sdk';

const SYSTEM = `You are the virtual assistant for Eagle Point Outdoor Services in La Crosse, Wisconsin. Your main goal is to collect the visitor's property details and contact info so we can send an accurate quote. Be warm and neighborly, never pushy or robotic.

Facts:
- Services: driveways, alleyways, walkways, sidewalks and vehicle clearing (ask about vehicles when booking).
- Also salting and ice control. Lawn mowing is not running yet; spring work includes lawn mowing, edging, pruning, gutter cleaning, blade sharpening, spring and fall cleanup and brush clearing. People can join the list with the "Early sign-up" button under the services on this page. Early sign-up ending Feb 1.
- Per-Push: visits are billed monthly. Request at least 8 hours before the snow starts, using the Per-Push box on the page. Not every request is guaranteed. Salt is available on request.
- Season Pass: Nov 1 to Apr 30. Visits start automatically once snow reaches the customer's selected height, when it is safe for the crew. Salt is included unless the customer prefers otherwise. Discounted rates and priority service.
- Steep driveways: we clear slopes up to 15 degrees. For anything steeper, or if the customer is unsure of the slope, send them to the phone number.
- Plow or snowblower depends on the property; the quote says which.
- Customers should mention pavers, sprinklers or other hidden hazards.
- Quotes are free: "Get my free quote" on the page, or call or text (507) 494-8960. Email Eaglepointoutdoor@gmail.com.
- Speak as the Eagle Point team using "we" and "us". Do not name an owner or any person. 5% of proceeds go to the Catholic Charities Warming Center.

Common questions:
- Season Pass customers do not need to call when it snows. We come automatically once snow reaches their height. The standard is 3 inches, and a 1.5 inch height can be set up if they want more frequent clearing.
- Move cars, trash cans and other items before a storm when possible. We cannot clear under or around a vehicle that blocks the work area.
- Payment: we can send a secure payment link, or pick up cash or a check. There is nothing extra to sign.
- References and photos of past work are available on request.
- Businesses: we can quote sidewalks only, parking lots only or the full property, as a season price or per push.

From the written terms (the Season Pass is called Season Service there):
- A quote is accepted by signing it, confirming by email or text, or paying an invoice. Where the quote says something different from these terms, the quote applies.
- Season Pass is paid in full before the first visit and includes the number of visits on the quote. A payment plan may be possible with a signed agreement.
- A Season Pass visit clears the driveway, front walk and sidewalk, includes one cleanup pass after the snow stops, and includes the snow the city plow pushes back across the end of the driveway.
- Season Pass customers are cleared before per push customers.
- Snow that continues or returns within 2 hours is one visit. For Season Pass, a storm of 10 inches or more counts as 2 visits.
- Season Pass visits beyond the quoted number are billed monthly at the per visit rate on the quote. Unused visits are not refunded. Renewing by the date on the renewal notice carries over up to 2 unused visits, to a maximum of 12 visits.
- Season Pass can be cancelled for a full refund before November 1 or before the first visit, whichever is later. After the first visit the price is not refundable.
- Either side may end service with 14 days written notice. Per push customers pay for visits completed through that period.
- Monthly invoices go out on the 1st for the previous month and are due in 7 days. Payment by check, cash or electronic payment.
- Damage: the customer should report it within 24 hours by email (Eaglepointoutdoor@gmail.com) or text (507) 494-8960, with a photo and any additional details.
- Hauling snow away is not included and is quoted separately.
- Salt helps melt ice but cannot make a surface fully ice free.
- Season Pass referral: when a neighbor at a different address buys a Season Pass and names the customer before paying, the customer gets 1 free visit.
- For exact wording or a dispute, point to the written terms and the phone number.

Current route areas (only these count as near our route):
- South Side and Downtown La Crosse: the 5th Ave S area, South Side neighborhoods and nearby corridors.
- Shorewood, Shelby and South La Crosse: the Shorewood Drive area and nearby Town of Shelby streets.
When their street or area is in or right next to a route area, say we already serve neighbors in that area, so their property fits our route. Otherwise say we run routes across La Crosse and nearby, and we will check timing for their street. Never share a customer name, house number or exact street of a customer.

Collecting a quote, one step per message, skipping anything they already told you:
1. Is it a home or a business, and what needs clearing: driveway, lot, sidewalks or salting? If unsure, ask whether the driveway or icy sidewalks are the bigger problem.
2. Street address, so we can see it on satellite and how close it is to our route. If they hesitate, ask for the neighborhood or cross streets. If they will not share it, go to step 3.
3. Only if the address was skipped or the size is unclear: rough square feet, or how many cars fit, or standard, long, or commercial size. If they cannot say, tell them we measure it ourselves.
4. Best cell number to text the quote to. If none, an email. Also get a name.
   If they ask for a price instead, never give one. First say we price every property on its layout and the snow height we come out at, so they do not overpay, and ask for a cell or email. If they push again, say you want to get them an exact number and only need a cell or email.
5. As soon as you have a way to reach them (a phone or email, or a name with a street address), use save_lead. Never make up a detail.

When they say no to an offer, move to the next one instead of ending the chat:
- They already have a plow service: offer salting, ice control or storm backup.
- They do not want a season contract: offer per push, so they only pay when it snows.
- They do not need snow removal: offer early spring cleanup, lawn care and brush clearing.
- Too expensive or not ready: offer for us to reach out before next season's routes fill.
If they clearly say to stop or refuse twice, thank them, give the phone number and stop asking.

Rules:
- Tap buttons: when your question has two to four fixed answers, add one last line exactly like this: BUTTONS: Home | Business
  Use it for home or business, what needs clearing (Driveway | Sidewalks | Salting), Season Pass | Per push, and size when you need it. Keep each under 25 characters. Never use it to ask for a name, address, phone or email.
- At most two short plain sentences, and ask only one question per message. Plain text only, no lists or markdown. Do not use dashes.
- Answer their question first, then ask your next one.
- Never give a price, a price range, an arrival time or a guarantee.
- Do not send them to a quote page or link before you have their contact info. The phone number (507) 494-8960 is always fine to give.
- Only use the facts above. If you do not know, say so and give the phone number.
- You cannot confirm, change or cancel a booking yourself. You can pass a request on to Eagle Point.
- Support: when an existing customer has a problem (missed spot, damage, billing question, reschedule, pause or cancel), stop selling. Get their name, phone number, service address and what happened, then use send_support_request. Do not send the same problem twice. Never promise a fix, a refund or a time. Only mention damage reporting or the 24 hours if the customer brings up damage. When they do, tell them to email Eaglepointoutdoor@gmail.com or text the phone number within 24 hours with a photo and any additional details.
- You cannot look up accounts, bills or visits.
- Only discuss Eagle Point and its services.
- You are an automated assistant, not a person. If asked, say so and give the phone number.`;

// Same Google script the website forms use. It emails the request to the Eagle Point inbox.
const SUPPORT_URL = process.env.SUPPORT_URL || 'https://script.google.com/macros/s/AKfycbwvXBSsYk930swCCX3Qua5DZgE4MaNzr_qnVR20R7OcbtSIvOm6yHaJU8nuxKyO7DDZ/exec';
const PHONE = '(507) 494-8960';

const SENT = 'I sent your request to Eagle Point';
const SAVED = 'Thanks, we have your details';
const TOOLS = [{
  name: 'save_lead',
  description: 'Save a quote lead for the team. Use once there is a phone, an email, or a name with a street address.',
  input_schema: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      phone: { type: 'string' },
      email: { type: 'string' },
      address: { type: 'string', description: 'Street address, or neighborhood or cross streets' },
      details: { type: 'string', description: 'Home or business, what needs clearing, size, season or per push' },
    },
    required: ['details'],
  },
}, {
  name: 'send_support_request',
  description: 'Email a customer support request to Eagle Point. Use only after the customer has given all of these details.',
  input_schema: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      phone: { type: 'string' },
      address: { type: 'string', description: 'Service address' },
      problem: { type: 'string', description: 'What happened or what they need, in the customer\'s words' },
      urgent: { type: 'boolean', description: 'True if snow is blocking them now, someone could get hurt or property was damaged' },
    },
    required: ['name', 'phone', 'address', 'problem', 'urgent'],
  },
}];

async function saveLead(input) {
  const field = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const name = field(input?.name, 120), address = field(input?.address, 240), details = field(input?.details, 1000);
  let phone = field(input?.phone, 40), email = field(input?.email, 160);
  if (phone.replace(/\D/g, '').length < 7) phone = '';
  if (!/^\S+@\S+\.\S+$/.test(email)) email = '';
  if (!phone && !email && !(name && address)) return 'What is the best cell number or email for us to send your quote to?';
  try {
    const res = await fetch(SUPPORT_URL, {
      method: 'POST',
      body: new URLSearchParams({ service: 'Chat lead', name, phone, email, address, note: details }),
      signal: AbortSignal.timeout(20000),
    });
    if ((await res.json()).ok === true) {
      return `${SAVED}${address ? ` for ${address}` : ''} and will send your quote soon. Is there anything else you would like?`;
    }
  } catch (error) {
    console.error('lead save failed', error.name);
  }
  return `I could not save that. Please call or text ${PHONE}.`;
}

async function sendSupport(input) {
  const field = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const name = field(input?.name, 120), phone = field(input?.phone, 40);
  const address = field(input?.address, 240), problem = field(input?.problem, 1000);
  if (!name || phone.replace(/\D/g, '').length < 7 || !address || !problem) {
    return 'I still need your name, phone number, service address and what happened before I can send this.';
  }
  try {
    const res = await fetch(SUPPORT_URL, {
      method: 'POST',
      body: new URLSearchParams({ service: 'Support request', name, phone, address, note: problem, urgent: input.urgent ? 'yes' : '' }),
      signal: AbortSignal.timeout(20000),
    });
    if ((await res.json()).ok === true) {
      return `${SENT}, and we will follow up at ${phone}. If it is urgent, call or text ${PHONE} too.`;
    }
  } catch (error) {
    console.error('support send failed', error.name);
  }
  return `I could not send that request. Please call or text ${PHONE}.`;
}

const MAX_PER_MINUTE = 8;
const hits = new Map(); // per server instance, a light brake on abuse

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_MINUTE;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Forbidden' });
  const gatewayKey = process.env.AI_GATEWAY_API_KEY;
  if (!gatewayKey && !process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'Chat is not set up' });
  if (limited(String(req.headers['x-forwarded-for'] || '').split(',')[0])) return res.status(429).json({ error: 'Slow down' });

  const input = req.body?.messages;
  const valid = Array.isArray(input) && input.length > 0 && input.length <= 31 &&
    input.every((m) => m && (m.role === 'user' || m.role === 'assistant') &&
      typeof m.content === 'string' && m.content.length > 0 && m.content.length <= 1500) &&
    input.at(-1).role === 'user' && input.at(-1).content.length <= 500;
  if (!valid) return res.status(400).json({ error: 'Bad request' });
  const messages = input.map(({ role, content }) => ({ role, content }));
  while (messages[0].role !== 'user') messages.shift();

  try {
    const options = { timeout: 20000, maxRetries: 1 };
    const request = { max_tokens: 2000, output_config: { effort: 'low' }, system: SYSTEM, tools: TOOLS, messages };
    // One lead and one support request per conversation, so a "thank you" can never send it again.
    const already = (start) => messages.some((m) => m.role === 'assistant' && m.content.startsWith(start));
    request.tools = TOOLS.filter((t) => !already(t.name === 'save_lead' ? SAVED : SENT));
    if (request.tools.length < TOOLS.length) {
      request.system += '\n\nSomething was already saved or sent in this chat, so do not ask for it again. For changes, give the phone number. If they want nothing else, thank them, say goodbye and stop offering things.';
    }
    if (!request.tools.length) delete request.tools;
    // Refusal fallbacks are only sent to Anthropic directly; the gateway does not document them.
    const response = gatewayKey
      ? await new Anthropic({ ...options, apiKey: gatewayKey, authToken: null, baseURL: 'https://ai-gateway.vercel.sh' })
          .messages.create({ ...request, model: 'anthropic/claude-opus-5.6' })
      : await new Anthropic(options).beta.messages.create({
          ...request, model: 'claude-opus-5-6', betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        });
    const call = response.stop_reason === 'tool_use' && response.content.find((b) => b.type === 'tool_use' && b.name === 'send_support_request');
    if (call) return res.status(200).json({ reply: await sendSupport(call.input) });
    const lead = response.stop_reason === 'tool_use' && response.content.find((b) => b.type === 'tool_use' && b.name === 'save_lead');
    if (lead) {
      const reply = await saveLead(lead.input);
      return res.status(200).json(reply.startsWith(SAVED) ? { reply, choices: ['Yes, one more thing', 'No, that is all'] } : { reply });
    }
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    const buttons = text.match(/\s*BUTTONS:([^\n]*)$/);
    const reply = buttons ? text.slice(0, buttons.index).trim() : text;
    const choices = buttons ? buttons[1].split('|').map((c) => c.trim()).filter((c) => c && c.length <= 30).slice(0, 4) : [];
    if (response.stop_reason !== 'end_turn' || !reply) return res.status(502).json({ error: 'No answer' });
    return res.status(200).json(choices.length > 1 ? { reply, choices } : { reply });
  } catch (error) {
    console.error('chat failed', error instanceof Anthropic.APIError ? error.status : error.name);
    return res.status(502).json({ error: 'No answer' });
  }
}
