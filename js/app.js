const STORIES = {
    "capra-cu-trei-iezi": {
        title: "The Goat and Her Three Kids",
        author: "Ion Creangă",
        img: "../assets/img/3iezi.jpg",
        text: "../assets/text/capra_cu_3_iezi.txt",
        audio: "../assets/audio/Ion_Creanga-Capra_cu_trei_iezi.mp3",
    },
    "punguta-cu-doi-bani": {
        title: "The Purse with Two Coins",
        author: "Ion Creangă",
        img: "../assets/img/2bani.jpg",
        text: "../assets/text/punguta_cu_2_bani.txt",
        audio: "../assets/audio/Ion_Creanga-Punguta_cu_doi_bani.mp3",
    },
    "ursul-pacalit-de-vulpe": {
        title: "The Bear Tricked by the Fox",
        author: "Ion Creangă",
        img: "../assets/img/ursulvulpea.jpg",
        text: "../assets/text/ursul_pacalit_de_vulpe.txt",
        audio: "../assets/audio/Ion_Creanga-Ursul_pacalit_de_vulpe.mp3",
    },
    praslea: {
        title: "Prâslea the Brave and the Golden Apples",
        author: "Petre Ispirescu",
        img: "../assets/img/praslea.jpg",
        text: "../assets/text/praslea.txt",
        audio: "../assets/audio/Petre-Ispirescu-praslea-mere-aur.mp3",
    },
    "sarea-in-bucate": {
        title: "Salt in Food",
        author: "Petre Ispirescu",
        img: "../assets/img/sarea.jpg",
        text: "../assets/text/sarea_in_bucate.txt",
        audio: "../assets/audio/Petre_Ispirescu-Sarea_in_bucate.mp3",
    },
};

const LEVELS = {
    "0": { label: "Preparatory Grade (0)", className: "level-0" },
    I: { label: "Grade I", className: "level-I" },
    II: { label: "Grade II", className: "level-II" },
    III: { label: "Grade III", className: "level-III" },
    IV: { label: "Grade IV", className: "level-IV" },
};

document.addEventListener("DOMContentLoaded", () => {
    initHomeRouting();
    initStoryPage();
    initPostcardPage();
    initSettingsButtonState();
});

function normalizeStoryId(storyId) {
    return storyId === "prasilea" ? "praslea" : storyId;
}

function normalizeLevel(level) {
    const map = { "0": "0", "1": "I", "2": "II", "3": "III", "4": "IV" };
    return map[level] || level;
}

function normalizeFormat(format) {
    return format === "scris" ? "written" : format;
}

function initHomeRouting() {
    const startBtn = document.getElementById("start-story-btn");
    if (!startBtn) return;

    const storySelect = document.getElementById("story");
    const levelSelect = document.getElementById("level");
    const formatSelect = document.getElementById("format");
    const errorEl = document.getElementById("picker-error");

    const clearError = () => {
        if (errorEl) errorEl.hidden = true;
    };

    [storySelect, levelSelect, formatSelect].forEach((el) => {
        if (el) el.addEventListener("change", clearError);
    });

    startBtn.addEventListener("click", () => {
        const story = normalizeStoryId(storySelect.value);
        const level = normalizeLevel(levelSelect.value);
        const format = normalizeFormat(formatSelect.value);

        if (!story || !level || !format) {
            if (errorEl) {
                errorEl.textContent = "Please choose a story, a grade level, and a playback mode.";
                errorEl.hidden = false;
            }
            return;
        }

        localStorage.setItem("tinyTalesMode", format);

        const params = new URLSearchParams({ story, level, format });
        window.location.href = `story.html?${params.toString()}`;
    });
}

function applyLevelStyle(container, levelKey) {
    Object.values(LEVELS).forEach((lvl) => container.classList.remove(lvl.className));

    const config = LEVELS[levelKey] || LEVELS.II;
    container.classList.add(config.className);
    container.dataset.level = levelKey;
}

function initStoryPage() {
    const storyTextEl = document.getElementById("story-text");
    if (!storyTextEl) return;

    const params = new URLSearchParams(window.location.search);
    const storyId = normalizeStoryId(params.get("story"));
    const levelKey = normalizeLevel(params.get("level"));
    const format = normalizeFormat(params.get("format"));

    const story = STORIES[storyId];
    const level = LEVELS[levelKey];

    const titleEl = document.getElementById("story-title");
    const authorEl = document.getElementById("story-author");
    const metaEl = document.getElementById("story-meta");
    const imageEl = document.getElementById("story-image");
    const audioWrap = document.getElementById("story-audio-wrap");
    const audioEl = document.getElementById("story-audio");
    const errorEl = document.getElementById("story-error");
    const finishLink = document.getElementById("finish-story-link");
    const settingsPanel = document.getElementById("story-settings");

    if (!story || !level || (format !== "written" && format !== "audio")) {
        titleEl.textContent = "No story selected";
        errorEl.textContent = "Go back to the home page and choose a story, grade level, and playback mode.";
        errorEl.hidden = false;
        finishLink.hidden = true;
        return;
    }

    document.title = `Tiny Tales | ${story.title}`;
    titleEl.textContent = story.title;
    authorEl.textContent = `by ${story.author}`;
    metaEl.textContent = `${level.label} • ${format === "audio" ? "Audio" : "Written"} mode`;
    imageEl.src = story.img;
    imageEl.alt = `Illustration for ${story.title}`;
    finishLink.href = `postcard.html?story=${encodeURIComponent(storyId)}`;

    if (settingsPanel) {
        settingsPanel.hidden = false;
    }
    initVolumeControls(audioEl);

    localStorage.setItem("tinyTalesMode", format);
    updateSettingsState(format);

    if (format === "audio") {
        audioEl.src = story.audio;
        audioWrap.hidden = false;
    } else {
        applyLevelStyle(storyTextEl, levelKey);
        storyTextEl.hidden = false;
        loadStoryText(storyId, story.text, storyTextEl, errorEl);
    }
}

function initVolumeControls(audioEl) {
    const volumeDownBtn = document.getElementById("volume-down");
    const volumeUpBtn = document.getElementById("volume-up");
    const volumeValueEl = document.getElementById("volume-value");

    const updateVolumeDisplay = () => {
        if (!volumeValueEl || !audioEl) return;
        const percent = audioEl.muted ? 0 : Math.round(audioEl.volume * 100);
        volumeValueEl.textContent = `${percent}%`;
    };

    if (audioEl) {
        audioEl.addEventListener("volumechange", updateVolumeDisplay);
        updateVolumeDisplay();
    }

    if (volumeDownBtn && audioEl) {
        volumeDownBtn.addEventListener("click", () => {
            if (audioEl.muted) {
                audioEl.volume = 0;
                updateVolumeDisplay();
                return;
            }
            const nextVolume = Math.round(Math.max(0, audioEl.volume - 0.1) * 10) / 10;
            audioEl.volume = nextVolume;
            if (nextVolume === 0) {
                audioEl.muted = true;
            }
            updateVolumeDisplay();
        });
    }

    if (volumeUpBtn && audioEl) {
        volumeUpBtn.addEventListener("click", () => {
            const baseVolume = audioEl.muted ? 0 : audioEl.volume;
            audioEl.muted = false;
            const nextVolume = Math.round(Math.min(1, baseVolume + 0.1) * 10) / 10;
            audioEl.volume = nextVolume;
            updateVolumeDisplay();
        });
    }
}

function renderStoryText(rawText, container) {
    const metadataPrefixes = [
        "Proiecte surori",
        "Poveste publicată",
        "Anecdotă tipărită",
        "Publicat pentru",
        "Sister projects",
        "First published",
    ];

    const paragraphs = rawText
        .split(/\r?\n/)
        .slice(2)
        .map((line) => line.trim())
        .filter((line) => line && !metadataPrefixes.some((prefix) => line.startsWith(prefix)));

    container.innerHTML = "";
    paragraphs.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        container.appendChild(p);
    });
}

async function loadStoryText(storyId, textPath, container, errorEl) {
    const bundledTexts = window.STORY_TEXTS || {};
    const fallbackText = bundledTexts[storyId];

    if (window.location.protocol === "file:" && fallbackText) {
        errorEl.hidden = true;
        renderStoryText(fallbackText, container);
        return;
    }

    try {
        const response = await fetch(textPath);
        if (!response.ok) throw new Error("Could not load story text.");

        const rawText = await response.text();
        errorEl.hidden = true;
        renderStoryText(rawText, container);
    } catch {
        if (fallbackText) {
            errorEl.hidden = true;
            renderStoryText(fallbackText, container);
            return;
        }
        errorEl.textContent = "Could not load the story text. Start the project using a local server (e.g., Live Server).";
        errorEl.hidden = false;
    }
}

function initPostcardPage() {
    const form = document.getElementById("postcard-form");
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const isContactMode = params.get("mode") === "contact";

    const eyebrow = document.getElementById("postcard-eyebrow");
    const title = document.getElementById("postcard-title");
    const subtitle = document.getElementById("postcard-subtitle");
    const selectLabel = document.getElementById("select-label");
    const characterSelect = document.getElementById("character-select");
    const childNameInput = document.getElementById("child-name");
    const messageLabel = document.getElementById("message-label");
    const messageInput = document.getElementById("postcard-message");
    const submitBtn = document.getElementById("submit-btn");
    const stampImage = document.getElementById("stamp-image");
    const recipientPreview = document.getElementById("recipient-preview");
    const modal = document.getElementById("postcard-modal");
    const modalTitle = document.getElementById("modal-title");
    const successText = document.getElementById("success-text");
    const closeModalBtn = document.getElementById("close-modal");

    const storyData = {
        "capra-cu-trei-iezi": { name: "The Goat and Her Three Kids", img: "../assets/img/3iezi.jpg" },
        "punguta-cu-doi-bani": { name: "The Rooster from The Purse with Two Coins", img: "../assets/img/2bani.jpg" },
        "ursul-pacalit-de-vulpe": { name: "The Bear and the Fox", img: "../assets/img/ursulvulpea.jpg" },
        praslea: { name: "Prâslea the Brave", img: "../assets/img/praslea.jpg" },
    };

    if (isContactMode) {
        document.title = "Tiny Tales | Contact the Library";
        eyebrow.textContent = "Your opinion matters";
        title.textContent = "Write to the Tiny Tales Library";
        subtitle.textContent = "Recommend new books, suggest improvements, or send us feedback about the platform.";
        selectLabel.textContent = "What would you like to write about?";
        childNameInput.placeholder = "e.g. Mary / Prof. Smith";
        messageLabel.textContent = "Your message for the library";
        messageInput.placeholder = "Write here the book you recommend or the change you suggest...";
        submitBtn.innerHTML = 'Send letter <span aria-hidden="true">✉</span>';

        characterSelect.innerHTML = `
      <option value="Book recommendation">Book / new story recommendation</option>
      <option value="Suggested improvement">Change / improvement suggestion</option>
      <option value="Technical issue">Report a technical issue</option>
      <option value="Other suggestions">Other suggestions for the library</option>
    `;

        stampImage.src = "../assets/img/books.jpg";
        stampImage.alt = "Tiny Tales Library";
        recipientPreview.textContent = "Tiny Tales Library Team";

        modalTitle.textContent = "Your letter reached the library!";
        closeModalBtn.textContent = "Send another suggestion";
    } else {
        const requestedStory = normalizeStoryId(params.get("story"));
        if (requestedStory && storyData[requestedStory]) {
            characterSelect.value = requestedStory;
            const initial = storyData[requestedStory];
            stampImage.src = initial.img;
            stampImage.alt = `Illustration for ${initial.name}`;
            recipientPreview.textContent = initial.name;
        }

        characterSelect.addEventListener("change", () => {
            const selected = storyData[characterSelect.value];
            if (selected) {
                stampImage.src = selected.img;
                stampImage.alt = `Illustration for ${selected.name}`;
                recipientPreview.textContent = selected.name;
            }
        });
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const senderName = childNameInput.value.trim();

        if (isContactMode) {
            const topic = characterSelect.value;
            successText.textContent = `Thank you, ${senderName}! Your message (${topic}) has been sent to the Tiny Tales Library.`;
        } else {
            const selected = storyData[characterSelect.value];
            successText.textContent = `Great job, ${senderName}! Your letter has safely reached ${selected.name}.`;
        }

        modal.hidden = false;
    });

    closeModalBtn.addEventListener("click", () => {
        modal.hidden = true;
        form.reset();

        if (!isContactMode) {
            const defaultStory = storyData[characterSelect.value];
            stampImage.src = defaultStory.img;
            recipientPreview.textContent = defaultStory.name;
        }
    });
}

function initSettingsButtonState() {
    const formatSelect = document.getElementById("format");

    if (formatSelect) {
        formatSelect.addEventListener("change", () => {
            const mode = normalizeFormat(formatSelect.value);
            localStorage.setItem("tinyTalesMode", mode);
            updateSettingsState(mode);
        });
    }

    const savedMode = localStorage.getItem("tinyTalesMode");
    if (savedMode) {
        updateSettingsState(normalizeFormat(savedMode));
    }
}

function updateSettingsState(mode) {
    const volumeControls = document.querySelectorAll(".volume-control, #volume-up, #volume-down");
    const fontControls = document.querySelectorAll(".font-control, #font-family, #font-size");

    const normalizedMode = normalizeFormat(mode);
    const isWrittenMode = normalizedMode === "written";
    const isAudioMode = normalizedMode === "audio";

    volumeControls.forEach((control) => {
        control.disabled = isWrittenMode;
        control.classList.toggle("setting-disabled", isWrittenMode);
    });

    fontControls.forEach((control) => {
        control.disabled = isAudioMode;
        control.classList.toggle("setting-disabled", isAudioMode);
    });
}
