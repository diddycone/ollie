const siteRoot = new URL(".", document.currentScript.src);
let sitePathsNormalized = false;

function siteUrl(path) {
  const siteRelativePath = path.startsWith("/") && !path.startsWith("//")
    ? path.slice(1)
    : path;
  return new URL(siteRelativePath, siteRoot).href;
}

function sitePath(path) {
  const url = new URL(path, siteRoot);
  if (url.origin !== siteRoot.origin || !url.pathname.startsWith(siteRoot.pathname)) return path;
  return `/${url.pathname.slice(siteRoot.pathname.length)}${url.search}${url.hash}`;
}

function normalizeSitePaths(root) {
  const pathAttributes = ["href", "src", "poster", "data-video-src", "w3-include-html"];

  root.querySelectorAll("*").forEach((element) => {
    pathAttributes.forEach((attribute) => {
      const path = element.getAttribute(attribute);
      if (path?.startsWith("/") && !path.startsWith("//")) {
        element.setAttribute(attribute, siteUrl(path));
      }
    });
  });
}

function includeHTML() {
  if (!sitePathsNormalized) {
    normalizeSitePaths(document);
    sitePathsNormalized = true;
  }

  var z, i, elmnt, file, xhttp;
  /*loop through a collection of all HTML elements:*/
  z = document.getElementsByTagName("*");
  for (i = 0; i < z.length; i++) {
    elmnt = z[i];
    /*search for elements with a certain attribute:*/
    file = elmnt.getAttribute("w3-include-html");
    if (file) {
      /*make an HTTP request using the attribute value as the file name:*/
      xhttp = new XMLHttpRequest();
      xhttp.onreadystatechange = function () {
        if (this.readyState == 4) {
          if (this.status == 200) {
            elmnt.innerHTML = this.responseText;
            normalizeSitePaths(elmnt);
          }
          if (this.status == 404) { elmnt.innerHTML = "Page not found."; }
          /*remove the attribute, and call this function once more:*/
          elmnt.removeAttribute("w3-include-html");
          includeHTML();
        }
      }
      xhttp.open("GET", file, true);
      xhttp.send();
      /*exit the function:*/
      return;
    }
  }

  sortWorkProjectsByDate();
  prepareHomepageProjects();
  initializePageMotion();
  initializeRandomImageColour();
  updateScrollEffects();
  updateProjectRows();
  initializeProjectHorizontalScroll();
  initializeAutoplayVideos();
  initializeMiscAsciiLoading();
  initializeProjectBreadcrumb();
}

function prepareHomepageProjects() {
  const homepageGallery = document.querySelector("#projects");
  if (!homepageGallery || !document.querySelector(".big-letters")) return;

  const homepageProjectOrder = [
    "/project3/index.html",
    "/project1/index.html",
    "/project5/index.html",
    "/project2/index.html",
    "/project4/index.html"
  ];
  const projectOrder = new Map(homepageProjectOrder.map((projectId, index) => [projectId, index]));

  const smallerProjectsAfter = {
    "/project1/index.html": [
      {
        id: "small-glove",
        name: "Glove",
        images: [
          ["glove_1.jpg", "Glove print, image 1"],
          ["glove_2.jpg", "Glove print, image 2"]
        ]
      },
      {
        id: "small-correx",
        name: "Correx",
        images: [["correx.jpg", "Correx model"]]
      }
    ],
    "/project2/index.html": [
      {
        id: "small-sketch",
        name: "Sketch",
        images: [["sketch.jpg", "Sketch"]]
      }
    ],
    "/project3/index.html": [
      {
        id: "small-lines-frames",
        name: "Lines and Frames",
        images: [["lines_frames.jpg", "Lines and Frames print"]]
      },
      {
        id: "small-mixed-media-animation",
        name: "Mixed Media Animation",
        video: "/Videos/mixed_media.mp4"
      }
    ],
    "/project4/index.html": [
      {
        id: "small-plaster",
        name: "Plaster",
        images: [["plaster.jpg", "Plaster study"]]
      },
      {
        id: "small-rigid-movement",
        name: "Rigid Movement",
        video: "/Videos/lines_1.mp4"
      }
    ],
    "/project5/index.html": [
      {
        id: "small-runway",
        name: "Runway",
        video: "/Videos/animation%202.mp4"
      }
    ]
  };

  const images = [];
  const projectLinks = Array.from(document.querySelectorAll("#projects > a")).sort((a, b) => (
    (projectOrder.get(sitePath(a.getAttribute("href"))) ?? Number.MAX_SAFE_INTEGER) -
    (projectOrder.get(sitePath(b.getAttribute("href"))) ?? Number.MAX_SAFE_INTEGER)
  ));
  projectLinks.forEach((projectLink) => {
    const project = projectLink.querySelector(".project");
    const projectId = sitePath(projectLink.getAttribute("href"));
    const projectName = project?.querySelector(".project-title")?.textContent.trim();
    if (!project || !projectId) return;

    const gallery = project.querySelector(".image-gallery");
    if (!gallery) return;

    Array.from(gallery.querySelectorAll(":scope > .image-wrapper"))
      .filter((image) => image.querySelector(".img-default") && image.querySelector(".img-hover"))
      .slice(0, 4)
      .forEach((image) => {
        images.push({ image, projectId, projectName, href: projectId, isSmallProject: false });
      });

    (smallerProjectsAfter[projectId] || []).forEach((smallProject) => {
      if (smallProject.video) {
        const image = document.createElement("div");
        image.className = "image-wrapper video-wrapper";
        image.dataset.projectItemId = smallProject.id;

        const video = document.createElement("video");
        video.dataset.autoplayVideo = "";
        video.dataset.videoSrc = siteUrl(smallProject.video);
        video.muted = true;
        video.setAttribute("muted", "");
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
        video.setAttribute("aria-label", smallProject.name);
        image.append(video);
        images.push({
          image,
          projectId: smallProject.id,
          projectName: smallProject.name,
          href: "/work.html#work-images",
          isSmallProject: true
        });
        return;
      }

      smallProject.images.forEach(([filename, alt, defaultFilename = filename], imageIndex) => {
        const image = document.createElement("div");
        image.className = "image-wrapper";
        image.dataset.projectItemId = `${smallProject.id}-${imageIndex}`;

        const defaultImage = document.createElement("img");
        defaultImage.src = siteUrl(`/Images/stand-alone/bw/${defaultFilename}`);
        defaultImage.alt = alt;
        defaultImage.className = "img-default";

        const colourImage = document.createElement("img");
        colourImage.src = siteUrl(`/Images/stand-alone/${filename}?v=optimized-images-v1`);
        colourImage.alt = "";
        colourImage.className = "img-hover";

        image.append(defaultImage, colourImage);
        images.push({
          image,
          projectId: smallProject.id,
          projectName: smallProject.name,
          href: "/work.html#work-images",
          isSmallProject: true
        });
      });
    });
  });

  if (images.length === 0) return;

  const projectImages = new Map();
  const rows = [];
  const imagesPerRow = 6;

  for (let start = 0; start < images.length; start += imagesPerRow) {
    const rowImages = images.slice(start, start + imagesPerRow);

    const row = document.createElement("div");
    row.className = "project homepage-image-row";
    const gallery = document.createElement("div");
    gallery.className = "image-gallery";

    rowImages.forEach(({ image, projectId, projectName, href, isSmallProject }) => {
      const wrapper = image.cloneNode(true);
      wrapper.dataset.projectId = projectId;

      const link = document.createElement("a");
      link.className = "project-image-link";
      link.href = siteUrl(href);
      link.dataset.projectType = isSmallProject ? "small" : "main";
      const altText =
        wrapper.querySelector(".img-default")?.alt ||
        wrapper.querySelector("video")?.getAttribute("aria-label") ||
        "Project image";
      link.setAttribute(
        "aria-label",
        `${projectName}: ${altText}`
      );
      link.dataset.projectId = projectId;
      link.append(wrapper);
      gallery.append(link);

      if (!projectImages.has(projectId)) projectImages.set(projectId, []);
      projectImages.get(projectId).push(wrapper);
    });

    row.append(gallery);
    rows.push(row);
  }

  homepageGallery.replaceChildren(...rows);

  const activeLinks = new Set();
  function updateProjectColour(projectId) {
    const isActive = Array.from(activeLinks).some((link) => link.dataset.projectId === projectId);
    projectImages.get(projectId).forEach((image) => {
      image.classList.toggle("is-project-colour", isActive);
    });
  }

  homepageGallery.querySelectorAll(".project-image-link").forEach((link) => {
    link.addEventListener("pointerenter", () => {
      activeLinks.add(link);
      updateProjectColour(link.dataset.projectId);
    });
    link.addEventListener("pointerleave", () => {
      if (link.matches(":focus")) return;
      activeLinks.delete(link);
      updateProjectColour(link.dataset.projectId);
    });
    link.addEventListener("focus", () => {
      activeLinks.add(link);
      updateProjectColour(link.dataset.projectId);
    });
    link.addEventListener("blur", () => {
      if (link.matches(":hover")) return;
      activeLinks.delete(link);
      updateProjectColour(link.dataset.projectId);
    });
  });
}

function sortWorkProjectsByDate() {
  const grid = document.querySelector(".work-project-grid");
  const indexBody = document.querySelector("#work-index tbody");
  if (!grid || !indexBody) return;

  const latestYear = (element, selector) => {
    const years = element.querySelector(selector)?.textContent.match(/\d{4}/g) || [];
    return Number(years.at(-1) || 0);
  };
  const newestFirst = (items, selector) =>
    items.sort((first, second) => latestYear(second, selector) - latestYear(first, selector));
  const divider = grid.querySelector(":scope > .work-project-divider");
  const mainProjects = newestFirst(
    Array.from(grid.querySelectorAll(":scope > a.main-project")),
    ".project-date"
  );
  const smallProjects = newestFirst(
    Array.from(grid.querySelectorAll(":scope > a.small-project")),
    ".project-date"
  );
  const indexDivider = indexBody.querySelector(":scope > .work-index-divider");
  const indexRows = Array.from(indexBody.querySelectorAll(":scope > tr[data-tags]"));
  const mainRows = newestFirst(
    indexRows.filter((row) => row.dataset.projectGroup === "main"),
    "td:first-child"
  );
  const smallRows = newestFirst(
    indexRows.filter((row) => row.dataset.projectGroup !== "main"),
    "td:first-child"
  );

  if (divider) grid.append(...mainProjects, divider, ...smallProjects);
  if (indexDivider) indexBody.append(...mainRows, indexDivider, ...smallRows);
}

function initializeProjectBreadcrumb() {
  const selectedFilter = new URLSearchParams(window.location.search).get("filter");
  const filterLabels = {
    "art-print": "Art Print",
    "moving-image": "Moving Image",
    publication: "Publication",
    "3d": "3D",
    coding: "Coding",
    identity: "Identity",
    photography: "Photography"
  };
  const filterCrumb = document.querySelector(".project-breadcrumb-filter");
  const filterLink = filterCrumb?.querySelector("a");

  if (!filterCrumb || !filterLink) return;
  if (!selectedFilter || !filterLabels[selectedFilter]) {
    filterCrumb.hidden = true;
    filterLink.textContent = "";
    filterLink.href = siteUrl("/work.html");
    return;
  }

  filterLink.textContent = filterLabels[selectedFilter];
  filterLink.href = siteUrl(`/work.html?filter=${encodeURIComponent(selectedFilter)}`);
  filterCrumb.hidden = false;
}

function initializeGalleryOrderToggle(toggle, gallery) {
  let isReversed = false;

  toggle.addEventListener("click", () => {
    gallery.replaceChildren(...Array.from(gallery.children).reverse());
    isReversed = !isReversed;
    toggle.textContent = isReversed ? "↓" : "↑";
    toggle.setAttribute("aria-pressed", String(isReversed));
  });
}

function initializeMiscAsciiLoading() {
  if (
    !document.body.classList.contains("plain-misc-page") ||
    document.documentElement.dataset.miscAsciiLoadingInitialized ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;

  document.documentElement.dataset.miscAsciiLoadingInitialized = "true";
  const ramp = "@#%8&0N9A65I?<>+=/:;.- ";

  document.querySelectorAll(".misc-gallery img").forEach((image) => {
    const frame = document.createElement("div");
    frame.className = "misc-ascii-frame";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    image.before(frame);
    frame.append(image, canvas);

    const seed = Array.from(image.currentSrc || image.src)
      .reduce((total, character) => total + character.charCodeAt(0), 0);

    function drawAscii(loadedImage) {
      const width = frame.clientWidth || 150;
      const height = frame.clientHeight || 200;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const cellWidth = 8;
      const cellHeight = 9;
      const columns = Math.max(1, Math.ceil(width / cellWidth));
      const rows = Math.max(1, Math.ceil(height / cellHeight));

      canvas.width = Math.ceil(width * pixelRatio);
      canvas.height = Math.ceil(height * pixelRatio);
      const context = canvas.getContext("2d", { willReadFrequently: Boolean(loadedImage) });
      if (!context) return false;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.fillStyle = "#f3f2ee";
      context.fillRect(0, 0, width, height);
      context.font = "8px monospace";
      context.textBaseline = "top";
      context.fillStyle = "#171717";

      let pixels;
      if (loadedImage) {
        const sample = document.createElement("canvas");
        sample.width = columns;
        sample.height = rows;
        const sampleContext = sample.getContext("2d", { willReadFrequently: true });
        if (!sampleContext) return false;

        const scale = Math.max(columns / loadedImage.naturalWidth, rows / loadedImage.naturalHeight);
        const sourceWidth = columns / scale;
        const sourceHeight = rows / scale;
        sampleContext.drawImage(
          loadedImage,
          (loadedImage.naturalWidth - sourceWidth) / 2,
          (loadedImage.naturalHeight - sourceHeight) / 2,
          sourceWidth,
          sourceHeight,
          0,
          0,
          columns,
          rows
        );
        pixels = sampleContext.getImageData(0, 0, columns, rows).data;
      }

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          let luminance;
          if (pixels) {
            const offset = (row * columns + column) * 4;
            const alpha = pixels[offset + 3] / 255;
            luminance = (
              pixels[offset] * 0.299 +
              pixels[offset + 1] * 0.587 +
              pixels[offset + 2] * 0.114
            ) * alpha + 243 * (1 - alpha);
          } else {
            luminance = (column * 73 + row * 151 + seed * 31 + column * row * 17) % 256;
          }

          const index = Math.min(ramp.length - 1, Math.floor((luminance / 256) * ramp.length));
          context.fillText(ramp[index], column * cellWidth, row * cellHeight);
        }
      }

      return true;
    }

    function showImage() {
      if (!image.naturalWidth) {
        frame.classList.add("is-error");
        return;
      }
      if (!drawAscii(image)) {
        frame.classList.add("is-ready");
        return;
      }
      window.setTimeout(() => frame.classList.add("is-ready"), 140);
    }

    if (!drawAscii()) {
      frame.classList.add("is-error");
      return;
    }

    image.addEventListener("load", showImage, { once: true });
    image.addEventListener("error", () => frame.classList.add("is-error"), { once: true });
    if (image.complete) showImage();
  });
}

function initializePageMotion() {
  if (!document.body.classList.contains("plain-misc-page")) {
    initializeAsciiEffect();
  }

  const enteringElements = document.querySelectorAll(
    ".big-letters h1, .projects > a, #projects .project-image-link, .work-project-grid > a, .work-page > h1, .misc-section, .work-view-toggle, .work-filters, .work-index, .about-title, .about-text, .header .project-info, .header .image-wrapper"
  );

  enteringElements.forEach((element, index) => {
    element.style.setProperty("--entry-delay", `${Math.min(index, 8) * 65}ms`);
    element.classList.add("page-enter");
  });
}

function initializeAsciiEffect() {
  if (
    document.querySelector(".ascii-effect") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;

  const effect = document.createElement("canvas");
  effect.className = "ascii-effect";
  effect.setAttribute("aria-hidden", "true");
  document.body.append(effect);
  const context = effect.getContext("2d");
  if (!context) {
    effect.remove();
    return;
  }

  function drawCharacters() {
    const fontSize = Math.max(8, Math.min(13, window.innerWidth * 0.009));
    const columns = Math.min(260, Math.ceil(window.innerWidth / (fontSize * 0.62)));
    const rows = Math.min(120, Math.ceil(window.innerHeight / (fontSize * 1.35)));
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const characters = "01{}[]<>/\\|=+*:. ";
    const characterWidth = fontSize * 0.62;
    const lineHeight = fontSize * 1.35;

    effect.width = Math.ceil(window.innerWidth * pixelRatio);
    effect.height = Math.ceil(window.innerHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    context.font = `${fontSize}px monospace`;
    context.fillStyle = "rgba(255, 89, 0, 0.8)";
    context.textBaseline = "top";

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const character = characters[Math.floor(Math.random() * characters.length)];
        context.fillText(character, column * characterWidth, row * lineHeight);
      }
    }
  }

  drawCharacters();
  window.addEventListener("resize", drawCharacters, { passive: true });
}

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  ) return;

  const link = event.target.closest("a[href]");
  if (!link || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
  if (link.matches(
    '.work-project-grid > a.small-project, #projects .project-image-link[data-project-type="small"]'
  )) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;
  if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  event.preventDefault();
  const root = document.documentElement;
  if (root.classList.contains("is-leaving")) return;

  root.classList.remove("is-history-restored");
  root.classList.add("is-leaving");
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => root.classList.add("is-leaving-active"));
  });
  window.setTimeout(() => window.location.assign(destination.href), 500);
});

window.addEventListener("pageshow", (event) => {
  const navigationType = performance.getEntriesByType("navigation")[0]?.type;
  if (!event.persisted && navigationType !== "back_forward") return;

  const root = document.documentElement;
  root.classList.remove("is-leaving", "is-leaving-active");
  root.classList.add("is-history-restored");
});

function initializeRandomImageColour() {
  if (document.documentElement.dataset.randomImageColourInitialized) return;
  document.documentElement.dataset.randomImageColourInitialized = "true";
  if (document.querySelector(".big-letters")) return;

  const imageWrappers = Array.from(document.querySelectorAll(".projects .image-wrapper"));
  if (imageWrappers.length === 0) return;

  const visibleWrappers = new Set();
  const visibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0) {
        visibleWrappers.add(entry.target);
      } else {
        visibleWrappers.delete(entry.target);
      }
    });
  });
  imageWrappers.forEach((wrapper) => visibilityObserver.observe(wrapper));

  let activeWrappers = [];
  let hoveringImage = false;
  const animationTimeouts = [];
  let nextImageTimeout;

  function clearAnimation() {
    animationTimeouts.forEach(window.clearTimeout);
    animationTimeouts.length = 0;
    window.clearTimeout(nextImageTimeout);
    imageWrappers.forEach((wrapper) => wrapper.classList.remove("is-random-colour"));
    activeWrappers = [];
  }

  function showRandomImage() {
    if (hoveringImage || document.hidden) return;

    const candidates = Array.from(visibleWrappers).filter((wrapper) => !activeWrappers.includes(wrapper));
    if (candidates.length === 0) {
      nextImageTimeout = window.setTimeout(showRandomImage, 500);
      return;
    }

    activeWrappers = [];
    for (let count = Math.min(3, candidates.length); count > 0; count--) {
      const index = Math.floor(Math.random() * candidates.length);
      const [wrapper] = candidates.splice(index, 1);
      activeWrappers.push(wrapper);
    }

    const revealDelay = 500;
    const colourDuration = 1000;
    activeWrappers.forEach((wrapper, index) => {
      const startDelay = index * revealDelay;
      animationTimeouts.push(window.setTimeout(() => {
        wrapper.classList.add("is-random-colour");
      }, startDelay));
      animationTimeouts.push(window.setTimeout(() => {
        wrapper.classList.remove("is-random-colour");
        if (index === activeWrappers.length - 1) {
          activeWrappers = [];
          animationTimeouts.length = 0;
          nextImageTimeout = window.setTimeout(showRandomImage, 300);
        }
      }, startDelay + colourDuration));
    });
  }

  imageWrappers.forEach((wrapper) => {
    wrapper.addEventListener("pointerenter", () => {
      hoveringImage = true;
      clearAnimation();
    });
    wrapper.addEventListener("pointerleave", () => {
      hoveringImage = false;
      nextImageTimeout = window.setTimeout(showRandomImage, 300);
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearAnimation();
    } else if (!hoveringImage) {
      nextImageTimeout = window.setTimeout(showRandomImage, 300);
    }
  });

  nextImageTimeout = window.setTimeout(showRandomImage, 400);
}

function updateScrollEffects() {
  if (window.scrollY > 20) {
    document.documentElement.classList.add("navigation-visible");
  }

  const workTitle = document.querySelector(".big-letters h1");
  if (workTitle) {
    if (!workTitle.dataset.staggered) {
      const titleText = workTitle.textContent.trim();
      workTitle.setAttribute("aria-label", titleText);
      workTitle.replaceChildren(...Array.from(titleText, (character) => {
        const letter = document.createElement("span");
        letter.setAttribute("aria-hidden", "true");
        letter.textContent = character === " " ? "\u00a0" : character;
        return letter;
      }));
      workTitle.dataset.staggered = "true";
    }

    const letters = Array.from(workTitle.children);
    if (!workTitle.dataset.magneticLettersInitialized) {
      workTitle.dataset.magneticLettersInitialized = "true";
      let pointerX = 0;
      let pointerY = 0;
      let magnetFrame = 0;

      const resetMagnets = () => {
        if (magnetFrame) window.cancelAnimationFrame(magnetFrame);
        magnetFrame = 0;
        letters.forEach((letter) => letter.style.setProperty("--magnet-x", "0px"));
      };

      document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        pointerX = event.clientX;
        pointerY = event.clientY;

        const triggerPadding = 120;
        const isNearLetters = letters.some((letter) => {
          const bounds = letter.getBoundingClientRect();
          return (
            pointerX >= bounds.left - triggerPadding &&
            pointerX <= bounds.right + triggerPadding &&
            pointerY >= bounds.top - triggerPadding &&
            pointerY <= bounds.bottom + triggerPadding
          );
        });
        if (!isNearLetters) {
          resetMagnets();
          return;
        }
        if (magnetFrame) return;

        magnetFrame = window.requestAnimationFrame(() => {
          magnetFrame = 0;
          letters.forEach((letter) => {
            const bounds = letter.getBoundingClientRect();
            const currentOffset = Number.parseFloat(getComputedStyle(letter).translate) || 0;
            const distanceX = bounds.left + bounds.width / 2 - currentOffset - pointerX;
            const distanceY = bounds.top + bounds.height / 2 - pointerY;
            const distance = Math.hypot(distanceX, distanceY);
            const influence = Math.max(0, 1 - distance / 220);
            const displacement = Math.sign(distanceX) * 42 * influence ** 2;
            letter.style.setProperty("--magnet-x", `${displacement}px`);
          });
        });
      });

      document.addEventListener("pointerleave", resetMagnets);
      window.addEventListener("blur", resetMagnets);
    }

    const titleTop = workTitle.getBoundingClientRect().top + window.scrollY;
    const titleLeft = workTitle.parentElement.getBoundingClientRect().left + workTitle.offsetLeft;
    const titleWidth = workTitle.offsetWidth;
    const navigationHeight = document.querySelector(".navigation")?.offsetHeight ?? 0;
    const scrollDistance = Math.max(1, titleTop - navigationHeight);
    const movementStart = 200;
    const progress = Math.min(1, Math.max(0, (window.scrollY - movementStart) / (scrollDistance - movementStart)));
    const projectTitle = document.querySelector("#projects .image-gallery .image-wrapper");
    const imageGallery = document.querySelector(".projects .image-gallery");

    if (projectTitle && imageGallery) {
      const startOffset = projectTitle.getBoundingClientRect().left - titleLeft;
      const endOffset = imageGallery.getBoundingClientRect().right - titleWidth - titleLeft;
      const travelDistance = endOffset - startOffset;
      const staggerDelay = 0.045;
      const lastLetterDelay = staggerDelay * (letters.length - 1);

      letters.forEach((letter, index) => {
        const delay = staggerDelay * (letters.length - index - 1);
        const letterProgress = Math.min(
          1,
          Math.max(0, (progress - delay) / (1 - lastLetterDelay))
        );
        const offset = startOffset + travelDistance * letterProgress;
        letter.style.transform = `translateX(${offset}px)`;
      });
    }
  }
}

let projectRowsFrame;
function updateProjectRows() {
  if (projectRowsFrame) return;

  projectRowsFrame = window.requestAnimationFrame(() => {
    projectRowsFrame = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.querySelectorAll(".projects .project .image-gallery").forEach((gallery, index) => {
      if (!gallery.closest("#projects") && window.matchMedia("(max-width: 700px)").matches) return;

      const bounds = gallery.getBoundingClientRect();
      const travelDistance = window.innerHeight + bounds.height;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / travelDistance));
      const directionProgress = index % 2 === 0 ? progress : 1 - progress;
      const maxScroll = gallery.scrollWidth - gallery.clientWidth;

      gallery.scrollLeft = maxScroll * directionProgress;
    });
  });
}

function initializeProjectHorizontalScroll() {
  const root = document.documentElement;
  if (
    root.dataset.projectHorizontalScrollInitialized ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) return;
  root.dataset.projectHorizontalScrollInitialized = "true";

  const sections = Array.from(document.querySelectorAll(".project-horizontal-scroll"));
  if (sections.length === 0) return;

  const scenes = sections.map((section) => {
    const sticky = section.querySelector(".project-horizontal-sticky");
    const gallery = section.querySelector(".project-editorial-gallery .image-gallery");

    section.classList.add("is-horizontal-scroll-ready");

    return { section, sticky, gallery, distance: 0, topOffset: 0 };
  });

  let animationFrame;

  function updateScroll() {
    animationFrame = undefined;

    scenes.forEach((scene) => {
      const sectionTop = scene.section.getBoundingClientRect().top + window.scrollY;
      const start = sectionTop - scene.topOffset;
      const scrollRange = scene.distance + scene.topOffset;
      const progress = scrollRange > 0
        ? Math.min(1, Math.max(0, (window.scrollY - start) / scrollRange))
        : 0;

      scene.gallery.scrollLeft = scene.distance * progress;
    });
  }

  function scheduleScrollUpdate() {
    if (animationFrame === undefined) {
      animationFrame = window.requestAnimationFrame(updateScroll);
    }
  }

  function measureScenes() {
    scenes.forEach((scene) => {
      const navigationHeight = document.querySelector(".navigation")?.offsetHeight ?? 0;
      scene.topOffset = navigationHeight + 16;
      const stickyHeight = Math.max(1, window.innerHeight - scene.topOffset);
      scene.sticky.style.top = `${scene.topOffset}px`;
      scene.sticky.style.height = `${stickyHeight}px`;
      scene.distance = Math.max(0, scene.gallery.scrollWidth - scene.gallery.clientWidth);
      scene.section.style.height = `${stickyHeight + scene.distance}px`;
    });

    scheduleScrollUpdate();
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", measureScenes);
  measureScenes();
  scenes.forEach((scene) => {
    scene.gallery.querySelectorAll("img").forEach((image) => {
      if (!image.complete) image.addEventListener("load", measureScenes, { once: true });
    });
  });
  document.fonts?.ready.then(measureScenes);
}

function initializeAutoplayVideos() {
  const videos = document.querySelectorAll("video[data-autoplay-video][data-video-src]");
  if (videos.length === 0) return;

  function playVideo(video) {
    if (!video.src) {
      video.src = video.dataset.videoSrc;
      video.load();
    }

    video.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Could not autoplay project video:", error);
      }
    });
  }

  if (!("IntersectionObserver" in window)) {
    videos.forEach(playVideo);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        playVideo(target);
      } else {
        target.pause();
      }
    });
  }, { rootMargin: "100px 0px" });

  videos.forEach((video) => observer.observe(video));
}

function addContactFooter() {
  const isAboutPage = document.body.classList.contains("about-page");
  const isHomePage = Boolean(document.querySelector(".big-letters"));
  if (!isAboutPage && !isHomePage) return;
  if (document.querySelector(".site-footer")) return;

  const footer = document.createElement("footer");
  footer.className = isAboutPage ? "site-footer site-footer--about" : "site-footer";
  footer.innerHTML = `
    ${isAboutPage ? '<h2 class="site-footer__heading">Contact Details</h2>' : ""}
    <div class="site-footer__content">
      <p>Email: <a href="mailto:olliec4122@gmail.com">olliec4122@gmail.com</a></p>
      <p>Phone: <a href="tel:+447399444653">+44 7399 444 653</a></p>
      <p>Instagram: <a href="https://www.instagram.com/skratc06/" target="_blank" rel="noreferrer">@skratc06</a></p>
      <p>YouTube: <a href="https://www.youtube.com/@skratc06" target="_blank" rel="noreferrer">@skratc06</a></p>
    </div>
  `;

  document.body.appendChild(footer);
}

window.addEventListener("scroll", updateScrollEffects, { passive: true });
window.addEventListener("resize", updateScrollEffects);
window.addEventListener("scroll", updateProjectRows, { passive: true });
window.addEventListener("resize", updateProjectRows);
document.addEventListener("DOMContentLoaded", updateScrollEffects);
updateScrollEffects();

document.addEventListener("DOMContentLoaded", () => {
  addContactFooter();

  const cursor = document.querySelector(".custom-cursor");

  if (cursor) {
    document.documentElement.append(cursor);
    document.documentElement.classList.add("custom-cursor-enabled");

    document.addEventListener("pointermove", (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.style.visibility = "visible";
    });

    document.addEventListener("pointerleave", () => {
      cursor.style.visibility = "hidden";
      cursor.classList.remove("custom-cursor--link");
    });

    document.addEventListener("pointerover", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        cursor.classList.add("custom-cursor--link");
      }
    });

    document.addEventListener("pointerout", (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a") &&
        !(event.relatedTarget instanceof Element && event.relatedTarget.closest("a"))
      ) {
        cursor.classList.remove("custom-cursor--link");
      }
    });
  }
});

if (document.readyState !== "loading") {
  addContactFooter();
}

    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;

      const smallProjectLink = event.target.closest(".work-project-grid > a.small-project");
      const homepageSmallProjectLink = event.target.closest(
        '#projects .project-image-link[data-project-type="small"]'
      );
      const clickedSmallProjectLink = smallProjectLink || homepageSmallProjectLink;
      const imageWrapper = event.target.closest(".image-gallery .image-wrapper") ||
        clickedSmallProjectLink?.querySelector(".image-gallery .image-wrapper");
      if (!imageWrapper) return;
      const defaultImage = imageWrapper.querySelector(".img-default");
      const colourImage = imageWrapper.querySelector(".img-hover");
      if (!defaultImage || !colourImage) {
        const previewVideo = imageWrapper.querySelector("video[data-video-src]");
        if (
          !clickedSmallProjectLink ||
          !previewVideo ||
          new URL(clickedSmallProjectLink.href, window.location.href).origin !== window.location.origin
        ) return;

        event.preventDefault();
        event.stopPropagation();

        const dialog = document.createElement("dialog");
        dialog.className = "image-gallery-dialog";
        const closeButton = document.createElement("button");
        closeButton.className = "image-gallery-close";
        closeButton.type = "button";
        closeButton.setAttribute("aria-label", "Close video");
        closeButton.textContent = "×";

        const video = document.createElement("video");
        video.className = "image-gallery-dialog-video";
        video.controls = true;
        video.autoplay = true;
        video.muted = false;
        video.loop = true;
        video.playsInline = true;
        video.src = previewVideo.dataset.videoSrc;
        video.setAttribute(
          "aria-label",
          previewVideo.getAttribute("aria-label") ||
            smallProjectLink.querySelector(".project-title")?.textContent.trim() ||
            "Project video"
        );

        const content = document.createElement("div");
        content.className = "image-gallery-dialog-content";
        content.append(video);
        dialog.append(closeButton, content);
        document.body.append(dialog);
        closeButton.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (dialogEvent) => {
          if (dialogEvent.target === dialog) dialog.close();
        });
        dialog.addEventListener("close", () => dialog.remove());
        dialog.showModal();
        video.play().catch((error) => {
          if (error.name !== "AbortError") {
            console.error("Could not play project video:", error);
          }
        });
        return;
      }
      const homepageProjectLink = imageWrapper.closest("#projects .project-image-link");
      if (
        (homepageProjectLink && homepageProjectLink.dataset.projectType !== "small") ||
        imageWrapper.closest('a.main-project[href], .projects > a[href^="project"]')
      ) return;

      event.preventDefault();
      event.stopPropagation();

      const images = homepageSmallProjectLink
        ? Array.from(document.querySelectorAll("#projects .image-wrapper"))
          .filter((wrapper, index, wrappers) => {
            if (wrapper.dataset.projectId !== homepageSmallProjectLink.dataset.projectId) return false;
            return wrappers.findIndex(
              (candidate) =>
                candidate.dataset.projectId === wrapper.dataset.projectId &&
                candidate.dataset.projectItemId === wrapper.dataset.projectItemId
            ) === index;
          })
        : Array.from(imageWrapper.closest(".image-gallery").querySelectorAll(".image-wrapper"));
      const dialog = document.createElement("dialog");
      dialog.className = "image-gallery-dialog";

      const closeButton = document.createElement("button");
      closeButton.className = "image-gallery-close";
      closeButton.type = "button";
      closeButton.setAttribute("aria-label", "Close gallery");
      closeButton.textContent = "×";

      const mainView = document.createElement("div");
      mainView.className = "image-gallery-main";

      const mainImage = document.createElement("img");
      mainView.append(mainImage);

      const thumbnails = document.createElement("div");
      thumbnails.className = "image-gallery-thumbnails";
      thumbnails.setAttribute("aria-label", "Gallery images");

      function showImage(wrapper, selectedButton) {
        const defaultImage = wrapper.querySelector(".img-default");
        const colourImage = wrapper.querySelector(".img-hover");

        mainImage.src = colourImage.src;
        mainImage.alt = defaultImage.alt;
        thumbnails.querySelectorAll("button").forEach((button) => {
          button.setAttribute("aria-current", String(button === selectedButton));
        });
        selectedButton.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      }

      let initialButton;
      images.forEach((wrapper) => {
        const defaultImage = wrapper.querySelector(".img-default");
        const colourImage = wrapper.querySelector(".img-hover");
        const thumbnail = document.createElement("button");
        thumbnail.className = "image-gallery-thumbnail";
        thumbnail.type = "button";
        thumbnail.setAttribute("aria-label", defaultImage.alt);

        const thumbnailImage = colourImage.cloneNode();
        thumbnailImage.alt = defaultImage.alt;
        thumbnail.append(thumbnailImage);
        thumbnail.addEventListener("click", () => showImage(wrapper, thumbnail));
        thumbnail.addEventListener("pointerenter", () => showImage(wrapper, thumbnail));
        thumbnails.append(thumbnail);

        if (wrapper === imageWrapper) initialButton = thumbnail;
      });

      const content = document.createElement("div");
      content.className = "image-gallery-dialog-content";
      content.append(mainView, thumbnails);
      dialog.append(closeButton, content);
      document.body.append(dialog);

      closeButton.addEventListener("click", () => dialog.close());
      dialog.addEventListener("keydown", (dialogEvent) => {
        if (dialogEvent.key !== "ArrowLeft" && dialogEvent.key !== "ArrowRight") return;

        dialogEvent.preventDefault();
        const selectedIndex = images.findIndex(
          (_, index) => thumbnails.children[index].getAttribute("aria-current") === "true"
        );
        const direction = dialogEvent.key === "ArrowRight" ? 1 : -1;
        const nextIndex = (selectedIndex + direction + images.length) % images.length;
        showImage(images[nextIndex], thumbnails.children[nextIndex]);
      });
      dialog.addEventListener("click", (dialogEvent) => {
        if (!(dialogEvent.target instanceof Element)) return;
        if (dialogEvent.target.closest(".image-gallery-close, .image-gallery-thumbnail, .image-gallery-main")) return;
        if (dialogEvent.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => dialog.remove());

      showImage(imageWrapper, initialButton);
      dialog.showModal();
    });
