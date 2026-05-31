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
  var convStorageKey = "quimbly_cid_" + chatbotId;
  var gateStorageKey = "quimbly_gate_" + chatbotId;
  var visitorId = localStorage.getItem("quimbly_vid_" + chatbotId);
  if (!visitorId) {
    visitorId = "v_" + Math.random().toString(36).slice(2, 18);
    localStorage.setItem("quimbly_vid_" + chatbotId, visitorId);
  }

  var config = null;
  var conversationId = sessionStorage.getItem(convStorageKey);
  var isOpen = false;
  var showLeadForm = false;
  var userMessageCount = 0;
  var resolutionEl = null;
  var pendingCloseOnResolve = false;
  var gateCompleted = sessionStorage.getItem(gateStorageKey) === "1";
  var chatInterfaceReady = false;

  var styles = document.createElement("style");
  styles.textContent =
    ".quimbly-widget{position:fixed;z-index:999999;font-family:system-ui,-apple-system,sans-serif;color:#18181b;color-scheme:light}" +
    ".quimbly-widget *,.quimbly-widget *::before,.quimbly-widget *::after{box-sizing:border-box}" +
    ".quimbly-bubble{width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;box-shadow:0 4px 24px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;font-size:18px;transition:transform .2s;overflow:hidden}" +
    ".quimbly-bubble:hover{transform:scale(1.05)}" +
    ".quimbly-panel{position:fixed;bottom:80px;width:380px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);background:#fff;color:#18181b;color-scheme:light;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,.12);display:none;flex-direction:column;overflow:hidden;border:1px solid #e4e4e7}" +
    ".quimbly-panel.open{display:flex}" +
    ".quimbly-header{padding:16px;color:#fff;display:flex;align-items:center;gap:12px}" +
    ".quimbly-header-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:600;color:#fff;overflow:hidden}" +
    ".quimbly-header-avatar img,.quimbly-bubble img{width:100%;height:100%;object-fit:cover;border-radius:50%}" +
    ".quimbly-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:#fafafa;color:#18181b}" +
    ".quimbly-msg{max-width:85%;padding:10px 14px;border-radius:12px;font-size:14px;line-height:1.5}" +
    ".quimbly-msg.user{align-self:flex-end;background:#6366f1;color:#fff;border-bottom-right-radius:4px}" +
    ".quimbly-msg.bot{align-self:flex-start;background:#fff;border:1px solid #e4e4e7;border-bottom-left-radius:4px;color:#18181b}" +
    ".quimbly-msg.bot p{margin:0 0 .65em}.quimbly-msg.bot p:last-child{margin-bottom:0}" +
    ".quimbly-msg.bot ul,.quimbly-msg.bot ol{margin:.35em 0 .65em;padding-left:1.25em}" +
    ".quimbly-msg.bot ul{list-style:disc}.quimbly-msg.bot ol{list-style:decimal}" +
    ".quimbly-msg.bot li{margin:.2em 0}.quimbly-msg.bot strong{font-weight:600}.quimbly-msg.bot em{font-style:italic}" +
    ".quimbly-typing{align-self:flex-start;display:flex;align-items:center;gap:5px;padding:12px 14px;background:#fff;border:1px solid #e4e4e7;border-radius:12px;border-bottom-left-radius:4px}" +
    ".quimbly-typing span{width:6px;height:6px;border-radius:50%;background:#a1a1aa;animation:quimbly-dot 1.2s ease-in-out infinite}" +
    ".quimbly-typing span:nth-child(2){animation-delay:.15s}.quimbly-typing span:nth-child(3){animation-delay:.3s}" +
    "@keyframes quimbly-dot{0%,80%,100%{opacity:.35;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}" +
    ".quimbly-input-area{padding:12px;border-top:1px solid #e4e4e7;display:flex;gap:8px;background:#fff}" +
    ".quimbly-input{flex:1;border:1px solid #e4e4e7;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important;caret-color:#18181b!important}" +
    ".quimbly-input::placeholder{color:#71717a!important;opacity:1;-webkit-text-fill-color:#71717a!important}" +
    ".quimbly-input:focus{border-color:#6366f1}" +
    ".quimbly-send{background:#6366f1;color:#fff;border:none;border-radius:8px;padding:10px 16px;cursor:pointer;font-size:14px}" +
    ".quimbly-send:disabled{opacity:.5;cursor:not-allowed}" +
    ".quimbly-lead{padding:16px;display:flex;flex-direction:column;gap:8px;color:#18181b}" +
    ".quimbly-lead input,.quimbly-lead textarea{border:1px solid #e4e4e7;border-radius:8px;padding:8px 12px;font-size:14px;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important;caret-color:#18181b!important}" +
    ".quimbly-lead input::placeholder,.quimbly-lead textarea::placeholder{color:#71717a!important;opacity:1;-webkit-text-fill-color:#71717a!important}" +
    ".quimbly-branding{text-align:center;font-size:11px;color:#a1a1aa;padding:6px;background:#fff}" +
    ".quimbly-branding a{color:#6366f1;text-decoration:none}" +
    ".quimbly-resolution{align-self:flex-start;max-width:90%;padding:12px 14px;background:#fff;border:1px solid #e4e4e7;border-radius:12px;border-bottom-left-radius:4px}" +
    ".quimbly-resolution p{margin:0 0 10px;font-size:13px;line-height:1.45;color:#18181b}" +
    ".quimbly-resolution-btns{display:flex;gap:8px}" +
    ".quimbly-resolution-btns button{flex:1;border-radius:8px;padding:8px 12px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid #e4e4e7;background:#fff;color:#18181b}" +
    ".quimbly-resolution-btns button.quimbly-res-yes{color:#fff;border:none}" +
    ".quimbly-prechat{padding:16px;display:flex;flex-direction:column;gap:10px;flex:1;overflow-y:auto;background:#fafafa}" +
    ".quimbly-prechat h3{margin:0;font-size:16px;font-weight:600;color:#18181b}" +
    ".quimbly-prechat p{margin:0;font-size:13px;line-height:1.5;color:#52525b}" +
    ".quimbly-prechat label{display:block;font-size:12px;font-weight:500;margin-bottom:4px;color:#18181b}" +
    ".quimbly-prechat input,.quimbly-prechat textarea{width:100%;border:1px solid #e4e4e7;border-radius:8px;padding:8px 12px;font-size:14px;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important}" +
    ".quimbly-prechat textarea{min-height:72px;resize:vertical}" +
    ".quimbly-form-error{margin:0 0 8px;padding:10px 12px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;line-height:1.45}" +
    ".quimbly-field-invalid{border-color:#ef4444!important}";
  document.head.appendChild(styles);

  var widget = null;
  var bubble = null;
  var panel = null;

  function positionWidget(pos) {
    var isLeft = pos === "bottom-left";
    widget.style.bottom = "24px";
    widget.style[isLeft ? "left" : "right"] = "24px";
    panel.style[isLeft ? "left" : "right"] = "24px";
  }

  function renderHeaderAvatar() {
    if (config.logo_url) {
      return (
        '<div class="quimbly-header-avatar"><img src="' +
        escapeHtml(config.logo_url) +
        '" alt="" /></div>'
      );
    }
    return (
      '<div class="quimbly-header-avatar">' +
      escapeHtml(config.avatar_text || "Q") +
      "</div>"
    );
  }

  function renderHeader() {
    return (
      '<div class="quimbly-header" style="background:' +
      config.primary_color +
      '">' +
      renderHeaderAvatar() +
      '<div><strong>' +
      escapeHtml(config.business_name || "Chat") +
      "</strong></div></div>"
    );
  }

  function renderBubbleLauncher() {
    bubble.style.background = config.primary_color;
    bubble.innerHTML = "";
    if (config.logo_url) {
      var img = document.createElement("img");
      img.src = config.logo_url;
      img.alt = "";
      bubble.appendChild(img);
      return;
    }
    bubble.textContent = config.avatar_text || "Q";
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyInlineFormatting(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*(?![*])/g, "$1<em>$2</em>");
  }

  function formatBotMessage(text) {
    var escaped = escapeHtml(String(text || "").trim());
    if (!escaped) return "";

    var blocks = escaped.split(/\n{2,}/);
    var html = [];

    for (var b = 0; b < blocks.length; b++) {
      var lines = blocks[b].split("\n").filter(function (line) {
        return line.length > 0;
      });
      if (!lines.length) continue;

      var allBullets = lines.every(function (line) {
        return /^\s*[-•*]\s+/.test(line);
      });
      var allNumbered = lines.every(function (line) {
        return /^\s*\d+\.\s+/.test(line);
      });

      if (allBullets) {
        html.push(
          "<ul>" +
            lines
              .map(function (line) {
                return (
                  "<li>" +
                  applyInlineFormatting(line.replace(/^\s*[-•*]\s+/, "")) +
                  "</li>"
                );
              })
              .join("") +
            "</ul>"
        );
        continue;
      }

      if (allNumbered) {
        html.push(
          "<ol>" +
            lines
              .map(function (line) {
                return (
                  "<li>" +
                  applyInlineFormatting(line.replace(/^\s*\d+\.\s+/, "")) +
                  "</li>"
                );
              })
              .join("") +
            "</ol>"
        );
        continue;
      }

      html.push(
        "<p>" +
          lines
            .map(function (line) {
              return applyInlineFormatting(line);
            })
            .join("<br>") +
          "</p>"
      );
    }

    return html.join("");
  }

  var typingEl = null;

  function scrollMessages() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTypingIndicator() {
    removeTypingIndicator();
    typingEl = document.createElement("div");
    typingEl.className = "quimbly-typing";
    typingEl.setAttribute("aria-label", "Assistant is typing");
    typingEl.innerHTML = "<span></span><span></span><span></span>";
    messagesEl.appendChild(typingEl);
    scrollMessages();
  }

  function removeTypingIndicator() {
    if (typingEl && typingEl.parentNode) {
      typingEl.parentNode.removeChild(typingEl);
    }
    typingEl = null;
  }

  function removeResolutionPrompt() {
    if (resolutionEl && resolutionEl.parentNode) {
      resolutionEl.parentNode.removeChild(resolutionEl);
    }
    resolutionEl = null;
  }

  function postLead(payload) {
    return fetch(appUrl + "/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(function (r) {
      return r.json().then(function (body) {
        return { ok: r.ok, body: body };
      });
    });
  }

  function showFormError(container, beforeNode, message) {
    var existing = container.querySelector(".quimbly-form-error");
    var el = existing || document.createElement("div");
    el.className = "quimbly-form-error";
    el.setAttribute("role", "alert");
    el.textContent = message;
    if (!existing) {
      container.insertBefore(el, beforeNode);
    }
  }

  function clearFormError(container) {
    var el = container.querySelector(".quimbly-form-error");
    if (el) el.remove();
  }

  function validatePreChatSubmission(fields, inputs) {
    var missingLabel = null;

    fields.forEach(function (field) {
      var value = inputs[field.id].value.trim();
      if (field.required && !value) {
        missingLabel = field.label;
        inputs[field.id].classList.add("quimbly-field-invalid");
      } else {
        inputs[field.id].classList.remove("quimbly-field-invalid");
      }
    });

    if (missingLabel) {
      return missingLabel + " is required.";
    }

    var email = "";
    fields.forEach(function (field) {
      if (field.mapsTo === "email" || field.type === "email") {
        var value = inputs[field.id].value.trim();
        if (value) email = value;
      }
    });

    if (!email) {
      return "Please enter your email address.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email address.";
    }

    return null;
  }

  function persistConversationId(id) {
    conversationId = id;
    if (id) {
      sessionStorage.setItem(convStorageKey, id);
    } else {
      sessionStorage.removeItem(convStorageKey);
    }
  }

  function startNewConversation() {
    persistConversationId(null);
    userMessageCount = 0;
    removeResolutionPrompt();
    messagesEl.innerHTML = "";
    addMessage("bot", config.welcome_message);
  }

  function finalizeConversation(resolved, followUpMessage) {
    if (!conversationId) return;

    var closingId = conversationId;
    fetch(appUrl + "/api/widget/conversations/" + closingId + "/close", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatbotId: chatbotId,
        visitorId: visitorId,
        resolved: resolved,
      }),
    }).finally(function () {
      persistConversationId(null);
      removeResolutionPrompt();
      if (resolved === true) {
        startNewConversation(
          "Glad I could help! Feel free to start a new chat anytime."
        );
      } else if (followUpMessage) {
        addMessage("bot", followUpMessage);
      }
    });
  }

  function showResolutionPrompt(closeAfterAnswer) {
    if (resolutionEl || !conversationId || userMessageCount === 0) return;

    pendingCloseOnResolve = !!closeAfterAnswer;
    resolutionEl = document.createElement("div");
    resolutionEl.className = "quimbly-resolution";
    resolutionEl.innerHTML =
      "<p>Was your issue resolved?</p>" +
      '<div class="quimbly-resolution-btns">' +
      '<button type="button" class="quimbly-res-yes" data-resolved="yes">Yes</button>' +
      '<button type="button" data-resolved="no">Not yet</button>' +
      "</div>";
    messagesEl.appendChild(resolutionEl);

    var yesBtn = resolutionEl.querySelector(".quimbly-res-yes");
    if (yesBtn && config && config.primary_color) {
      yesBtn.style.background = config.primary_color;
    }

    resolutionEl.querySelector('[data-resolved="yes"]').addEventListener("click", function () {
      finalizeConversation(true, null);
      pendingCloseOnResolve = false;
      if (closeAfterAnswer) {
        isOpen = false;
        panel.classList.remove("open");
      }
    });

    resolutionEl.querySelector('[data-resolved="no"]').addEventListener("click", function () {
      removeResolutionPrompt();
      if (!closeAfterAnswer) {
        addMessage("bot", "No problem — what else can I help with?");
      }
      pendingCloseOnResolve = false;
      if (closeAfterAnswer) {
        isOpen = false;
        panel.classList.remove("open");
      }
      scrollMessages();
    });

    scrollMessages();
  }

  function addMessage(role, text) {
    var el = document.createElement("div");
    el.className = "quimbly-msg " + (role === "user" ? "user" : "bot");
    if (role === "user") {
      el.textContent = text;
    } else {
      el.innerHTML = formatBotMessage(text);
    }
    messagesEl.appendChild(el);
    scrollMessages();
  }

  var messagesEl = document.createElement("div");
  messagesEl.className = "quimbly-messages";

  function markGateCompleted() {
    gateCompleted = true;
    sessionStorage.setItem(gateStorageKey, "1");
  }

  function showPreChatGate() {
    panel.innerHTML = renderHeader();

    var formWrap = document.createElement("div");
    formWrap.className = "quimbly-prechat";
    var title = document.createElement("h3");
    title.textContent = config.pre_chat_gate_title || "Before we chat";
    formWrap.appendChild(title);

    if (config.pre_chat_gate_description) {
      var desc = document.createElement("p");
      desc.textContent = config.pre_chat_gate_description;
      formWrap.appendChild(desc);
    }

    var fields = config.pre_chat_gate_fields || [];
    var inputs = {};

    fields.forEach(function (field) {
      var fieldWrap = document.createElement("div");
      var label = document.createElement("label");
      label.textContent =
        field.label + (field.required ? " *" : "");
      fieldWrap.appendChild(label);

      var input;
      if (field.type === "textarea") {
        input = document.createElement("textarea");
      } else {
        input = document.createElement("input");
        input.type = field.type === "phone" ? "tel" : field.type;
      }
      input.placeholder = field.placeholder || "";
      input.required = !!field.required;
      inputs[field.id] = input;
      input.addEventListener("input", function () {
        input.classList.remove("quimbly-field-invalid");
        clearFormError(formWrap);
      });
      fieldWrap.appendChild(input);
      formWrap.appendChild(fieldWrap);
    });

    var submitBtn = document.createElement("button");
    submitBtn.className = "quimbly-send";
    submitBtn.type = "button";
    submitBtn.textContent = "Start chat";
    if (config.primary_color) {
      submitBtn.style.background = config.primary_color;
    }

    submitBtn.addEventListener("click", function () {
      clearFormError(formWrap);

      var values = {};
      fields.forEach(function (field) {
        values[field.id] = inputs[field.id].value.trim();
      });

      var validationError = validatePreChatSubmission(fields, inputs);
      if (validationError) {
        showFormError(formWrap, submitBtn, validationError);
        return;
      }

      submitBtn.disabled = true;
      postLead({
        chatbotId: chatbotId,
        source: "pre_chat_gate",
        fields: values,
      })
        .then(function (res) {
          if (!res.ok || !res.body.success) {
            throw new Error(
              (res.body && res.body.error) ||
                "Could not submit the form. Please try again."
            );
          }
          markGateCompleted();
          renderPanel();
        })
        .catch(function (err) {
          submitBtn.disabled = false;
          showFormError(
            formWrap,
            submitBtn,
            (err && err.message) ||
              "Could not submit the form. Please try again."
          );
        });
    });

    formWrap.appendChild(submitBtn);
    panel.appendChild(formWrap);

    var branding = document.createElement("div");
    branding.className = "quimbly-branding";
    branding.innerHTML =
      'Powered by <a href="' + appUrl + '" target="_blank">Quimbly</a>';
    panel.appendChild(branding);
  }

  function renderPanel() {
    if (
      config.pre_chat_gate_enabled &&
      !gateCompleted &&
      config.pre_chat_gate_fields &&
      config.pre_chat_gate_fields.length
    ) {
      showPreChatGate();
      return;
    }

    chatInterfaceReady = true;
    panel.innerHTML = renderHeader();
    panel.appendChild(messagesEl);
    addMessage("bot", config.welcome_message);

    var inputArea = document.createElement("div");
    inputArea.className = "quimbly-input-area";
    var input = document.createElement("input");
    input.className = "quimbly-input";
    input.type = "text";
    input.placeholder = config.placeholder_text || "Ask a question...";
    input.style.color = "#18181b";
    input.style.backgroundColor = "#ffffff";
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
      removeResolutionPrompt();
      addMessage("user", msg);
      userMessageCount += 1;

      var payload = {
        chatbotId: chatbotId,
        message: msg,
        visitorId: visitorId,
      };
      if (conversationId) payload.conversationId = conversationId;

      showTypingIndicator();

      fetch(appUrl + "/api/widget/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          removeTypingIndicator();
          if (data.success && data.data) {
            persistConversationId(data.data.conversationId);
            addMessage("bot", data.data.reply);
            if (data.data.leadCaptureEnabled && data.data.isFallback) {
              showLeadForm = true;
              renderLeadForm();
            } else {
              showResolutionPrompt(false);
            }
          } else {
            addMessage("bot", "Sorry, something went wrong. Please try again.");
          }
        })
        .catch(function () {
          removeTypingIndicator();
          addMessage("bot", "Connection error. Please try again.");
        })
        .finally(function () {
          removeTypingIndicator();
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

    var submitBtn = document.getElementById("q-submit");
    submitBtn.addEventListener("click", function () {
      clearFormError(form);

      var name = document.getElementById("q-name").value.trim();
      var email = document.getElementById("q-email").value.trim();
      var phone = document.getElementById("q-phone").value.trim();
      var message = document.getElementById("q-msg").value.trim();

      if (!name || !email) {
        showFormError(form, submitBtn, "Name and email are required.");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(form, submitBtn, "Please enter a valid email address.");
        return;
      }

      submitBtn.disabled = true;
      postLead({
        chatbotId: chatbotId,
        name: name,
        email: email,
        phone: phone || undefined,
        message: message || undefined,
        conversationId: conversationId,
      })
        .then(function (res) {
          if (!res.ok || !res.body.success) {
            throw new Error(
              (res.body && res.body.error) ||
                "Could not submit the form. Please try again."
            );
          }
          addMessage("bot", "Thanks! We'll be in touch soon.");
          showLeadForm = false;
          form.remove();
        })
        .catch(function (err) {
          submitBtn.disabled = false;
          showFormError(
            form,
            submitBtn,
            (err && err.message) ||
              "Could not submit the form. Please try again."
          );
        });
    });
  }

  function onBubbleClick() {
    if (isOpen && chatInterfaceReady && userMessageCount > 0 && conversationId) {
      if (resolutionEl) {
        finalizeConversation(null, null);
      } else {
        showResolutionPrompt(true);
        return;
      }
    }

    isOpen = !isOpen;
    panel.classList.toggle("open", isOpen);
  }

  function initWidget() {
    widget = document.createElement("div");
    widget.className = "quimbly-widget";
    document.body.appendChild(widget);

    bubble = document.createElement("button");
    bubble.className = "quimbly-bubble";
    bubble.setAttribute("aria-label", "Open chat");
    widget.appendChild(bubble);

    panel = document.createElement("div");
    panel.className = "quimbly-panel";
    widget.appendChild(panel);

    bubble.addEventListener("click", onBubbleClick);
    renderBubbleLauncher();
    positionWidget(config.position);
    renderPanel();
  }

  fetch(appUrl + "/api/widget/config/" + chatbotId)
    .then(function (r) {
      return r.json().then(function (body) {
        return { ok: r.ok, body: body };
      });
    })
    .then(function (res) {
      if (!res.ok || !res.body.success || !res.body.data) {
        console.error(
          "[Quimbly] Failed to load chatbot config:",
          res.body.error || "Unknown error"
        );
        if (res.body.error && res.body.error.indexOf("not published") !== -1) {
          console.error(
            "[Quimbly] Open your chatbot in Quimbly → Builder → Publish, then reload this page."
          );
        }
        return;
      }
      config = res.body.data;
      initWidget();
    })
    .catch(function () {
      console.error("[Quimbly] Config load failed");
    });
})();
