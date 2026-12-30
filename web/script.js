"use strict";


/* DOM Elements */

const $ = id => document.getElementById(id);

const screenContainer = $("screen-container");
const screenWrapper = $("screen-wrapper");
const screenPlaceholder = $("screen-placeholder");
const terminal = $("terminal");

const statusLabel = $("status-label");
const terminalInstruction = $("terminal-instruction");
const keyboardStatus = $("keyboard-status");

const partButtons = [
    [$("part1-button"), $("switch-part1")],
    [$("part2-button"), $("switch-part2")]
];

const partCards = [
    $("part1-card"),
    $("part2-card")
];

const focusButton = $("focus-button");
const restartButton = $("restart-button");
const fullscreenButton = $("fullscreen-button");
const exitFullscreen = $("exit-fullscreen");

const commandForm = $("command-form");
const commandInput = $("command-input");
const sendButton = $("send-button");
const typeOnlyButton = $("type-only-button");
const sendStatus = $("send-status");

const virtualKeyStatus = $("virtual-key-status");

const virtualKeys = [
    ...document.querySelectorAll("[data-guest-key]")
];

const examples = [
    ...document.querySelectorAll(".command-example")
];


/* Emulator State */

let emulator = null;
let currentPart = null;

let isLoading = false;
let isReady = false;
let isSending = false;
let keyboardActive = false;

let bootTimer = null;
let sessionId = 0;


/* Guest Keyboard Configuration */

function setGuestKeyboard(enabled) {

    if (!emulator) return;

    if (typeof emulator.keyboard_set_enabled === "function") {

        emulator.keyboard_set_enabled(enabled);

    } else if (
        typeof emulator.keyboard_set_status === "function"
    ) {

        emulator.keyboard_set_status(enabled);

    }

}


/* Keyboard Activation */

function setKeyboard(active) {

    keyboardActive = Boolean(
        active &&
        emulator &&
        currentPart === 2 &&
        isReady &&
        !isLoading &&
        !isSending
    );

    setGuestKeyboard(keyboardActive);

    screenContainer.classList.toggle(
        "keyboard-active",
        keyboardActive
    );

    keyboardStatus.classList.toggle(
        "active",
        keyboardActive
    );

    keyboardStatus.textContent = keyboardActive

        ? "Keyboard active — type a command and press Enter. Press F2 to leave the terminal."

        : isReady && currentPart === 2

            ? "Keyboard not active — click the black screen or Activate Terminal Keyboard to type directly."

            : "Keyboard not active";

}


/* Update Website Controls */

function updateControls() {

    const busy = isLoading || isSending;

    const interactive = Boolean(
        emulator &&
        isReady &&
        currentPart === 2 &&
        !busy
    );

    const canSend =
        interactive &&
        typeof emulator.keyboard_send_scancodes === "function";

    partButtons.forEach((buttons, index) => {

        const part = index + 1;
        const selected = part === currentPart;

        buttons.forEach((button, i) => {

            button.disabled =
                busy || (selected && isReady);

            if (i === 0) {

                button.textContent =
                    selected && isLoading

                        ? "Starting Part " + part

                        : selected && isReady

                            ? "Part " + part + " Running"

                            : "Launch Part " + part;

            } else {

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            }

        });

        partCards[index].classList.toggle(
            "selected",
            selected
        );

    });

    focusButton.disabled = !interactive;

    restartButton.disabled =
        busy || currentPart === null;

    fullscreenButton.disabled =
        busy ||
        !isReady ||
        !screenWrapper.requestFullscreen;

    commandInput.disabled = !canSend;

    sendButton.disabled = !canSend;

    typeOnlyButton.disabled = !canSend;

    sendButton.textContent =
        isSending ? "Sending…" : "Send";

    examples.forEach(button => {

        button.disabled = !canSend;

    });

    virtualKeys.forEach(button => {

        button.disabled = !canSend;

    });

}


/* Emulator Status */

function setStatus(message, type = "") {

    statusLabel.textContent = message;

    statusLabel.className =
        "status" + (type ? " " + type : "");

}


/* Command Sending Status */

function setSendStatus(message = "", error = false) {

    sendStatus.textContent = message;

    sendStatus.classList.toggle("error", error);

}


/* Screen Placeholder */

function showPlaceholder(title, detail) {

    screenPlaceholder.querySelector("strong")
        .textContent = title;

    screenPlaceholder.querySelector("p")
        .textContent = detail;

    screenPlaceholder.hidden = false;

}


/* Automatically Scroll to Terminal */

function scrollToTerminal() {

    terminal.scrollIntoView({

        behavior: window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth",

        block: "start"

    });

}


/* Reset Emulator Screen */

function resetScreen() {

    // v86 requires a text-mode DIV followed
    // by a graphics-mode CANVAS.

    const text = document.createElement("div");

    text.id = "screen-text";

    const canvas = document.createElement("canvas");

    canvas.style.display = "none";

    screenContainer.replaceChildren(
        text,
        canvas
    );

    screenContainer.scrollTop = 0;
    screenContainer.scrollLeft = 0;

}


/* Stop Boot Monitoring */

function stopBootMonitor() {

    if (bootTimer !== null) {

        window.clearInterval(bootTimer);

        bootTimer = null;

    }

}


/* Read Actual Emulator Output */

function screenOutput() {

    return (
        $("screen-text")?.textContent || ""
    ).replace(/\u00a0/g, " ");

}


/* Operating System Ready */

function markReady(id) {

    if (id !== sessionId || !isLoading) return;

    stopBootMonitor();

    isLoading = false;
    isReady = true;

    screenPlaceholder.hidden = true;

    setKeyboard(false);

    setStatus(
        "Part " + currentPart + " — Ready",
        "ready"
    );

    terminalInstruction.textContent =
        currentPart === 1

            ? "Part 1 is a visual demonstration. Explore the kernel output and calculation results."

            : "Use the interactive terminal to test keyboard features, or the quick command input to send a command.";

    if (
        currentPart === 2 &&
        typeof emulator.keyboard_send_scancodes !== "function"
    ) {

        setSendStatus(
            "This emulator version does not support virtual input. Use Activate Terminal Keyboard.",
            true
        );

    }

    updateControls();

}


/* Monitor Guest Operating System Boot */

function monitorBoot(id) {

    stopBootMonitor();

    const start = Date.now();

    bootTimer = window.setInterval(() => {

        if (id !== sessionId) return;

        const output = screenOutput()
            .replace(/\s+/g, " ");

        const ready =
            currentPart === 1

                ? output.includes(
                    "Maximum of 10 and 20"
                )

                : output.includes("myos>");

        if (ready) {

            markReady(id);

        } else if (Date.now() - start > 120000) {

            failBoot(
                id,
                "The operating system did not become ready. Try Restart."
            );

        }

    }, 100);

}


/* Handle Boot Failure */

function failBoot(id, message) {

    if (id !== sessionId) return;

    stopBootMonitor();

    isLoading = false;
    isReady = false;
    isSending = false;

    setKeyboard(false);

    setStatus(
        "Unable to start",
        "error"
    );

    terminalInstruction.textContent = message;

    showPlaceholder(
        "Unable to start Tiny OS",
        "Select Restart to try again."
    );

    updateControls();

}


/* Start the Real x86 Emulator */

async function startEmulator(part, scroll = true) {

    if (
        isLoading ||
        isSending ||
        (part !== 1 && part !== 2)
    ) return;

    const id = ++sessionId;

    const previous = emulator;

    setKeyboard(false);

    stopBootMonitor();

    currentPart = part;
    isLoading = true;
    isReady = false;

    commandInput.value = "";

    virtualKeyStatus.textContent = "";

    virtualKeyStatus.classList.remove("error");

    setSendStatus();

    setStatus(
        "Part " + part + " — Loading"
    );

    terminalInstruction.textContent =
        "Loading the emulator and booting Tiny OS. Please wait…";

    showPlaceholder(
        "Starting Tiny OS",
        "Loading Part " + part + "…"
    );

    updateControls();

    if (scroll) {

        scrollToTerminal();

    }

    try {

        if (previous) {

            await previous.destroy();

            emulator = null;

        }

        resetScreen();

        const V86Constructor =
            window.V86 || window.V86Starter;

        if (typeof V86Constructor !== "function") {

            throw new Error("v86 library not loaded");

        }

        emulator = new V86Constructor({

            wasm_path: "emulator/v86.wasm",

            memory_size: 32 * 1024 * 1024,

            vga_memory_size: 2 * 1024 * 1024,

            screen_container: screenContainer,

            bios: {
                url: "emulator/seabios.bin"
            },

            vga_bios: {
                url: "emulator/vgabios.bin"
            },

            cdrom: {
                url: "os/part" + part + ".iso"
            },

            boot_order: 0x123,

            autostart: true,

            disable_mouse: true

        });

        setGuestKeyboard(false);

        emulator.add_listener(
            "emulator-started",
            () => {

                if (
                    id !== sessionId ||
                    !isLoading
                ) return;

                setGuestKeyboard(false);

                screenPlaceholder.hidden = true;

                terminalInstruction.textContent =
                    "Booting Tiny OS…";

            }
        );

        emulator.add_listener(
            "download-error",
            () => {

                if (
                    id === sessionId &&
                    isLoading
                ) {

                    failBoot(
                        id,
                        "An emulator or ISO file could not be loaded. Check the project files and try Restart."
                    );

                }

            }
        );

        monitorBoot(id);

    } catch (error) {

        console.error(error);

        failBoot(
            id,
            "The emulator could not start. Check the browser console and try Restart."
        );

    }

}


/* Activate Physical Keyboard */

function activateKeyboard() {

    if (
        currentPart !== 2 ||
        !isReady ||
        isSending ||
        isLoading
    ) return;

    screenContainer.focus({
        preventScroll: true
    });

    setKeyboard(true);

}


/* PS/2 Keyboard Scan Codes */

// The website sends real keyboard scan codes
// to the emulated keyboard controller.
//
// JavaScript does not simulate the operating
// system's commands or generate their output.

const scancodes = {

    a: 0x1e,
    b: 0x30,
    c: 0x2e,
    d: 0x20,
    e: 0x12,
    f: 0x21,
    g: 0x22,
    h: 0x23,
    i: 0x17,
    j: 0x24,
    k: 0x25,
    l: 0x26,
    m: 0x32,
    n: 0x31,
    o: 0x18,
    p: 0x19,
    q: 0x10,
    r: 0x13,
    s: 0x1f,
    t: 0x14,
    u: 0x16,
    v: 0x2f,
    w: 0x11,
    x: 0x2d,
    y: 0x15,
    z: 0x2c,

    "0": 0x0b,
    "1": 0x02,
    "2": 0x03,
    "3": 0x04,
    "4": 0x05,
    "5": 0x06,
    "6": 0x07,
    "7": 0x08,
    "8": 0x09,
    "9": 0x0a,

    " ": 0x39

};


/* Virtual Keyboard Scan Codes */

const guestKeyCodes = {

    up: {
        code: 0x48,
        extended: true,
        label: "Up"
    },

    down: {
        code: 0x50,
        extended: true,
        label: "Down"
    },

    tab: {
        code: 0x0f,
        extended: false,
        label: "Tab"
    },

    backspace: {
        code: 0x0e,
        extended: false,
        label: "Backspace"
    },

    enter: {
        code: 0x1c,
        extended: false,
        label: "Enter"
    }

};


/* Keyboard Timing */

const wait = ms => new Promise(

    resolve => window.setTimeout(resolve, ms)

);


/* Read the Last Terminal Line */

function lastScreenLine() {

    const text = $("screen-text");

    if (!text) return "";

    const rows = Array.from(text.children)
        .filter(el => el.tagName === "DIV");

    const lines = rows.length

        ? rows.map(row => row.textContent)

        : text.innerText.split(/\r?\n/);

    return lines

        .map(line =>
            line
                .replace(/\u00a0/g, " ")
                .trimEnd()
        )

        .filter(Boolean)

        .at(-1)

        ?.replace(/_$/, "")

        .trimEnd() || "";

}


/* Check for an Empty Command Prompt */

function blankPrompt() {

    return /^myos>\s*$/.test(
        lastScreenLine()
    );

}


/* Send Key Press and Release */

async function sendKey(
    instance,
    code,
    extended = false
) {

    instance.keyboard_send_scancodes(

        extended

            ? [0xe0, code]

            : [code]

    );

    await wait(25);

    instance.keyboard_send_scancodes(

        extended

            ? [0xe0, code | 0x80]

            : [code | 0x80]

    );

    await wait(25);

}


/* Wait for Actual Guest Output */

async function waitForLine(
    expected,
    timeout = 1500
) {

    const deadline = Date.now() + timeout;

    do {

        if (lastScreenLine() === expected) {

            return true;

        }

        await wait(40);

    } while (Date.now() < deadline);

    return false;

}


/* Send or Type a Command */

async function sendCommand(execute = true) {

    if (
        !emulator ||
        !isReady ||
        currentPart !== 2 ||
        isSending ||
        typeof emulator.keyboard_send_scancodes !== "function"
    ) return;

    const command = commandInput.value.trim();

    if (!command) {

        setSendStatus(
            "Enter a command first.",
            true
        );

        return;

    }

    if (
        command.length > 60 ||
        !/^[a-z0-9 ]+$/.test(command)
    ) {

        setSendStatus(
            "Use lowercase letters, numbers and spaces (maximum 60 characters).",
            true
        );

        return;

    }

    setKeyboard(false);

    // Prevent adding a new command to unfinished
    // input already present inside the guest.

    if (!blankPrompt()) {

        setSendStatus(
            "Finish or erase the current terminal command first. Wait for a blank myos> prompt, then try again.",
            true
        );

        return;

    }

    const instance = emulator;

    const id = sessionId;

    isSending = true;

    virtualKeyStatus.textContent = "";

    setSendStatus(
        execute
            ? "Sending command to Tiny OS…"
            : "Typing into Tiny OS…"
    );

    updateControls();

    try {

        for (const char of command) {

            if (id !== sessionId) return;

            await sendKey(
                instance,
                scancodes[char]
            );

        }

        const received = await waitForLine(
            "myos> " + command
        );

        if (!received) {

            throw new Error(
                "Guest text did not match"
            );

        }

        commandInput.value = "";

        // Type Only leaves the command at the
        // actual guest terminal without executing.

        if (!execute) {

            setSendStatus(
                "Text typed into the terminal. Use Tab, Backspace or Enter on the virtual keyboard, or activate the physical keyboard."
            );

        } else {

            // Send the Enter key.

            await sendKey(
                instance,
                0x1c
            );

            if (await waitForLine("myos>")) {

                setSendStatus(
                    "Command sent. See the result in the terminal above."
                );

            } else {

                setSendStatus(
                    "Enter was sent. Check the terminal before sending another command."
                );

            }

        }

    } catch (error) {

        console.error(error);

        setSendStatus(
            "Could not confirm the typed command. Check and erase or finish the text in the terminal before retrying.",
            true
        );

    } finally {

        if (id === sessionId) {

            isSending = false;

            updateControls();

        }

    }

}


/* Send Virtual Keyboard Keys */

async function sendVirtualKey(button) {

    const key =
        guestKeyCodes[button.dataset.guestKey];

    if (
        !key ||
        !emulator ||
        !isReady ||
        currentPart !== 2 ||
        isLoading ||
        isSending ||
        typeof emulator.keyboard_send_scancodes !== "function"
    ) return;

    const id = sessionId;

    const instance = emulator;

    setKeyboard(false);

    isSending = true;

    setSendStatus();

    virtualKeyStatus.classList.remove("error");

    virtualKeyStatus.textContent = "";

    updateControls();

    try {

        await sendKey(
            instance,
            key.code,
            key.extended
        );

        // Allow VGA output to update.

        await wait(75);

        if (id === sessionId) {

            virtualKeyStatus.textContent =
                key.label +
                " sent to Tiny OS. Check the terminal above.";

        }

    } catch (error) {

        console.error(error);

        if (id === sessionId) {

            virtualKeyStatus.classList.add("error");

            virtualKeyStatus.textContent =
                "Could not send the key. Try activating the terminal keyboard.";

        }

    } finally {

        if (id === sessionId) {

            isSending = false;

            updateControls();

            if (
                document.activeElement === document.body ||
                document.activeElement === button
            ) {

                button.focus({
                    preventScroll: true
                });

            }

        }

    }

}


/* Virtual Keyboard Button Events */

virtualKeys.forEach(button => {

    button.addEventListener("click", () => {

        void sendVirtualKey(button);

    });

});


/* Type Only Button */

typeOnlyButton.addEventListener("click", () => {

    void sendCommand(false);

});


/* Part 1 and Part 2 Buttons */

partButtons.forEach((buttons, index) => {

    buttons.forEach((button, buttonIndex) => {

        button.addEventListener(
            "click",
            () => startEmulator(
                index + 1,
                buttonIndex === 0
            )
        );

    });

});


/* Restart Button */

restartButton.addEventListener("click", () => {

    if (currentPart !== null) {

        startEmulator(
            currentPart,
            false
        );

    }

});


/* Activate Terminal Keyboard Button */

focusButton.addEventListener(
    "click",
    activateKeyboard
);

screenContainer.addEventListener(
    "click",
    activateKeyboard
);


/* Screen Focus and Blur */

screenContainer.addEventListener("focus", () => {

    setKeyboard(true);

});

screenContainer.addEventListener("blur", () => {

    setKeyboard(false);

});

window.addEventListener("blur", () => {

    setKeyboard(false);

});

window.addEventListener("focus", () => {

    if (
        document.activeElement === screenContainer
    ) {

        setKeyboard(true);

    }

});


/* Release Physical Keyboard Using F2 */

document.addEventListener(

    "keydown",

    event => {

        if (
            event.key !== "F2" ||
            !keyboardActive
        ) return;

        event.preventDefault();

        event.stopImmediatePropagation();

        setKeyboard(false);

        if (
            document.fullscreenElement === screenWrapper
        ) {

            exitFullscreen.focus({
                preventScroll: true
            });

        } else {

            focusButton.focus({
                preventScroll: true
            });

        }

    },

    true

);


/* Command Input Events */

commandInput.addEventListener("focus", () => {

    setKeyboard(false);

});

commandInput.addEventListener("input", () => {

    setSendStatus();

    virtualKeyStatus.textContent = "";

});

commandForm.addEventListener("submit", event => {

    event.preventDefault();

    void sendCommand(true);

});


/* Clickable Command Examples */

examples.forEach(button => {

    button.addEventListener("click", () => {

        if (commandInput.disabled) return;

        setKeyboard(false);

        commandInput.value =
            button.dataset.command;

        setSendStatus(
            "Example selected. Press Send to run it or Type Only to edit it in the terminal."
        );

        commandInput.focus();

    });

});


/* Fullscreen Button */

fullscreenButton.addEventListener(

    "click",

    async () => {

        setKeyboard(false);

        try {

            if (document.fullscreenElement) {

                await document.exitFullscreen();

            } else {

                await screenWrapper.requestFullscreen();

                if (currentPart === 2) {

                    activateKeyboard();

                }

            }

        } catch (error) {

            console.error(error);

            terminalInstruction.textContent =
                "Fullscreen is not available in this browser. You can still use the terminal.";

        }

    }

);


/* Exit Fullscreen Button */

exitFullscreen.addEventListener(

    "click",

    async () => {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        }

    }

);


/* Fullscreen Status */

document.addEventListener(

    "fullscreenchange",

    () => {

        fullscreenButton.textContent =
            document.fullscreenElement

                ? "Exit Fullscreen"

                : "Fullscreen";

        if (!document.fullscreenElement) {

            setKeyboard(false);

            fullscreenButton.focus({
                preventScroll: true
            });

        }

    }

);


/* Initialise Website */

updateControls();