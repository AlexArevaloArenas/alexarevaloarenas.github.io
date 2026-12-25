(() => {
  const dataElement = document.getElementById("portfolio-variations-data");
  if (!dataElement) {
    return;
  }

  const variations = JSON.parse(dataElement.textContent);
  const variationKey = new URLSearchParams(window.location.search).get("portfolio");
  if (!variationKey) {
    return;
  }

  const variation = variations[variationKey];
  if (!variation) {
    console.error(`Unknown portfolio variation: "${variationKey}".`);
    return;
  }
  if (
    typeof variation.role !== "string" ||
    typeof variation.about !== "string" ||
    typeof variation.resume !== "string" ||
    !Array.isArray(variation.selected_projects)
  ) {
    console.error(`Portfolio variation "${variationKey}" is missing role, about, resume, or selected_projects.`);
    return;
  }

  document.body.dataset.portfolioVariation = variationKey;
  const resumeLink = document.querySelector("[data-portfolio-resume]");
  if (resumeLink) {
    const resumePath = variation.resume.startsWith("/") ? variation.resume : `/${variation.resume}`;
    const baseurl = dataElement.dataset.baseurl.replace(/\/$/, "");
    resumeLink.setAttribute("href", `${baseurl}${resumePath}`);
  }

  document.querySelectorAll("[data-portfolio-role]").forEach((element) => {
    element.textContent = variation.role;
  });
  document.querySelectorAll("[data-portfolio-about]").forEach((element) => {
    element.textContent = variation.about;
  });

  function reorderCards(container, orderedSlugs, limit, currentSlug) {
    if (!container) {
      return;
    }

    const cards = new Map(
      Array.from(container.querySelectorAll("[data-project-slug]")).map((card) => [
        card.dataset.projectSlug,
        card,
      ]),
    );
    const visibleCards = [];
    const seenSlugs = new Set();

    orderedSlugs.forEach((slug) => {
      if (slug === currentSlug || seenSlugs.has(slug) || (limit && visibleCards.length >= limit)) {
        return;
      }

      const card = cards.get(slug);
      if (!card) {
        console.error(`Portfolio variation "${variationKey}" references unknown project "${slug}".`);
        return;
      }

      seenSlugs.add(slug);
      card.hidden = false;
      visibleCards.push(card);
    });

    cards.forEach((card, slug) => {
      if (!seenSlugs.has(slug)) {
        card.hidden = true;
      }
    });

    container.replaceChildren(...visibleCards);
  }

  const featuredContainer = document.querySelector("[data-featured-project-list]");
  reorderCards(featuredContainer, variation.selected_projects);

  const otherProjectsSection = document.querySelector("[data-other-projects]");
  if (otherProjectsSection) {
    const otherProjectsContainer = otherProjectsSection.querySelector(".project-container");
    const currentSlug = otherProjectsSection.dataset.currentProject;
    const limit = Number(otherProjectsSection.dataset.projectLimit);
    const cards = Array.from(otherProjectsContainer.querySelectorAll("[data-project-slug]"));
    const recentSlugs = cards
      .slice()
      .sort((left, right) => Number(right.dataset.projectYear) - Number(left.dataset.projectYear))
      .map((card) => card.dataset.projectSlug);

    if (!Number.isInteger(limit) || limit < 0) {
      console.error("The other_projects_count setting must be a non-negative integer.");
    } else {
      reorderCards(
        otherProjectsContainer,
        variation.selected_projects.concat(recentSlugs),
        limit,
        currentSlug,
      );
    }
  }

  document.querySelectorAll("a[href]").forEach((anchor) => {
    if (anchor.hasAttribute("download")) {
      return;
    }

    const url = new URL(anchor.getAttribute("href"), window.location.href);
    if (url.origin !== window.location.origin) {
      return;
    }

    url.searchParams.set("portfolio", variationKey);
    anchor.setAttribute("href", `${url.pathname}${url.search}${url.hash}`);
  });
})();
