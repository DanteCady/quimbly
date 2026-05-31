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
  var proactiveStorageKey = "quimbly_proactive_" + chatbotId;
  var pageLoadTime = Date.now();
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
  var inputAreaEl = null;
  var thankYouVisible = false;
  var gateCompleted = sessionStorage.getItem(gateStorageKey) === "1";
  var chatInterfaceReady = false;
  var visitorContext = null;
  var proactiveEl = null;
  var proactiveTimer = null;

  function getTrackingConfig() {
    return config && config.visitor_tracking;
  }

  function collectVisitorContext() {
    var tracking = getTrackingConfig();
    if (!tracking || !tracking.enabled) return null;

    var ctx = { quimbly_visitor_id: visitorId };

    if (tracking.capture_page_context) {
      ctx.page_url = location.href;
      ctx.referrer = document.referrer || "";
      ctx.page_title = document.title || "";
    }
    if (tracking.identify_user_id) {
      var userId = script.getAttribute("data-user-id");
      if (userId) ctx.user_id = userId;
    }
    if (tracking.identify_user_email) {
      var userEmail = script.getAttribute("data-user-email");
      if (userEmail) ctx.user_email = userEmail;
    }
    if (tracking.identify_user_name) {
      var userName = script.getAttribute("data-user-name");
      if (userName) ctx.user_name = userName;
    }

    (tracking.custom_traits || []).forEach(function (trait) {
      var value = script.getAttribute(trait.attribute);
      if (value) ctx[trait.key] = value;
    });

    return ctx;
  }

  function pushTrackingEvent(eventName, payload) {
    var tracking = getTrackingConfig();
    if (!tracking || !tracking.enabled || !tracking.forward_to_data_layer) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(
      Object.assign(
        {
          event: "quimbly_" + eventName,
          quimbly_chatbot_id: chatbotId,
        },
        payload || {}
      )
    );
  }

  function sendPlatformTelemetry(name, properties) {
    if (!chatbotId || !visitorId) return;
    try {
      fetch(appUrl + "/api/telemetry/widget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: name,
          chatbotId: chatbotId,
          visitorId: visitorId,
          properties: properties || {},
        }),
      }).catch(function () {});
    } catch (e) {}
  }

  function maybeTrack(flagKey, eventName, payload) {
    var tracking = getTrackingConfig();
    if (!tracking || !tracking.enabled || !tracking[flagKey]) return;
    pushTrackingEvent(eventName, payload);
  }

  var styles = document.createElement("style");
  styles.textContent =
    ".quimbly-widget{position:fixed;z-index:999999;font-family:system-ui,-apple-system,sans-serif;color:#18181b;color-scheme:light}" +
    ".quimbly-widget *,.quimbly-widget *::before,.quimbly-widget *::after{box-sizing:border-box}" +
    ".quimbly-bubble{width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;box-shadow:0 4px 24px rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:600;font-size:18px;transition:transform .2s,box-shadow .2s;overflow:visible;position:relative}" +
    ".quimbly-bubble:hover{transform:scale(1.05);box-shadow:0 6px 28px rgba(0,0,0,.2)}" +
    ".quimbly-bubble-logo{padding:3px;overflow:visible}" +
    ".quimbly-bubble-logo-inner{display:block;width:100%;height:100%;border-radius:50%;overflow:hidden}" +
    ".quimbly-bubble-logo-inner img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}" +
    ".quimbly-bubble-chat-badge{position:absolute;right:-1px;bottom:-1px;width:22px;height:22px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.2);pointer-events:none}" +
    ".quimbly-bubble-chat-badge svg{width:12px;height:12px;display:block}" +
    ".quimbly-bubble:not(.quimbly-bubble-logo) img{width:100%;height:100%;object-fit:cover;border-radius:50%}" +
    ".quimbly-panel{position:fixed;bottom:80px;width:380px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 120px);background:var(--quimbly-panel-bg,#fff);color:#18181b;color-scheme:light;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,.12);display:none;flex-direction:column;overflow:hidden;border:1px solid #e4e4e7}" +
    ".quimbly-panel.open{display:flex}" +
    ".quimbly-header{padding:16px;color:#fff;display:flex;align-items:center;gap:12px}" +
    ".quimbly-header-title{flex:1;min-width:0}" +
    ".quimbly-header-minimize{margin-left:auto;flex-shrink:0;width:32px;height:32px;border:none;border-radius:8px;background:rgba(255,255,255,.15);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}" +
    ".quimbly-header-minimize:hover{background:rgba(255,255,255,.28)}" +
    ".quimbly-header-minimize svg{width:16px;height:16px;display:block}" +
    ".quimbly-header-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:600;color:#fff;overflow:hidden}" +
    ".quimbly-header-avatar img,.quimbly-bubble:not(.quimbly-bubble-logo) img{width:100%;height:100%;object-fit:cover;border-radius:50%}" +
    ".quimbly-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:var(--quimbly-messages-bg,#fafafa);color:#18181b}" +
    ".quimbly-msg{max-width:85%;padding:10px 14px;border-radius:12px;font-size:14px;line-height:1.5}" +
    ".quimbly-msg.user{align-self:flex-end;background:var(--quimbly-user-bubble,#6366f1);color:#fff;border-bottom-right-radius:4px}" +
    ".quimbly-msg.bot{align-self:flex-start;background:#fff;border:1px solid #e4e4e7;border-bottom-left-radius:4px;color:#18181b}" +
    ".quimbly-msg.bot p{margin:0 0 .65em}.quimbly-msg.bot p:last-child{margin-bottom:0}" +
    ".quimbly-msg.bot ul,.quimbly-msg.bot ol{margin:.35em 0 .65em;padding-left:1.25em}" +
    ".quimbly-msg.bot ul{list-style:disc}.quimbly-msg.bot ol{list-style:decimal}" +
    ".quimbly-msg.bot li{margin:.2em 0}.quimbly-msg.bot strong{font-weight:600}.quimbly-msg.bot em{font-style:italic}" +
    ".quimbly-typing{align-self:flex-start;display:flex;align-items:center;gap:5px;padding:12px 14px;background:#fff;border:1px solid #e4e4e7;border-radius:12px;border-bottom-left-radius:4px}" +
    ".quimbly-typing span{width:6px;height:6px;border-radius:50%;background:#a1a1aa;animation:quimbly-dot 1.2s ease-in-out infinite}" +
    ".quimbly-typing span:nth-child(2){animation-delay:.15s}.quimbly-typing span:nth-child(3){animation-delay:.3s}" +
    "@keyframes quimbly-dot{0%,80%,100%{opacity:.35;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}" +
    ".quimbly-input-area{padding:12px;border-top:1px solid #e4e4e7;display:flex;gap:8px;background:var(--quimbly-panel-bg,#fff)}" +
    ".quimbly-input{flex:1;border:1px solid #e4e4e7;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important;caret-color:#18181b!important}" +
    ".quimbly-input::placeholder{color:#71717a!important;opacity:1;-webkit-text-fill-color:#71717a!important}" +
    ".quimbly-input:focus{border-color:var(--quimbly-primary,#6366f1)}" +
    ".quimbly-send{background:var(--quimbly-primary,#6366f1);color:#fff;border:none;border-radius:8px;padding:10px 16px;cursor:pointer;font-size:14px}" +
    ".quimbly-send:disabled{opacity:.5;cursor:not-allowed}" +
    ".quimbly-lead{padding:16px;display:flex;flex-direction:column;gap:8px;color:#18181b}" +
    ".quimbly-lead input,.quimbly-lead textarea{border:1px solid #e4e4e7;border-radius:8px;padding:8px 12px;font-size:14px;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important;caret-color:#18181b!important}" +
    ".quimbly-lead input::placeholder,.quimbly-lead textarea::placeholder{color:#71717a!important;opacity:1;-webkit-text-fill-color:#71717a!important}" +
    ".quimbly-branding{text-align:center;font-size:11px;color:#a1a1aa;padding:6px;background:var(--quimbly-panel-bg,#fff)}" +
    ".quimbly-branding a{color:var(--quimbly-primary,#6366f1);text-decoration:none}" +
    ".quimbly-resolution{align-self:flex-start;max-width:90%;padding:12px 14px;background:#fff;border:1px solid #e4e4e7;border-radius:12px;border-bottom-left-radius:4px}" +
    ".quimbly-resolution p{margin:0 0 10px;font-size:13px;line-height:1.45;color:#18181b}" +
    ".quimbly-resolution-btns{display:flex;gap:8px}" +
    ".quimbly-resolution-btns button{flex:1;border-radius:8px;padding:8px 12px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid #e4e4e7;background:#fff;color:#18181b}" +
    ".quimbly-resolution-btns button.quimbly-res-yes{color:#fff;border:none}" +
    ".quimbly-feedback-rating-prompt{margin:12px 0 8px;font-size:13px;line-height:1.45;color:#18181b}" +
    ".quimbly-feedback-rating-prompt:first-child{margin-top:0}" +
    ".quimbly-stars{display:flex;gap:4px;justify-content:flex-start}" +
    ".quimbly-star{border:none;background:transparent;padding:0;font-size:22px;line-height:1;cursor:pointer;color:#d4d4d8;transition:color .15s,transform .15s}" +
    ".quimbly-star:hover,.quimbly-star.quimbly-star-active{color:#facc15;transform:scale(1.05)}" +
    ".quimbly-star:focus-visible{outline:2px solid var(--quimbly-primary,#6366f1);outline-offset:2px;border-radius:4px}" +
    ".quimbly-thankyou{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 24px;gap:12px;background:var(--quimbly-messages-bg,#fafafa)}" +
    ".quimbly-thankyou-icon{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff}" +
    ".quimbly-thankyou h3{margin:0;font-size:18px;font-weight:600;color:#18181b}" +
    ".quimbly-thankyou p{margin:0;font-size:14px;line-height:1.55;color:#52525b;max-width:260px}" +
    ".quimbly-thankyou button{margin-top:8px;width:100%;max-width:240px;border:none;border-radius:8px;padding:11px 16px;font-size:14px;font-weight:500;color:#fff;cursor:pointer}" +
    ".quimbly-prechat{padding:16px;display:flex;flex-direction:column;gap:10px;flex:1;overflow-y:auto;background:var(--quimbly-messages-bg,#fafafa)}" +
    ".quimbly-prechat h3{margin:0;font-size:16px;font-weight:600;color:#18181b}" +
    ".quimbly-prechat p{margin:0;font-size:13px;line-height:1.5;color:#52525b}" +
    ".quimbly-prechat label{display:block;font-size:12px;font-weight:500;margin-bottom:4px;color:#18181b}" +
    ".quimbly-prechat input,.quimbly-prechat textarea{width:100%;border:1px solid #e4e4e7;border-radius:8px;padding:8px 12px;font-size:14px;color:#18181b!important;background:#fff!important;-webkit-text-fill-color:#18181b!important}" +
    ".quimbly-prechat textarea{min-height:72px;resize:vertical}" +
    ".quimbly-form-error{margin:0 0 8px;padding:10px 12px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;line-height:1.45}" +
    ".quimbly-field-invalid{border-color:#ef4444!important}" +
    ".quimbly-offline-note{padding:12px 16px;border-top:1px solid #e4e4e7;background:var(--quimbly-messages-bg,#fafafa);color:#71717a;font-size:12px;line-height:1.45;text-align:center}" +
    ".quimbly-widget-anchor{position:relative;display:inline-block}" +
    ".quimbly-proactive{position:absolute;bottom:68px;width:min(280px,calc(100vw - 48px));background:#fff;border:1px solid #e4e4e7;border-radius:14px;box-shadow:0 8px 32px rgba(0,0,0,.12);padding:12px 14px 10px;animation:quimbly-proactive-in .28s ease-out;z-index:1}" +
    ".quimbly-widget.left .quimbly-proactive{left:0;right:auto}" +
    ".quimbly-widget:not(.left) .quimbly-proactive{right:0;left:auto}" +
    ".quimbly-proactive-text{margin:0 28px 0 0;font-size:13px;line-height:1.45;color:#18181b;cursor:pointer}" +
    ".quimbly-proactive-close{position:absolute;top:8px;right:8px;width:24px;height:24px;border:none;background:transparent;color:#71717a;font-size:18px;line-height:1;cursor:pointer;border-radius:6px}" +
    ".quimbly-proactive-close:hover{background:#f4f4f5;color:#18181b}" +
    "@keyframes quimbly-proactive-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}";
  document.head.appendChild(styles);

  var widget = null;
  var anchor = null;
  var bubble = null;
  var panel = null;

  function positionWidget(pos) {
    var isLeft = pos === "bottom-left";
    widget.classList.toggle("left", isLeft);
    widget.style.bottom = "24px";
    widget.style.top = "";
    widget.style.left = isLeft ? "24px" : "";
    widget.style.right = isLeft ? "" : "24px";
    panel.style.bottom = "80px";
    panel.style.top = "";
    panel.style.left = isLeft ? "24px" : "";
    panel.style.right = isLeft ? "" : "24px";
  }

  function hideProactivePrompt(persistDismissal) {
    if (proactiveTimer) {
      clearTimeout(proactiveTimer);
      proactiveTimer = null;
    }
    if (proactiveEl && proactiveEl.parentNode) {
      proactiveEl.parentNode.removeChild(proactiveEl);
    }
    proactiveEl = null;
    if (persistDismissal) {
      sessionStorage.setItem(proactiveStorageKey, "1");
    }
  }

  function shouldShowProactivePrompt() {
    var tracking = getTrackingConfig();
    if (!tracking || !tracking.enabled || !tracking.proactive_enabled) return false;
    if (isOfflineNow()) return false;
    if (isOpen) return false;
    if (proactiveEl) return false;
    if (tracking.proactive_once_per_session !== false) {
      if (sessionStorage.getItem(proactiveStorageKey) === "1") return false;
    }
    return true;
  }

  function openWidgetFromProactive() {
    if (!isOpen) {
      isOpen = true;
      panel.classList.add("open");
      maybeTrack("track_widget_open", "widget_open", visitorContext);
      sendPlatformTelemetry("widget_opened", {});
    }
  }

  function showProactivePrompt() {
    if (!shouldShowProactivePrompt() || !anchor) return;

    var tracking = getTrackingConfig();
    var message =
      (tracking.proactive_message && tracking.proactive_message.trim()) ||
      "Hey! Let me know if you have any questions.";

    proactiveEl = document.createElement("div");
    proactiveEl.className = "quimbly-proactive";
    proactiveEl.setAttribute("role", "dialog");
    proactiveEl.setAttribute("aria-live", "polite");

    var textBtn = document.createElement("button");
    textBtn.type = "button";
    textBtn.className = "quimbly-proactive-text";
    textBtn.textContent = message;
    textBtn.addEventListener("click", function () {
      hideProactivePrompt(true);
      openWidgetFromProactive();
    });

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "quimbly-proactive-close";
    closeBtn.setAttribute("aria-label", "Dismiss");
    closeBtn.textContent = "\u00d7";
    closeBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      hideProactivePrompt(true);
    });

    proactiveEl.appendChild(textBtn);
    proactiveEl.appendChild(closeBtn);
    anchor.appendChild(proactiveEl);

    maybeTrack("track_proactive_prompt", "proactive_prompt", visitorContext);
  }

  function scheduleProactivePrompt() {
    var tracking = getTrackingConfig();
    if (!tracking || !tracking.enabled || !tracking.proactive_enabled) return;

    if (proactiveTimer) {
      clearTimeout(proactiveTimer);
      proactiveTimer = null;
    }

    var delayMs = clampProactiveDelayMs(tracking.proactive_delay_seconds);
    var elapsed = Date.now() - pageLoadTime;
    var remaining = Math.max(0, delayMs - elapsed);

    proactiveTimer = setTimeout(function () {
      proactiveTimer = null;
      showProactivePrompt();
    }, remaining);
  }

  function clampProactiveDelayMs(seconds) {
    var value = Number(seconds);
    if (!isFinite(value)) value = 45;
    value = Math.min(600, Math.max(5, Math.round(value)));
    return value * 1000;
  }

  function applyWidgetTheme() {
    if (!config || !widget) return;
    var primary = config.primary_color || "#6366f1";
    var userBubble = config.user_bubble_color || primary;
    var panelBg = config.panel_background || "#ffffff";
    var messagesBg = config.messages_background || "#fafafa";
    widget.style.setProperty("--quimbly-primary", primary);
    widget.style.setProperty("--quimbly-user-bubble", userBubble);
    widget.style.setProperty("--quimbly-panel-bg", panelBg);
    widget.style.setProperty("--quimbly-messages-bg", messagesBg);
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
      '<div class="quimbly-header-title"><strong>' +
      escapeHtml(config.business_name || "Chat") +
      '</strong></div>' +
      '<button type="button" class="quimbly-header-minimize" aria-label="Minimize chat" title="Minimize">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">' +
      "<line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\" />" +
      "</svg></button></div>"
    );
  }

  function minimizeChat() {
    if (!isOpen) return;
    isOpen = false;
    panel.classList.remove("open");
  }

  function createChatBadge() {
    var badge = document.createElement("span");
    badge.className = "quimbly-bubble-chat-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.style.background = config.primary_color || "#6366f1";
    badge.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-5 4V6a2 2 0 0 1 2-2z"/></svg>';
    return badge;
  }

  function renderBubbleLauncher() {
    var label = "Chat with " + (config.business_name || "us");
    bubble.setAttribute("aria-label", label);
    bubble.setAttribute("title", label);
    bubble.style.background = config.primary_color;
    bubble.innerHTML = "";
    bubble.classList.remove("quimbly-bubble-logo");

    if (config.logo_url) {
      bubble.classList.add("quimbly-bubble-logo");

      var inner = document.createElement("span");
      inner.className = "quimbly-bubble-logo-inner";

      var img = document.createElement("img");
      img.src = config.logo_url;
      img.alt = "";
      inner.appendChild(img);

      bubble.appendChild(inner);
      bubble.appendChild(createChatBadge());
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

  function getFeedbackSettings() {
    if (!config || !config.post_chat_feedback_enabled) return null;
    if (!config.post_chat_resolution_enabled && !config.post_chat_rating_enabled) {
      return null;
    }
    return {
      resolution: !!config.post_chat_resolution_enabled,
      rating: !!config.post_chat_rating_enabled,
      resolutionPrompt:
        config.post_chat_resolution_prompt || "Was your issue resolved?",
      ratingPrompt:
        config.post_chat_rating_prompt || "How would you rate this chat?",
      thankYou:
        config.post_chat_thank_you_message ||
        "Glad we could help. Start a new chat anytime if you have more questions.",
    };
  }

  function startNewConversation() {
    thankYouVisible = false;
    persistConversationId(null);
    userMessageCount = 0;
    removeResolutionPrompt();
    messagesEl.innerHTML = "";
    if (inputAreaEl) {
      inputAreaEl.style.display = "";
    }
    addMessage("bot", config.welcome_message);
  }

  function showThankYouScreen() {
    thankYouVisible = true;
    userMessageCount = 0;
    removeResolutionPrompt();
    messagesEl.innerHTML = "";

    var settings = getFeedbackSettings();
    var message =
      (settings && settings.thankYou) ||
      "Glad we could help. Start a new chat anytime if you have more questions.";

    var wrap = document.createElement("div");
    wrap.className = "quimbly-thankyou";
    wrap.innerHTML =
      '<div class="quimbly-thankyou-icon" aria-hidden="true">✓</div>' +
      "<h3>Thank you!</h3>" +
      "<p>" +
      escapeHtml(message) +
      "</p>" +
      '<button type="button" class="quimbly-thankyou-new">Start a new chat</button>';

    var icon = wrap.querySelector(".quimbly-thankyou-icon");
    var newBtn = wrap.querySelector(".quimbly-thankyou-new");
    var primary = (config && config.primary_color) || "#6366f1";
    if (icon) icon.style.background = primary;
    if (newBtn) newBtn.style.background = primary;

    newBtn.addEventListener("click", function () {
      startNewConversation();
    });

    messagesEl.appendChild(wrap);
    if (inputAreaEl) {
      inputAreaEl.style.display = "none";
    }
    scrollMessages();
  }

  function finalizeConversation(resolved, followUpMessage, rating) {
    if (!conversationId) return;

    var closingId = conversationId;
    var payload = {
        chatbotId: chatbotId,
        visitorId: visitorId,
        resolved: resolved,
    };
    if (rating) payload.rating = rating;

    fetch(appUrl + "/api/widget/conversations/" + closingId + "/close", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).finally(function () {
      persistConversationId(null);
      removeResolutionPrompt();
      if (resolved === true || (resolved === null && rating)) {
        showThankYouScreen();
      } else if (followUpMessage) {
        addMessage("bot", followUpMessage);
      }
    });
  }

  function completeFeedback(resolved, rating, closeAfterAnswer) {
    finalizeConversation(resolved, null, rating || null);
    if (resolved === true || (resolved === null && rating)) {
      if (closeAfterAnswer) {
        isOpen = false;
        panel.classList.remove("open");
      }
    }
  }

  function showFeedbackPrompt(closeAfterAnswer) {
    var settings = getFeedbackSettings();
    if (!settings || resolutionEl || !conversationId || userMessageCount === 0) return;

    var selectedRating = 0;
    resolutionEl = document.createElement("div");
    resolutionEl.className = "quimbly-resolution";

    var html = "";
    if (settings.resolution) {
      html +=
        '<p class="quimbly-feedback-resolution-prompt">' +
        escapeHtml(settings.resolutionPrompt) +
        "</p>" +
      '<div class="quimbly-resolution-btns">' +
      '<button type="button" class="quimbly-res-yes" data-resolved="yes">Yes</button>' +
      '<button type="button" data-resolved="no">Not yet</button>' +
      "</div>";
    }
    if (settings.rating) {
      html +=
        '<p class="quimbly-feedback-rating-prompt">' +
        escapeHtml(settings.ratingPrompt) +
        "</p>" +
        '<div class="quimbly-stars" role="radiogroup" aria-label="Rate this chat">';
      for (var starIndex = 1; starIndex <= 5; starIndex++) {
        html +=
          '<button type="button" class="quimbly-star" data-star="' +
          starIndex +
          '" aria-label="' +
          starIndex +
          " star" +
          (starIndex > 1 ? "s" : "") +
          '">★</button>';
      }
      html += "</div>";
    }
    resolutionEl.innerHTML = html;
    messagesEl.appendChild(resolutionEl);

    var primary = (config && config.primary_color) || "#6366f1";
    var yesBtn = resolutionEl.querySelector(".quimbly-res-yes");
    if (yesBtn) yesBtn.style.background = primary;

    function paintStars(hoverValue) {
      resolutionEl.querySelectorAll(".quimbly-star").forEach(function (btn) {
        var star = parseInt(btn.getAttribute("data-star"), 10);
        var active = hoverValue ? star <= hoverValue : star <= selectedRating;
        btn.classList.toggle("quimbly-star-active", active);
      });
    }

    resolutionEl.querySelectorAll(".quimbly-star").forEach(function (btn) {
      var star = parseInt(btn.getAttribute("data-star"), 10);
      btn.addEventListener("mouseenter", function () {
        paintStars(star);
      });
      btn.addEventListener("mouseleave", function () {
        paintStars(0);
      });
      btn.addEventListener("click", function () {
        selectedRating = star;
        paintStars(0);
        if (!settings.resolution) {
          completeFeedback(null, selectedRating, closeAfterAnswer);
        }
      });
    });

    if (settings.resolution) {
      resolutionEl
        .querySelector('[data-resolved="yes"]')
        .addEventListener("click", function () {
          completeFeedback(true, selectedRating || null, closeAfterAnswer);
        });

      resolutionEl
        .querySelector('[data-resolved="no"]')
        .addEventListener("click", function () {
      removeResolutionPrompt();
      if (!closeAfterAnswer) {
        addMessage("bot", "No problem — what else can I help with?");
      }
      if (closeAfterAnswer) {
        isOpen = false;
        panel.classList.remove("open");
      }
      scrollMessages();
    });
    }

    scrollMessages();
  }

  function showResolutionPrompt(closeAfterAnswer) {
    showFeedbackPrompt(closeAfterAnswer);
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

  function isOfflineNow() {
    return config.active_hours_enabled && config.within_active_hours === false;
  }

  function appendBranding() {
    if (config && config.show_quimbly_branding === false) return;

    var branding = document.createElement("div");
    branding.className = "quimbly-branding";
    branding.innerHTML =
      'Powered by <a href="' + appUrl + '" target="_blank">Quimbly</a>';
    panel.appendChild(branding);
  }

  function showOfflinePanel() {
    chatInterfaceReady = false;
    panel.innerHTML = renderHeader();
    messagesEl.innerHTML = "";
    panel.appendChild(messagesEl);
    addMessage(
      "bot",
      config.outside_hours_message ||
        "We're away right now. Please check back during our business hours."
    );

    var offlineNote = document.createElement("div");
    offlineNote.className = "quimbly-offline-note";
    offlineNote.textContent = "Live chat is unavailable outside active hours.";
    panel.appendChild(offlineNote);
    appendBranding();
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
        visitorId: visitorId,
        metadata: visitorContext || undefined,
      })
        .then(function (res) {
          if (!res.ok || !res.body.success) {
            throw new Error(
              (res.body && res.body.error) ||
                "Could not submit the form. Please try again."
            );
          }
          maybeTrack("track_leads", "lead_captured", visitorContext);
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
    appendBranding();
  }

  function renderPanel() {
    if (isOfflineNow()) {
      showOfflinePanel();
      return;
    }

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
    inputAreaEl = inputArea;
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
    appendBranding();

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
      if (visitorContext) payload.metadata = visitorContext;

      showTypingIndicator();

      fetch(appUrl + "/api/widget/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().then(function (data) {
            return { ok: r.ok, status: r.status, data: data };
          });
        })
        .then(function (result) {
          removeTypingIndicator();
          var data = result.data;
          if (data.success && data.data) {
            persistConversationId(data.data.conversationId);
            addMessage("bot", data.data.reply);
            maybeTrack("track_messages", "message_sent", {
              conversation_id: data.data.conversationId,
            });
            if (data.data.leadCaptureEnabled && data.data.isFallback) {
              showLeadForm = true;
              renderLeadForm();
            } else if (getFeedbackSettings()) {
              showFeedbackPrompt(false);
            }
          } else {
            var code =
              data.details && data.details.code ? data.details.code : null;
            if (code === "message_limit_exceeded") {
              addMessage(
                "bot",
                "This chatbot has reached its monthly message limit. Please try again later or contact the site owner."
              );
            } else if (code === "subscription_inactive") {
              addMessage(
                "bot",
                "This chatbot is temporarily unavailable. Please contact the site owner."
              );
            } else if (result.status === 429) {
              addMessage(
                "bot",
                "Too many messages in a short time. Please wait a moment and try again."
              );
            } else {
              addMessage("bot", "Sorry, something went wrong. Please try again.");
              sendPlatformTelemetry("widget_error", {
                code: code || "chat_failed",
                status: result.status,
              });
            }
          }
        })
        .catch(function () {
          removeTypingIndicator();
          addMessage("bot", "Connection error. Please try again.");
          sendPlatformTelemetry("widget_error", { code: "connection_error" });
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
        visitorId: visitorId,
        metadata: visitorContext || undefined,
      })
        .then(function (res) {
          if (!res.ok || !res.body.success) {
            throw new Error(
              (res.body && res.body.error) ||
                "Could not submit the form. Please try again."
            );
          }
          maybeTrack("track_leads", "lead_captured", {
            conversation_id: conversationId,
          });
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
    if (
      isOpen &&
      chatInterfaceReady &&
      userMessageCount > 0 &&
      conversationId &&
      !thankYouVisible
    ) {
      if (resolutionEl) {
        finalizeConversation(null, null);
      } else {
        showResolutionPrompt(true);
        return;
      }
    }

    isOpen = !isOpen;
    panel.classList.toggle("open", isOpen);
    if (isOpen) {
      hideProactivePrompt(true);
      maybeTrack("track_widget_open", "widget_open", visitorContext);
      sendPlatformTelemetry("widget_opened", {});
    }
  }

  function initWidget() {
    widget = document.createElement("div");
    widget.className = "quimbly-widget";
    document.body.appendChild(widget);

    anchor = document.createElement("div");
    anchor.className = "quimbly-widget-anchor";
    widget.appendChild(anchor);

    bubble = document.createElement("button");
    bubble.className = "quimbly-bubble";
    bubble.setAttribute("aria-label", "Open chat");
    bubble.setAttribute("title", "Open chat");
    anchor.appendChild(bubble);

    panel = document.createElement("div");
    panel.className = "quimbly-panel";
    widget.appendChild(panel);

    panel.addEventListener("click", function (e) {
      if (e.target.closest(".quimbly-header-minimize")) {
        e.preventDefault();
        minimizeChat();
      }
    });

    bubble.addEventListener("click", onBubbleClick);
    applyWidgetTheme();
    renderBubbleLauncher();
    positionWidget(config.position);
    renderPanel();
    scheduleProactivePrompt();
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
      visitorContext = collectVisitorContext();
      initWidget();
    })
    .catch(function () {
      console.error("[Quimbly] Config load failed");
    });
})();
