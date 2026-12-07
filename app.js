const panel = document.getElementById('chatPanel');
const messages = document.getElementById('messages');
const input = document.getElementById('userInput');
// Set this to the deployed Cloudflare Worker URL ending in /api/chat.
const AI_ENDPOINT = '';
const conversation = [];
const openers = ['chatLauncher','openChatTop','heroChat','helpChat'];
openers.forEach(id => document.getElementById(id).addEventListener('click', () => { panel.hidden = false; input.focus(); }));
document.getElementById('closeChat').addEventListener('click', () => panel.hidden = true);

const orders = {
  'ORD-1001': {name:'Everyday Ceramic Mug', status:'Processing', date:'10 December 2026', detail:'Your order has been received and is being prepared.'},
  'ORD-1002': {name:'Canvas Weekend Tote', status:'Dispatched', date:'9 December 2026', detail:'Your parcel has left our warehouse and is on its way.'},
  'ORD-1003': {name:'Reusable Water Bottle', status:'Delivered', date:'5 December 2026', detail:'This order was marked as delivered.'}
};
const faqs = {
  delivery: 'Standard delivery is free on demo orders over £30 and usually takes 3–5 working days. Express delivery is £4.99 and usually takes 1–2 working days.',
  returns: 'Our demo returns policy allows eligible unused items to be returned within 30 days of delivery. In this demo, I can record a return request, but no real return is submitted.',
  refund: 'Once a returned item is received and checked, a refund is normally sent to the original payment method. Demo refunds are not processed.',
  payment: 'This is a demonstration storefront. It does not accept payments or store payment details.',
  product: 'Our demo catalogue includes an Everyday Ceramic Mug (£12), Canvas Weekend Tote (£18), and Reusable Water Bottle (£16).'
};
function addMessage(text, who='bot') {
  const row = document.createElement('div'); row.className = `message ${who}`;
  const bubble = document.createElement('div'); bubble.className='bubble'; bubble.textContent=text;
  row.appendChild(bubble); messages.appendChild(row); messages.scrollTop=messages.scrollHeight;
}
function orderLookup(text) {
  const match = text.toUpperCase().match(/ORD-\d{4}/);
  if (!match) return null;
  const id=match[0], order=orders[id];
  if (!order) return `I couldn't find ${id} in our sample order database. Please check the number. Try ORD-1001, ORD-1002 or ORD-1003.`;
  return `Order ${id}\nItem: ${order.name}\nStatus: ${order.status}\n${order.detail}\nEstimated delivery / delivery date: ${order.date}\n\nThis is sample tracking data for the demo.`;
}
function reply(raw) {
  const t=raw.toLowerCase();
  const lookup=orderLookup(raw); if(lookup) return lookup;
  if(t.includes('track') || t.includes('where is') || t.includes('my order') || t.includes('order status')) return 'Of course! Please enter your order number. You can try ORD-1001, ORD-1002 or ORD-1003.';
  if(t.includes('return') || t.includes('exchange')) return faqs.returns;
  if(t.includes('refund') || t.includes('money back')) return faqs.refund;
  if(t.includes('deliver') || t.includes('shipping') || t.includes('postage')) return faqs.delivery;
  if(t.includes('product') || t.includes('price') || t.includes('catalogue') || t.includes('catalog')) return faqs.product;
  if(t.includes('pay') || t.includes('card') || t.includes('payment')) return faqs.payment;
  if(t.includes('person') || t.includes('human') || t.includes('agent') || t.includes('someone')) return 'I can flag this for the customer support team. In this demo, no live agent is connected. A real deployment can send the conversation to staff by email or a helpdesk.';
  if(t.includes('hello') || t.includes('hi ') || t==='hi' || t==='hey') return 'Hello! How can I help? You can ask me to track an order, explain delivery, learn about returns, or answer a product question.';
  return 'I can help with order tracking, delivery, returns, refunds and product information. What would you like to know? You can also choose one of the quick actions above.';
}
async function send(text) {
  const value=(text || input.value).trim(); if(!value) return;
  addMessage(value,'user'); input.value='';
  conversation.push({role:'user',content:value});
  const typing = document.createElement('div');
  typing.className = 'message bot';
  typing.innerHTML = '<div class="bubble">Thinking…</div>';
  messages.appendChild(typing); messages.scrollTop=messages.scrollHeight;

  let answer;
  try {
    if (!AI_ENDPOINT) {
      await new Promise(resolve => window.setTimeout(resolve,250));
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
    answer = 'Sorry, the AI assistant is temporarily unavailable. ' + reply(value);
  }

  typing.remove();
  conversation.push({role:'assistant',content:answer});
  if (conversation.length > 12) conversation.splice(0, conversation.length - 12);
  addMessage(answer,'bot');
}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();send();});
document.querySelectorAll('.quick-actions button').forEach(b=>b.addEventListener('click',()=>send(b.dataset.message)));