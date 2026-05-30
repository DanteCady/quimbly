(function () {
  "use strict";

  var script = document.currentScript;
  if (!script) return;

  var chatbotId = script.getAttribute("data-chatbot-id");
  if (!chatbotId) {
    console.error("[Quimbly] Missing data-chatbot-id attribute");
    return;
  }

  var appUrl = script.src.replace(/\/widget\/quimbly\.js.*$/, "");
  var visitorId = localStorage.getItem("quimbly_vid_" + chatbotId);
  if (!visitorId) {
    visitorId = "v_" + Math.random().toString(36).slice(2, 18);
    localStorage.setItem("quimbly_vid_" + chatbotId, visitorId);
  }

  var config = null;
  var conversationId = null;
  var isOpen = false;
  var showLeadForm = false;

  var styles = document.createElement("style");
  styles.textContent =
    ".quimbly-widget{position:fixed;z-index:999999;font-family:system-ui,-apple-system,sans-serif}" +
    ".quimbly-bubble{width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;box-shadow:0 4px 24px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;font-size:18px;transition:transform .2s}" +
    ".quimbly-bubble:hover{transform:scale(1.05)}" +
    ".quimbly-panel{position:fixed;bottom:80px;width:380px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);background:#fff;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,.12);display:none;flex-direction:column;overflow:hidden;border:1px solid #e4e4e7}" +
    ".quimbly-panel.open{display:flex}" +
    ".quimbly-header{padding:16px;color:#fff;display:flex;align-items:center;gap:12px}" +
    ".quimbly-header-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:600}" +
    ".quimbly-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:#fafafa}" +
    ".quimbly-msg{max-width:85%;padding:10px 14px;border-radius:12px;font-size:14px;line-height:1.5}" +
    ".quimbly-msg.user{align-self:flex-end;background:#6366f1;color:#fff;border-bottom-right-radius:4px}" +
    ".quimbly-msg.bot{align-self:flex-start;background:#fff;border:1px solid #e4e4e7;border-bottom-left-radius:4px;color:#18181b}" +
    ".quimbly-input-area{padding:12px;border-top:1px solid #e4e4e7;display:flex;gap:8px;background:#fff}" +
    ".quimbly-input{flex:1;border:1px solid #e4e4e7;border-radius:8px;padding:10px 12px;font-size:14px;outline:none}" +
    ".quimbly-input:focus{border-color:#6366f1}" +
    ".quimbly-send{background:#6366f1;color:#fff;border:none;border-radius:8px;padding:10px 16px;cursor:pointer;font-size:14px}" +
    ".quimbly-send:disabled{opacity:.5;cursor:not-allowed}" +
    ".quimbly-lead{padding:16px;display:flex;flex-direction:column;gap:8px}" +
    ".quimbly-lead input,.quimbly-lead textarea{border:1px solid #e4e4e7;border-radius:8px;padding:8px 12px;font-size:14px}" +
    ".quimbly-branding{text-align:center;font-size:11px;color:#a1a1aa;padding:6px}" +
    ".quimbly-branding a{color:#6366f1;text-decoration:none}";
  document.head.appendChild(styles);

  var widget = document.createElement("div");
  widget.className = "quimbly-widget";
  document.body.appendChild(widget);

  var bubble = document.createElement("button");
  bubble.className = "quimbly-bubble";
  bubble.setAttribute("aria-label", "Open chat");
  widget.appendChild(bubble);

  var panel = document.createElement("div");
  panel.className = "quimbly-panel";
  widget.appendChild(panel);

  function positionWidget(pos) {
    var isLeft = pos === "bottom-left";
    widget.style.bottom = "24px";
    widget.style[isLeft ? "left" : "right"] = "24px";
    panel.style[isLeft ? "left" : "right"] = "24px";
  }

  function renderHeader() {
    return (
      '<div class="quimbly-header" style="background:' +
      config.primary_color +
      '"><div class="quimbly-header-avatar">' +
      (config.avatar_text || "Q") +
      '</div><div><strong>' +
      (config.business_name || "Chat") +
      "</strong></div></div>"
    );
  }

  function addMessage(role, text) {
    var el = document.createElement("div");
    el.className = "quimbly-msg " + (role === "user" ? "user" : "bot");
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  var messagesEl = document.createElement("div");
  messagesEl.className = "quimbly-messages";

  function renderPanel() {
    panel.innerHTML = renderHeader();
    panel.appendChild(messagesEl);
    addMessage("bot", config.welcome_message);

    var inputArea = document.createElement("div");
    inputArea.className = "quimbly-input-area";
    var input = document.createElement("input");
    input.className = "quimbly-input";
    input.placeholder = config.placeholder_text || "Ask a question...";
    var sendBtn = document.createElement("button");
    sendBtn.className = "quimbly-send";
    sendBtn.textContent = "Send";
    inputArea.appendChild(input);
    inputArea.appendChild(sendBtn);
    panel.appendChild(inputArea);

    var branding = document.createElement("div");
    branding.className = "quimbly-branding";
    branding.innerHTML = 'Powered by <a href="' + appUrl + '" target="_blank">Quimbly</a>';
    panel.appendChild(branding);

    function sendMessage() {
      var msg = input.value.trim();
      if (!msg) return;
      input.value = "";
      sendBtn.disabled = true;
      addMessage("user", msg);

      fetch(appUrl + "/api/widget/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatbotId: chatbotId,
          message: msg,
          visitorId: visitorId,
          conversationId: conversationId,
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          if (data.success && data.data) {
            conversationId = data.data.conversationId;
            addMessage("bot", data.data.reply);
            if (data.data.leadCaptureEnabled && data.data.isFallback) {
              showLeadForm = true;
              renderLeadForm();
            }
          } else {
            addMessage("bot", "Sorry, something went wrong. Please try again.");
          }
        })
        .catch(function () {
          addMessage("bot", "Connection error. Please try again.");
        })
        .finally(function () {
          sendBtn.disabled = false;
          input.focus();
        });
    }

    sendBtn.addEventListener("click", sendMessage);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") sendMessage();
    });
  }

  function renderLeadForm() {
    if (!showLeadForm || !config.lead_capture_enabled) return;
    var form = document.createElement("div");
    form.className = "quimbly-lead";
    form.innerHTML =
      "<p style='font-size:13px;margin:0'>" +
      (config.lead_capture_prompt || "Leave your contact info and we'll follow up.") +
      "</p>" +
      '<input type="text" id="q-name" placeholder="Name" />' +
      '<input type="email" id="q-email" placeholder="Email" />' +
      '<input type="tel" id="q-phone" placeholder="Phone (optional)" />' +
      '<textarea id="q-msg" placeholder="Your question" rows="2"></textarea>' +
      '<button class="quimbly-send" id="q-submit">Submit</button>';
    messagesEl.appendChild(form);
    document.getElementById("q-submit").addEventListener("click", function () {
      fetch(appUrl + "/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatbotId: chatbotId,
          name: document.getElementById("q-name").value,
          email: document.getElementById("q-email").value,
          phone: document.getElementById("q-phone").value || undefined,
          message: document.getElementById("q-msg").value || undefined,
          conversationId: conversationId,
        }),
      }).then(function () {
        addMessage("bot", "Thanks! We'll be in touch soon.");
        showLeadForm = false;
        form.remove();
      });
    });
  }

  bubble.addEventListener("click", function () {
    isOpen = !isOpen;
    panel.classList.toggle("open", isOpen);
  });

  fetch(appUrl + "/api/widget/config/" + chatbotId)
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      if (!data.success || !data.data) {
        console.error("[Quimbly] Failed to load chatbot config");
        return;
      }
      config = data.data;
      bubble.style.background = config.primary_color;
      bubble.textContent = config.avatar_text || "Q";
      positionWidget(config.position);
      renderPanel();
    })
    .catch(function () {
      console.error("[Quimbly] Config load failed");
    });
})();
