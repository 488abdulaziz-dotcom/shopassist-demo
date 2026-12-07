const panel = document.getElementById('chatPanel');
const messages = document.getElementById('messages');
const input = document.getElementById('userInput');
// Leave blank for the free scripted demo. A real AI endpoint is optional and is not connected.
const AI_ENDPOINT = '';
const conversation = [];
let pendingIntent = '';
const openers = ['chatLauncher','openChatTop','heroChat','helpChat'];
openers.forEach(id => {
  const button = document.getElementById(id);
  if (button) button.addEventListener('click', () => { panel.hidden = false; input.focus(); });
});
document.getElementById('closeChat').addEventListener('click', () => panel.hidden = true);

const orders = {
  'ORD-1001': {name:'Everyday Ceramic Mug', status:'Processing', date:'10 December 2026', detail:'Your order has been received and is being prepared.'},
  'ORD-1002': {name:'Canvas Weekend Tote', status:'Dispatched', date:'9 December 2026', detail:'Your parcel has left our warehouse and is on its way.'},
  'ORD-1003': {name:'Reusable Water Bottle', status:'Delivered', date:'5 December 2026', detail:'This order was marked as delivered.'}
};
const products = [
  {name:'Everyday Ceramic Mug',price:12,description:'A simple everyday mug.'},
  {name:'Canvas Weekend Tote',price:18,description:'A reusable tote for everyday essentials.'},
  {name:'Reusable Water Bottle',price:16,description:'A reusable bottle for drinks on the go.'}
];
const faqs = {
  delivery:'Standard delivery is free on demo orders over £30 and usually takes 3–5 working days. Express delivery is £4.99 and usually takes 1–2 working days.',
  returns:'Eligible unused items can be returned within 30 days of delivery in this demo policy. I can explain the steps, but I cannot submit a real return.',
  refund:'After a returned item is received and checked, a refund would normally go to the original payment method. This demo does not process refunds.',
  payment:'This is a demonstration storefront. It does not accept payments or store payment details.',
  contact:'This demo has no live support agent connected. A real store could connect this chat to its support inbox or helpdesk.'
};

function addMessage(text, who='bot') {
  const row = document.createElement('div');
  row.className = `message ${who}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  row.appendChild(bubble);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
}
function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9£\s-]/g,' ').replace(/\s+/g,' ').trim();
}
function findOrderId(text) {
  const match = text.toUpperCase().match(/ORD\s*-?\s*\d{4}/);
  return match ? match[0].replace(/\s/g,'').replace('ORD','ORD-') : null;
}
function orderLookup(id) {
  const order = orders[id];
  if (!order) return `I couldn't find ${id} in the sample order list. Please check the number. Demo order numbers are ORD-1001, ORD-1002 and ORD-1003.`;
  return `Order ${id}\nItem: ${order.name}\nStatus: ${order.status}\n${order.detail}\nEstimated delivery / delivery date: ${order.date}\n\nThis is fictional sample tracking data, not a live courier update.`;
}
function productList() {
  return 'Here is our sample catalogue:\n' + products.map(p => `• ${p.name} — £${p.price}\n  ${p.description}`).join('\n');
}
function recommendProduct(text) {
  if (/mug|coffee|tea|cup/.test(text)) return 'You may like the Everyday Ceramic Mug (£12). It is the mug in our sample catalogue.';
  if (/bag|tote|carry|shopping/.test(text)) return 'The Canvas Weekend Tote (£18) may suit you. It is the bag in our sample catalogue.';
  if (/bottle|water|drink|hydration/.test(text)) return 'The Reusable Water Bottle (£16) may suit you. It is the bottle in our sample catalogue.';
  if (/cheap|under\s*15|budget/.test(text)) return 'The Everyday Ceramic Mug (£12) is our lowest-priced sample item. The other items are £16 and £18.';
  if (/compare|difference/.test(text)) return 'The mug is £12, the bottle is £16, and the tote is £18. They serve different everyday uses; tell me what you need and I can suggest one.';
  return null;
}
function reply(raw) {
  const t = normalize(raw);
  const id = findOrderId(raw);

  if (id) {
    pendingIntent = '';
    return orderLookup(id);
  }
  if (pendingIntent === 'order') {
    pendingIntent = '';
    return 'I did not spot an order number in that message. Please use a sample number such as ORD-1001, ORD-1002 or ORD-1003.';
  }
  if (pendingIntent === 'return') {
    pendingIntent = '';
    return 'Thanks. For this demo, no return request has been submitted. The sample policy is that eligible unused items can be returned within 30 days of delivery. A real store would verify the order and provide a returns label or instructions.';
  }

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(t)) {
    return 'Hello! Welcome to ShopAssist. I can help with sample order tracking, delivery, returns, refunds and product questions. What can I help you with?';
  }
  if (/\b(thank you|thanks|cheers)\b/.test(t)) return 'You’re welcome! Is there anything else about the sample shop I can help with?';
  if (/\b(track|tracking|where is|where's|order status|my order)\b/.test(t)) {
    pendingIntent = 'order';
    return 'Of course. Please send your order number, for example ORD-1001. These are sample orders, so they do not show live purchases.';
  }
  if (/\b(return|send back|exchange)\b/.test(t)) {
    pendingIntent = 'return';
    return 'I can explain the returns process. The sample policy allows eligible unused items to be returned within 30 days of delivery. If you want to continue, send your order number. No real return will be created in this demo.';
  }
  if (/\b(refund|money back|reimburse)\b/.test(t)) return faqs.refund;
  if (/\b(delivery|deliver|shipping|postage|dispatch|how long)\b/.test(t)) return faqs.delivery;
  if (/\b(product|price|cost|catalogue|catalog|what do you sell|items)\b/.test(t)) return productList();
  const recommendation = recommendProduct(t);
  if (recommendation) return recommendation;
  if (/\b(pay|payment|card|checkout)\b/.test(t)) return faqs.payment;
  if (/\b(person|human|agent|someone|staff|contact|support team)\b/.test(t)) return faqs.contact;
  if (/\b(cancel|change address|wrong address|change order)\b/.test(t)) return 'I can’t change or cancel orders in this demo. A real store would need to verify the order and check whether it has already been dispatched. Please contact the store directly for a real order.';
  if (/\b(opening hours|business hours|phone number|email address)\b/.test(t)) return 'The demo shop has not been given real contact details or opening hours. A live store should add its verified contact information here.';
  if (/\b(yes|yeah|yep|please)\b/.test(t) && pendingIntent === 'return') return 'Please send the sample order number (for example ORD-1001). Remember, this demo cannot submit a real return.';
  return 'I’m not sure I understood that. I can help with:\n• Track a sample order (send ORD-1001)\n• Delivery times and charges\n• Returns and refunds\n• Product prices and recommendations\n• Payment and support information';
}

async function send(text) {
  const value = (text || input.value).trim();
  if (!value) return;
  addMessage(value,'user');
  input.value = '';
  conversation.push({role:'user',content:value});
  const typing = document.createElement('div');
  typing.className = 'message bot';
  const typingBubble = document.createElement('div');
  typingBubble.className = 'bubble';
  typingBubble.textContent = 'Thinking…';
  typing.appendChild(typingBubble);
  messages.appendChild(typing);
  messages.scrollTop = messages.scrollHeight;

  let answer;
  try {
    if (!AI_ENDPOINT) {
      await new Promise(resolve => window.setTimeout(resolve,220));
      answer = reply(value);
    } else {
      const response = await fetch(AI_ENDPOINT, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({messages:conversation.slice(-10)})
      });
      const data = await response.json();
      if (!response.ok || !data.reply) throw new Error(data.error || 'AI request failed');
      answer = data.reply;
    }
  } catch (error) {
    answer = 'The connected assistant is temporarily unavailable. Here is the demo help instead:\n' + reply(value);
  }
  typing.remove();
  conversation.push({role:'assistant',content:answer});
  if (conversation.length > 12) conversation.splice(0, conversation.length - 12);
  addMessage(answer,'bot');
}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();send();});
document.querySelectorAll('.quick-actions button').forEach(button => {
  button.addEventListener('click', () => send(button.dataset.message));
});
