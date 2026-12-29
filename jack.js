// Jack, the Globalink chatbot. Edit the [brackets] below.
(function () {
function start() {
document.body.insertAdjacentHTML("beforeend", `
<style>
  #bot-btn{position:fixed;bottom:20px;right:20px;border:0;border-radius:30px;padding:14px 20px;
    background:#0b4f8a;color:#fff;font:bold 15px sans-serif;cursor:pointer;z-index:9999;
    box-shadow:0 4px 12px rgba(0,0,0,.3)}
  #bot-box{position:fixed;bottom:85px;right:20px;width:min(340px,90vw);height:min(460px,70vh);
    background:#fff;color:#222;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);
    display:flex;flex-direction:column;overflow:hidden;z-index:9999;font:14px sans-serif}
  #bot-box[hidden]{display:none}
  #bot-head{background:#0b4f8a;color:#fff;padding:12px}
  #bot-log{flex:1;overflow-y:auto;padding:10px}
  .msg{margin:6px 0;padding:8px 10px;border-radius:10px;background:#eee;width:fit-content;
    max-width:85%;white-space:pre-line}
  .me{background:#dbeafe;margin-left:auto}
  #bot-menu{padding:4px 8px}
  #bot-menu button{margin:3px;padding:5px 10px;border:1px solid #0b4f8a;border-radius:15px;
    background:#fff;color:#0b4f8a;cursor:pointer}
  #bot-form{display:flex;border-top:1px solid #ddd}
  #bot-input{flex:1;min-width:0;border:0;padding:12px;outline:none}
  #bot-form button{border:0;background:#0b4f8a;color:#fff;padding:0 16px;cursor:pointer}
</style>
<button id="bot-btn" type="button">💬 Ask Jack</button>
<div id="bot-box" hidden>
  <div id="bot-head"><b>Jack</b><br>Your virtual assistant</div>
  <div id="bot-log" aria-live="polite"></div>
  <div id="bot-menu"></div>
  <form id="bot-form">
    <input id="bot-input" maxlength="1000" placeholder="Type your question..." autocomplete="off" aria-label="Your question">
    <button>Send</button>
  </form>
</div>
`);
(function () {
  // EDIT: replace the [brackets] with your real details
  const topics = [
    { label: "About us", words: ["about", "globalink", "who are"],
      answer: "Globalink Mentorship Initiative [what you do and who you serve]." },
    { label: "Join as mentee", words: ["mentee", "join", "apply", "need a mentor"],
      answer: "To get a mentor: [who can apply, how, and the deadline]." },
    { label: "Become a mentor", words: ["become", "volunteer", "be a mentor"],
      answer: "Thank you for wanting to mentor! [requirements and how to apply]." },
    { label: "Programmes", words: ["program", "area", "career", "course"],
      answer: "Our mentorship areas: [list them]." },
    { label: "Contact", words: ["contact", "email", "phone", "call", "reach"],
      answer: "Email: [email]\nPhone/WhatsApp: [number]" }
  ];

  const $ = id => document.getElementById(id);
  function say(text, mine) {
    const d = document.createElement("div");
    d.className = "msg" + (mine ? " me" : "");
    d.textContent = text;
    $("bot-log").appendChild(d);
    $("bot-log").scrollTop = $("bot-log").scrollHeight;
    return d;
  }
  const history = [];
  let busy = false;
  // Buttons give your fixed answers; typed questions go to the AI
  async function reply(q, topic) {
    if (busy) return;
    say(q, true);
    if (topic) { say(topic.answer); return; }
    busy = true;
    const bubble = say("Jack is typing...");
    history.push({ role: "user", content: q });
    try {
      const res = await fetch("/chat.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-7) })
      });
      const data = await res.json();
      bubble.textContent = data.answer;
      if (res.ok) history.push({ role: "assistant", content: data.answer });
      else history.pop();
    } catch (err) {
      bubble.textContent = "Sorry, I could not connect. Please try again.";
      history.pop();
    }
    $("bot-log").scrollTop = $("bot-log").scrollHeight;
    busy = false;
  }
  topics.forEach(t => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t.label;
    b.onclick = () => reply(t.label, t);
    $("bot-menu").appendChild(b);
  });
  $("bot-btn").onclick = () => { $("bot-box").hidden = !$("bot-box").hidden; };
  $("bot-form").onsubmit = e => {
    e.preventDefault();
    const q = $("bot-input").value.trim();
    if (!q || busy) return;
    reply(q);
    $("bot-input").value = "";
  };
  say("Hi! I'm Jack, your virtual assistant at Globalink Mentorship Initiative. Ask me about your studies. I am an AI and can make mistakes, so check important facts. Please do not share personal details.");
})();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
else start();
})();
