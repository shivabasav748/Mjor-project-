/**
 * QUICK HAND — Floating AI Chatbot Widget
 * ----------------------------------------
 * VentureIQ AI startup advisor
 *
 * Features:
 * - Text chat
 * - Voice input
 * - Voice output
 * - Page context
 * - Gemini backend
 */

(function () {
    "use strict";

    /* =========================================================
       CONFIG
    ========================================================= */

    const ENDPOINT = `${window.location.origin}/api/quickhand/chat`;

    const pageContext =
        document.querySelector('meta[name="qh-context"]')?.content ||
        document.title.replace(/[—–|-].*$/, "").trim() ||
        "";

    const SUGGESTIONS = [
        "How do I validate my startup idea?",
        "What's a good go-to-market strategy?",
        "How to find my first customers?",
        "Explain product-market fit",
    ];

    /* =========================================================
       STATE
    ========================================================= */

    let isOpen = false;
    let isTyping = false;
    let suggestionsShown = true;

    let recognition = null;
    let isListening = false;
    let speechEnabled = true;

    /* =========================================================
       VOICE SUPPORT CHECK
    ========================================================= */

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const speechRecognitionSupported = !!SpeechRecognition;

    const speechSynthesisSupported =
        "speechSynthesis" in window;

    /* =========================================================
       BUILD WIDGET
    ========================================================= */

    function buildWidget() {

        /* -----------------------------------------------------
           Floating bubble
        ----------------------------------------------------- */

        const bubble = document.createElement("button");

        bubble.id = "qh-bubble";

        bubble.setAttribute(
            "aria-label",
            "Open Quick Hand AI Assistant"
        );

        bubble.innerHTML = `
            <svg
                class="icon-chat"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path d="M20 2H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h3l3 3 3-3h7a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-7 12H7v-2h6v2zm3-4H7V8h9v2zm0-4H7V4h9v2z"/>
            </svg>

            <svg
                class="icon-close"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 19 19 17.59 13.41 12z"/>
            </svg>
        `;

        /* -----------------------------------------------------
           Chat panel
        ----------------------------------------------------- */

        const panel = document.createElement("div");

        panel.id = "qh-panel";

        panel.setAttribute("role", "dialog");

        panel.setAttribute(
            "aria-label",
            "Quick Hand AI Assistant"
        );

        panel.innerHTML = `
            <!-- Header -->

            <div id="qh-header">

                <div id="qh-avatar">

                    <svg
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2zm0 12c5.33 0 8 2.67 8 4v2H4v-2c0-1.33 2.67-4 8-4z"/>
                    </svg>

                </div>

                <div id="qh-title-block">

                    <div id="qh-title">
                        Quick Hand
                    </div>

                    <div id="qh-subtitle">
                        Your instant startup advisor
                    </div>

                </div>

                <div
                    id="qh-status-dot"
                    title="Online"
                ></div>

            </div>

            <!-- Messages -->

            <div
                id="qh-messages"
                role="log"
                aria-live="polite"
            ></div>

            <!-- Suggestions -->

            <div id="qh-suggestions"></div>

            <!-- Input -->

            <div id="qh-input-area">

                <textarea
                    id="qh-input"
                    placeholder="Ask me anything about your startup…"
                    rows="1"
                    maxlength="600"
                    aria-label="Type your question"
                ></textarea>

                ${
                    speechRecognitionSupported
                        ? `
                    <button
                        id="qh-mic"
                        type="button"
                        aria-label="Start voice input"
                        title="Speak"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.92V21H8v2h8v-2h-3v-3.08A7 7 0 0 0 19 11h-2z"/>
                        </svg>
                    </button>
                    `
                        : ""
                }

                <button
                    id="qh-send"
                    type="button"
                    aria-label="Send message"
                    title="Send"
                >
                    <svg
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>

            </div>

            <!-- Voice status -->

            <div
                id="qh-voice-status"
                aria-live="polite"
            ></div>

            <!-- Footer -->

            <div id="qh-footer">
                Powered by VentureIQ × Gemini AI
            </div>
        `;

        document.body.appendChild(panel);
        document.body.appendChild(bubble);

        return {
            bubble,
            panel
        };
    }

    /* =========================================================
       SUGGESTIONS
    ========================================================= */

    function renderSuggestions() {

        const container =
            document.getElementById("qh-suggestions");

        if (!container) return;

        container.innerHTML = "";

        SUGGESTIONS.forEach((text) => {

            const btn =
                document.createElement("button");

            btn.className = "qh-suggestion";

            btn.textContent = text;

            btn.addEventListener(
                "click",
                () => {

                    hideSuggestions();

                    sendMessage(text);
                }
            );

            container.appendChild(btn);
        });
    }

    function hideSuggestions() {

        if (!suggestionsShown) return;

        suggestionsShown = false;

        const container =
            document.getElementById("qh-suggestions");

        if (container) {
            container.style.display = "none";
        }
    }

    /* =========================================================
       PANEL TOGGLE
    ========================================================= */

    function togglePanel() {

        isOpen = !isOpen;

        const bubble =
            document.getElementById("qh-bubble");

        const panel =
            document.getElementById("qh-panel");

        if (!bubble || !panel) return;

        if (isOpen) {

            bubble.classList.add("is-open");

            panel.classList.add("is-open");

            const input =
                document.getElementById("qh-input");

            if (input) {
                input.focus();
            }

        } else {

            bubble.classList.remove("is-open");

            panel.classList.remove("is-open");

            stopListening();
        }
    }

    /* =========================================================
       APPEND MESSAGE
    ========================================================= */

    function appendMessage(
        role,
        text,
        isTypingIndicator = false
    ) {

        const messages =
            document.getElementById("qh-messages");

        if (!messages) return null;

        const wrapper =
            document.createElement("div");

        wrapper.className =
            `qh-msg ${role}`;

        if (isTypingIndicator) {
            wrapper.id =
                "qh-typing-indicator";
        }

        const avatarDiv =
            document.createElement("div");

        avatarDiv.className =
            "qh-msg-avatar";

        avatarDiv.textContent =
            role === "assistant"
                ? "Q"
                : "U";

        const bubbleDiv =
            document.createElement("div");

        bubbleDiv.className =
            "qh-msg-bubble";

        if (isTypingIndicator) {

            bubbleDiv.innerHTML = `
                <div class="qh-typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            `;

        } else {

            bubbleDiv.textContent = text;
        }

        wrapper.appendChild(avatarDiv);

        wrapper.appendChild(bubbleDiv);

        messages.appendChild(wrapper);

        messages.scrollTop =
            messages.scrollHeight;

        return wrapper;
    }

    /* =========================================================
       REMOVE TYPING INDICATOR
    ========================================================= */

    function removeTypingIndicator() {

        const el =
            document.getElementById(
                "qh-typing-indicator"
            );

        if (el) {
            el.remove();
        }
    }

    /* =========================================================
       SEND MESSAGE
    ========================================================= */

    async function sendMessage(text) {

        if (!text || isTyping) {
            return;
        }

        hideSuggestions();

        appendMessage(
            "user",
            text
        );

        const input =
            document.getElementById("qh-input");

        if (input) {

            input.value = "";

            autoResize(input);
        }

        isTyping = true;

        const sendButton =
            document.getElementById("qh-send");

        if (sendButton) {
            sendButton.disabled = true;
        }

        appendMessage(
            "assistant",
            "",
            true
        );

        try {

            const res =
                await fetch(
                    ENDPOINT,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            message: text,
                            context: pageContext
                        })
                    }
                );

            if (!res.ok) {

                throw new Error(
                    `HTTP ${res.status}`
                );
            }

            const data =
                await res.json();

            removeTypingIndicator();

            const reply =
                data.reply ||
                "Sorry, I couldn't get a response.";

            appendMessage(
                "assistant",
                reply
            );

            /* Voice output */

            speakResponse(reply);

        } catch (err) {

            console.error(
                "[QuickHand] API error:",
                err
            );

            removeTypingIndicator();

            appendMessage(
                "assistant",
                "Couldn't reach the server. Make sure the backend is running on localhost:8000."
            );

        } finally {

            isTyping = false;

            if (sendButton) {
                sendButton.disabled = false;
            }

            if (input) {
                input.focus();
            }
        }
    }

    /* =========================================================
       AUTO RESIZE
    ========================================================= */

    function autoResize(el) {

        if (!el) return;

        el.style.height = "auto";

        el.style.height =
            Math.min(
                el.scrollHeight,
                100
            ) + "px";
    }

    /* =========================================================
       WELCOME MESSAGE
    ========================================================= */

    function showWelcome() {

        const greeting =
            pageContext

                ? `Hi! I'm Quick Hand 👋 I can see you're on the ${pageContext} section. Ask me anything — I'll give you a quick, sharp answer.`

                : "Hi! I'm Quick Hand 👋 Your instant startup advisor. Ask me anything about your startup, strategy, or next steps!";

        appendMessage(
            "assistant",
            greeting
        );
    }

    /* =========================================================
       VOICE INPUT
    ========================================================= */

    function setupVoiceRecognition() {

        if (!speechRecognitionSupported) {
            return;
        }

        recognition =
            new SpeechRecognition();

        recognition.continuous = false;

        recognition.interimResults = true;

        recognition.lang = "en-IN";

        recognition.onstart = function () {

            isListening = true;

            updateVoiceUI(
                true,
                "Listening…"
            );
        };

        recognition.onresult =
            function (event) {

                let transcript = "";

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {

                    transcript +=
                        event.results[i][0].transcript;
                }

                const input =
                    document.getElementById(
                        "qh-input"
                    );

                if (input) {

                    input.value =
                        transcript.trim();

                    autoResize(input);
                }

                /* Send when final speech is detected */

                const lastResult =
                    event.results[
                        event.results.length - 1
                    ];

                if (
                    lastResult &&
                    lastResult.isFinal
                ) {

                    const finalText =
                        transcript.trim();

                    if (finalText) {

                        stopListening();

                        sendMessage(
                            finalText
                        );
                    }
                }
            };

        recognition.onerror =
            function (event) {

                console.error(
                    "[QuickHand] Voice recognition error:",
                    event.error
                );

                isListening = false;

                updateVoiceUI(
                    false,
                    ""
                );

                if (
                    event.error ===
                    "not-allowed"
                ) {

                    appendMessage(
                        "assistant",
                        "Microphone permission was denied. Please allow microphone access in your browser."
                    );
                }
            };

        recognition.onend =
            function () {

                isListening = false;

                updateVoiceUI(
                    false,
                    ""
                );
            };
    }

    function startListening() {

        if (!recognition) {

            setupVoiceRecognition();

            if (!recognition) {

                appendMessage(
                    "assistant",
                    "Voice input is not supported by this browser."
                );

                return;
            }
        }

        if (isListening) {

            stopListening();

            return;
        }

        /* Stop previous speech */

        stopSpeaking();

        try {

            recognition.start();

        } catch (err) {

            console.warn(
                "[QuickHand] Could not start microphone:",
                err
            );
        }
    }

    function stopListening() {

        if (
            recognition &&
            isListening
        ) {

            try {
                recognition.stop();
            } catch (err) {
                console.warn(err);
            }
        }

        isListening = false;

        updateVoiceUI(
            false,
            ""
        );
    }

    /* =========================================================
       VOICE UI
    ========================================================= */

    function updateVoiceUI(
        active,
        statusText
    ) {

        const mic =
            document.getElementById(
                "qh-mic"
            );

        const status =
            document.getElementById(
                "qh-voice-status"
            );

        if (mic) {

            mic.classList.toggle(
                "is-listening",
                active
            );

            mic.setAttribute(
                "aria-label",
                active
                    ? "Stop voice input"
                    : "Start voice input"
            );

            mic.setAttribute(
                "title",
                active
                    ? "Stop listening"
                    : "Speak"
            );
        }

        if (status) {

            status.textContent =
                statusText || "";

            status.classList.toggle(
                "is-visible",
                !!statusText
            );
        }
    }

    /* =========================================================
       VOICE OUTPUT
    ========================================================= */

    function speakResponse(text) {

        if (
            !speechEnabled ||
            !speechSynthesisSupported ||
            !text
        ) {
            return;
        }

        stopSpeaking();

        /*
         * Remove emojis and excessive symbols
         * before speech.
         */

        const cleanText =
            text
                .replace(
                    /[^\p{L}\p{N}\s.,!?;:'"()%&+\-/$]/gu,
                    " "
                )
                .replace(
                    /\s+/g,
                    " "
                )
                .trim();

        if (!cleanText) {
            return;
        }

        const utterance =
            new SpeechSynthesisUtterance(
                cleanText
            );

        utterance.lang = "en-IN";

        utterance.rate = 0.95;

        utterance.pitch = 1;

        utterance.volume = 1;

        utterance.onstart =
            function () {

                updateVoiceOutputUI(
                    true
                );
            };

        utterance.onend =
            function () {

                updateVoiceOutputUI(
                    false
                );
            };

        utterance.onerror =
            function () {

                updateVoiceOutputUI(
                    false
                );
            };

        window.speechSynthesis.speak(
            utterance
        );
    }

    function stopSpeaking() {

        if (
            speechSynthesisSupported
        ) {

            window.speechSynthesis.cancel();

            updateVoiceOutputUI(
                false
            );
        }
    }

    function updateVoiceOutputUI(
        speaking
    ) {

        const subtitle =
            document.getElementById(
                "qh-subtitle"
            );

        if (!subtitle) return;

        if (speaking) {

            subtitle.textContent =
                "Speaking…";

        } else {

            subtitle.textContent =
                "Your instant startup advisor";
        }
    }

    /* =========================================================
       INITIALIZE
    ========================================================= */

    function init() {

        /* Prevent duplicate chatbot */

        if (
            document.getElementById(
                "qh-bubble"
            )
        ) {
            return;
        }

        const {
            bubble,
            panel
        } = buildWidget();

        showWelcome();

        renderSuggestions();

        setupVoiceRecognition();

        /* -----------------------------------------------------
           Bubble click
        ----------------------------------------------------- */

        bubble.addEventListener(
            "click",
            togglePanel
        );

        /* -----------------------------------------------------
           Close outside panel
        ----------------------------------------------------- */

        document.addEventListener(
            "click",
            function (e) {

                if (
                    isOpen &&
                    !panel.contains(e.target) &&
                    !bubble.contains(e.target)
                ) {

                    togglePanel();
                }
            }
        );

        /* -----------------------------------------------------
           Send button
        ----------------------------------------------------- */

        document
            .getElementById("qh-send")
            .addEventListener(
                "click",
                function () {

                    const input =
                        document.getElementById(
                            "qh-input"
                        );

                    if (!input) return;

                    sendMessage(
                        input.value.trim()
                    );
                }
            );

        /* -----------------------------------------------------
           Microphone button
        ----------------------------------------------------- */

        const mic =
            document.getElementById(
                "qh-mic"
            );

        if (mic) {

            mic.addEventListener(
                "click",
                function (e) {

                    e.stopPropagation();

                    startListening();
                }
            );
        }

        /* -----------------------------------------------------
           Enter to send
           Shift + Enter = newline
        ----------------------------------------------------- */

        document
            .getElementById("qh-input")
            .addEventListener(
                "keydown",
                function (e) {

                    if (
                        e.key === "Enter" &&
                        !e.shiftKey
                    ) {

                        e.preventDefault();

                        const input =
                            document.getElementById(
                                "qh-input"
                            );

                        sendMessage(
                            input.value.trim()
                        );
                    }
                }
            );

        /* -----------------------------------------------------
           Auto resize
        ----------------------------------------------------- */

        document
            .getElementById("qh-input")
            .addEventListener(
                "input",
                function () {

                    autoResize(this);
                }
            );

        /* -----------------------------------------------------
           Stop speech when leaving page
        ----------------------------------------------------- */

        window.addEventListener(
            "beforeunload",
            function () {

                stopListening();

                stopSpeaking();
            }
        );
    }

    /* =========================================================
       DOM READY
    ========================================================= */

    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            init
        );

    } else {

        init();
    }

})();