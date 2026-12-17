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
