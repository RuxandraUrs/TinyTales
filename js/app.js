
const STORIES = {
    "capra-cu-trei-iezi": {
        title: "Capra cu trei iezi",
        author: "Ion Creangă",
        img: "../assets/img/3iezi.jpg",
        text: "../assets/text/capra_cu_3_iezi.txt",
        audio: "../assets/audio/Ion_Creanga-Capra_cu_trei_iezi.mp3",
    },
    "punguta-cu-doi-bani": {
        title: "Punguța cu doi bani",
        author: "Ion Creangă",
        img: "../assets/img/2bani.jpg",
        text: "../assets/text/punguta_cu_2_bani.txt",
        audio: "../assets/audio/Ion_Creanga-Punguta_cu_doi_bani.mp3",
    },
    "ursul-pacalit-de-vulpe": {
        title: "Ursul păcălit de vulpe",
        author: "Ion Creangă",
        img: "../assets/img/ursulvulpea.jpg",
        text: "../assets/text/ursul_pacalit_de_vulpe.txt",
        audio: "../assets/audio/Ion_Creanga-Ursul_pacalit_de_vulpe.mp3",
    },
    praslea: {
        title: "Prâslea cel voinic și merele de aur",
        author: "Petre Ispirescu",
        img: "../assets/img/praslea.jpg",
        text: "../assets/text/praslea.txt",
        audio: "../assets/audio/Petre-Ispirescu-praslea-mere-aur.mp3",
    },
    "sarea-in-bucate": {
        title: "Sarea în bucate",
        author: "Petre Ispirescu",
        img: "../assets/img/sarea.jpg",
        text: "../assets/text/sarea_in_bucate.txt",
        audio: "../assets/audio/Petre_Ispirescu-Sarea_in_bucate.mp3",
    },
};

const LEVELS = {
    "0": { label: "Clasa pregătitoare (0)", className: "level-0" },
    I: { label: "Clasa I", className: "level-I" },
    II: { label: "Clasa a II-a", className: "level-II" },
    III: { label: "Clasa a III-a", className: "level-III" },
    IV: { label: "Clasa a IV-a", className: "level-IV" },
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
        const format = formatSelect.value;

        if (!story || !level || !format) {
            if (errorEl) {
                errorEl.textContent = "Te rog alege povestea, nivelul și modul de redare.";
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
    const format = params.get("format");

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

    if (!story || !level || (format !== "scris" && format !== "audio")) {
        titleEl.textContent = "Povestea nu a fost selectată";
        errorEl.textContent = "Întoarce-te la pagina principală și alege povestea, nivelul și modul de redare.";
        errorEl.hidden = false;
        finishLink.hidden = true;
        return;
    }

    document.title = `Tiny Tales | ${story.title}`;
    titleEl.textContent = story.title;
    authorEl.textContent = `de ${story.author}`;
    metaEl.textContent = `${level.label} • Mod ${format === "audio" ? "audio" : "scris"}`;
    imageEl.src = story.img;
    imageEl.alt = `Ilustrație ${story.title}`;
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
        if (!response.ok) throw new Error("Nu s-a putut încărca textul.");

        const rawText = await response.text();
        errorEl.hidden = true;
        renderStoryText(rawText, container);
    } catch {
        if (fallbackText) {
            errorEl.hidden = true;
            renderStoryText(fallbackText, container);
            return;
        }
        errorEl.textContent = "Nu am putut încărca textul poveștii. Pornește proiectul printr-un server local (ex. Live Server).";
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
        "capra-cu-trei-iezi": { name: "Capra și cei trei iezi", img: "../assets/img/3iezi.jpg" },
        "punguta-cu-doi-bani": { name: "Cocoșul din Punguța cu doi bani", img: "../assets/img/2bani.jpg" },
        "ursul-pacalit-de-vulpe": { name: "Ursul și Vulpea", img: "../assets/img/ursulvulpea.jpg" },
        praslea: { name: "Prâslea cel Voinic", img: "../assets/img/praslea.jpg" },
    };


    if (isContactMode) {
        document.title = "Tiny Tales | Contactează Biblioteca";
        eyebrow.textContent = "Părerea ta contează";
        title.textContent = "Scrie Bibliotecii Tiny Tales";
        subtitle.textContent = "Recomandă-ne cărți noi, propune modificări sau trimite-ne o sugestie pentru platformă.";
        selectLabel.textContent = "Despre ce vrei să ne scrii?";
        childNameInput.placeholder = "Ex: Maria / Prof. Popescu";
        messageLabel.textContent = "Mesajul tău pentru bibliotecă";
        messageInput.placeholder = "Scrie aici cartea pe care o recomanzi sau modificarea propusă...";
        submitBtn.innerHTML = 'Trimite scrisoarea <span aria-hidden="true">✉</span>';


        characterSelect.innerHTML = `
      <option value="Recomandare de carte">Recomandare de carte / poveste nouă</option>
      <option value="Propunere de modificare">Propunere de modificare / îmbunătățire</option>
      <option value="Problemă tehnică">Raportare problemă tehnică</option>
      <option value="Alte sugestii">Alte sugestii pentru bibliotecă</option>
    `;

        stampImage.src = "../assets/img/books.jpg";
        stampImage.alt = "Biblioteca Tiny Tales";
        recipientPreview.textContent = "Echipa Bibliotecii Tiny Tales";

        modalTitle.textContent = "Scrisoarea a ajuns la bibliotecă!";
        closeModalBtn.textContent = "Trimite altă sugestie";
    } else {
        const requestedStory = normalizeStoryId(params.get("story"));
        if (requestedStory && storyData[requestedStory]) {
            characterSelect.value = requestedStory;
            const initial = storyData[requestedStory];
            stampImage.src = initial.img;
            stampImage.alt = `Ilustrație ${initial.name}`;
            recipientPreview.textContent = initial.name;
        }

        characterSelect.addEventListener("change", () => {
            const selected = storyData[characterSelect.value];
            if (selected) {
                stampImage.src = selected.img;
                stampImage.alt = `Ilustrație ${selected.name}`;
                recipientPreview.textContent = selected.name;
            }
        });
    }


    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const senderName = childNameInput.value.trim();

        if (isContactMode) {
            const topic = characterSelect.value;
            successText.textContent = `Mulțumim, ${senderName}! Mesajul tău (${topic}) a fost trimis către Biblioteca Tiny Tales.`;
        } else {
            const selected = storyData[characterSelect.value];
            successText.textContent = `Bravo, ${senderName}! Scrisoarea ta a ajuns cu bine la ${selected.name}.`;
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
            const mode = formatSelect.value;
            localStorage.setItem("tinyTalesMode", mode);
            updateSettingsState(mode);
        });
    }

    const savedMode = localStorage.getItem("tinyTalesMode");
    if (savedMode) {
        updateSettingsState(savedMode);
    }
}

function updateSettingsState(mode) {
    const volumeControls = document.querySelectorAll(".volume-control, #volume-up, #volume-down");
    const fontControls = document.querySelectorAll(".font-control, #font-family, #font-size");

    const isWrittenMode = mode === "scris";
    const isAudioMode = mode === "audio";

    volumeControls.forEach((control) => {
        control.disabled = isWrittenMode;
        control.classList.toggle("setting-disabled", isWrittenMode);
    });

    fontControls.forEach((control) => {
        control.disabled = isAudioMode;
        control.classList.toggle("setting-disabled", isAudioMode);
    });
}