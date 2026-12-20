const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const isKpsPage = document.body.dataset.school === "kps";
const isPortalPage = document.body.dataset.school === "portal";
const siteRoot = new URL(isKpsPage ? "../" : "./", document.baseURI);
const transitionLogos = {
    ken: new URL("images/KEN%20logo.png", siteRoot).href,
    kps: new URL("images/KPS%20Logo%20Web.png", siteRoot).href,
    portal: new URL("images/KenKps%20Logo.png", siteRoot).href
};
const transitionOverlay = document.createElement("div");
const transitionLogoCard = document.createElement("div");
const transitionLogo = document.createElement("img");

transitionOverlay.className = "page-transition-overlay";
transitionOverlay.setAttribute("aria-hidden", "true");
transitionLogoCard.className = "page-transition-logo";
transitionLogo.alt = "";
transitionLogo.decoding = "async";
transitionLogo.src = isPortalPage ? transitionLogos.portal : isKpsPage ? transitionLogos.kps : transitionLogos.ken;
transitionLogoCard.appendChild(transitionLogo);
transitionOverlay.appendChild(transitionLogoCard);
document.documentElement.appendChild(transitionOverlay);

for (const logoUrl of Object.values(transitionLogos)) {
    const preload = new Image();
    preload.src = logoUrl;
}

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
        mainNav.classList.toggle("is-open", !isOpen);
    });

    mainNav.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
            mainNav.classList.remove("is-open");
        }
    });
}

document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }

    const link = target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) {
        return;
    }

    const destination = new URL(link.href, window.location.href);
    if (destination.protocol !== window.location.protocol || destination.host !== window.location.host) {
        return;
    }

    if (destination.pathname === window.location.pathname && destination.search === window.location.search) {
        return;
    }

    event.preventDefault();
    if (document.body.classList.contains("page-leaving")) {
        return;
    }

    const destinationIsKps = /(?:^|\/)kps(?:\/|$)/i.test(destination.pathname);
    const destinationIsPortal = !destinationIsKps && /(?:^|\/)index\.html$/i.test(destination.pathname);
    transitionLogo.src = destinationIsPortal ? transitionLogos.portal : destinationIsKps ? transitionLogos.kps : transitionLogos.ken;
    transitionOverlay.classList.add("is-visible");
    document.body.classList.add("page-leaving");
    window.setTimeout(() => {
        window.location.assign(destination.href);
    }, 700);
});

window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-leaving");
    transitionOverlay.classList.remove("is-visible");
});

const posterDialog = document.querySelector(".funfest-dialog");

const funFestCountdown = document.querySelector("[data-funfest-countdown]");

if (funFestCountdown) {
    const startTime = Date.parse(funFestCountdown.dataset.start);
    const endTime = Date.parse(funFestCountdown.dataset.end);
    const status = funFestCountdown.querySelector("[data-countdown-status]");
    const daysValue = funFestCountdown.querySelector("[data-countdown-days]");
    const daysLabel = funFestCountdown.querySelector("[data-countdown-days-label]");
    const hoursValue = funFestCountdown.querySelector("[data-countdown-hours]");
    const minutesValue = funFestCountdown.querySelector("[data-countdown-minutes]");
    const secondsValue = funFestCountdown.querySelector("[data-countdown-seconds]");
    const countdownUnits = funFestCountdown.querySelector(".funfest-countdown-units");

    if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime <= startTime) {
        status.textContent = "Countdown unavailable. Please check the event details below.";
        funFestCountdown.classList.add("is-unavailable");
    } else {
        let countdownInterval;
        const updateCountdown = () => {
            const now = Date.now();

            if (now >= endTime) {
                window.clearInterval(countdownInterval);
                funFestCountdown.classList.add("is-ended");
                countdownUnits.hidden = true;
                status.textContent = "Thanks for celebrating with us! This year's Fun Fest has ended.";
                return;
            }

            if (now >= startTime) {
                window.clearInterval(countdownInterval);
                funFestCountdown.classList.add("is-live");
                countdownUnits.hidden = true;
                status.textContent = "Fun Fest is underway! The event runs until 5 pm CAT.";
                return;
            }

            let secondsRemaining = Math.floor((startTime - now) / 1000);
            const days = Math.floor(secondsRemaining / 86400);
            secondsRemaining %= 86400;
            const hours = Math.floor(secondsRemaining / 3600);
            secondsRemaining %= 3600;
            const minutes = Math.floor(secondsRemaining / 60);
            const seconds = secondsRemaining % 60;

            daysValue.textContent = String(days);
            daysLabel.textContent = days === 1 ? "Day" : "Days";
            hoursValue.textContent = String(hours).padStart(2, "0");
            minutesValue.textContent = String(minutes).padStart(2, "0");
            secondsValue.textContent = String(seconds).padStart(2, "0");
        };

        updateCountdown();
        if (!countdownUnits.hidden) {
            countdownInterval = window.setInterval(updateCountdown, 1000);
        }
    }
}

if (posterDialog) {
    const posterButtons = [...document.querySelectorAll("[data-poster-open]")];
    const dialogImage = posterDialog.querySelector("[data-poster-dialog-image]");
    const dialogTitle = posterDialog.querySelector("[data-poster-dialog-title]");
    let activePosterIndex = 0;

    const showPoster = (index) => {
        activePosterIndex = (index + posterButtons.length) % posterButtons.length;
        const poster = posterButtons[activePosterIndex];
        dialogImage.src = poster.dataset.posterSrc;
        dialogImage.alt = poster.dataset.posterAlt;
        dialogTitle.textContent = poster.dataset.posterTitle;
    };

    posterButtons.forEach((button, index) => {
        button.addEventListener("click", () => {
            showPoster(index);
            posterDialog.showModal();
        });
    });

    posterDialog.querySelector("[data-close-poster]").addEventListener("click", () => posterDialog.close());
    posterDialog.querySelector("[data-poster-previous]").addEventListener("click", () => showPoster(activePosterIndex - 1));
    posterDialog.querySelector("[data-poster-next]").addEventListener("click", () => showPoster(activePosterIndex + 1));
    posterDialog.addEventListener("click", (event) => {
        if (event.target === posterDialog) {
            posterDialog.close();
        }
    });
    posterDialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            posterDialog.close();
        }
    });
}
