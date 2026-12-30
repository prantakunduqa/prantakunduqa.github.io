window.Portfolio = window.Portfolio || {};

window.Portfolio.blog = (function () {
  const PAGE_SIZE = 5;
  const LOAD_DELAY_MS = 320;

  const TOPICS = [
    { id: "all", label: "All" },
    { id: "ai", label: "AI & Agentic QA" },
    { id: "automation", label: "Automation" },
    { id: "strategy", label: "QA Strategy" },
    { id: "api", label: "API & Bugs" }
  ];

  let listEl;
  let topicsEl;
  let footerEl;
  let countEl;
  let searchInput;
  let sortedPosts = [];
  let visibleCount = PAGE_SIZE;
  let currentQuery = "";
  let currentTopic = "all";
  let isLoadingMore = false;
  let loadTimerId = null;

  function sortNewestFirst(posts) {
    return [...posts].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function detectTopic(post) {
    const text = `${post.title} ${post.desc}`.toLowerCase();
    if (/\b(ai|agentic|llm|mcp|claude|chatgpt|prompt|generative)\b/.test(text)) return "ai";
    if (/\b(playwright|selenium|cypress|appium|webdriver|automation|framework|ci\/cd|github actions)\b/.test(text)) return "automation";
    if (/\b(api|contract|race condition|concurrency|bug|flaky|status code|rest|postman)\b/.test(text)) return "api";
    return "strategy";
  }

  function detectPublication(url) {
    const u = String(url || "").toLowerCase();
    if (u.includes("towards-artificial-intelligence")) return "Towards AI";
    if (u.includes("javascript-in-plain-english")) return "JS in Plain English";
    if (u.includes("python-in-plain-english")) return "Python in Plain English";
    if (u.includes("levelup.gitconnected")) return "Level Up Coding";
    if (u.includes("betterprogramming")) return "Better Programming";
    return "Medium";
  }

  function getTopicLabel(topicId) {
    const found = TOPICS.find(t => t.id === topicId);
    return found ? found.label : "QA Strategy";
  }

  function enrichPosts(posts) {
    return sortNewestFirst(posts).map(post => ({
      ...post,
      topic: detectTopic(post),
      publication: detectPublication(post.url)
    }));
  }

  function getFilteredPosts() {
    const normalized = currentQuery.trim().toLowerCase();
    return sortedPosts.filter(post => {
      const matchesTopic = currentTopic === "all" || post.topic === currentTopic;
      const matchesQuery =
        !normalized ||
        post.title.toLowerCase().includes(normalized) ||
        post.desc.toLowerCase().includes(normalized) ||
        post.publication.toLowerCase().includes(normalized);
      return matchesTopic && matchesQuery;
    });
  }

  function renderTopics() {
    if (!topicsEl) return;
    const { el } = window.Portfolio.utils;

    const buttons = TOPICS.map(topic => {
      const count =
        topic.id === "all"
          ? sortedPosts.length
          : sortedPosts.filter(p => p.topic === topic.id).length;

      if (topic.id !== "all" && count === 0) return null;

      const isActive = currentTopic === topic.id;
      const btn = el(
        "button",
        {
          type: "button",
          className: isActive ? "blog-topic-btn active" : "blog-topic-btn",
          "aria-pressed": String(isActive)
        },
        [
          el("span", { text: topic.label }),
          el("span", { className: "blog-topic-count", text: String(count) })
        ]
      );

      btn.addEventListener("click", () => {
        if (loadTimerId !== null) {
          window.clearTimeout(loadTimerId);
          loadTimerId = null;
        }
        isLoadingMore = false;
        currentTopic = topic.id;
        visibleCount = PAGE_SIZE;
        renderTopics();
        render(0);
      });

      return btn;
    }).filter(Boolean);

    topicsEl.replaceChildren(...buttons);
  }

  function buildFeaturedCard(post) {
    const { el, formatDate, getSafeUrl } = window.Portfolio.utils;

    return el(
      "a",
      {
        className: "blog-featured-card blog-item-enter",
        href: getSafeUrl(post.url),
        target: "_blank",
        rel: "noopener noreferrer"
      },
      [
        el("div", { className: "blog-featured-top" }, [
          el("div", { className: "blog-card-badges" }, [
            el("span", { className: "blog-latest-pill", text: "Latest" }),
            el("span", { className: "blog-topic-tag", text: getTopicLabel(post.topic) })
          ]),
          el("span", { className: "blog-pub-pill", text: `${post.publication} ↗` })
        ]),
        el("h3", { className: "blog-featured-title", text: post.title }),
        el("p", { className: "blog-featured-desc", text: post.desc }),
        el("div", { className: "blog-featured-foot" }, [
          el("span", {
            className: "blog-meta-text",
            text: `${formatDate(post.date)} · ${post.read}`
          }),
          el("span", { className: "blog-read-cta" }, [
            el("span", { text: "Read article" }),
            el("span", { className: "blog-read-arrow", "aria-hidden": "true", text: "→" })
          ])
        ])
      ]
    );
  }

  function buildEditorialRow(post, index, animateFrom) {
    const { el, formatDate, getSafeUrl } = window.Portfolio.utils;
    const isAnimated = index >= animateFrom;
    const delayMs = isAnimated ? Math.min((index - animateFrom) * 40, 200) : 0;

    const row = el(
      "a",
      {
        className: isAnimated ? "blog-row blog-item-enter" : "blog-row",
        href: getSafeUrl(post.url),
        target: "_blank",
        rel: "noopener noreferrer"
      },
      [
        el("div", {
          className: "blog-row-index",
          "aria-hidden": "true",
          text: String(index + 1).padStart(2, "0")
        }),
        el("div", { className: "blog-row-body" }, [
          el("div", { className: "blog-row-meta" }, [
            el("span", { className: "blog-topic-tag", text: getTopicLabel(post.topic) }),
            el("span", { className: "blog-meta-sep", "aria-hidden": "true", text: "·" }),
            el("span", { className: "blog-meta-text", text: formatDate(post.date) }),
            el("span", { className: "blog-meta-sep", "aria-hidden": "true", text: "·" }),
            el("span", { className: "blog-meta-text", text: post.read })
          ]),
          el("h3", { className: "blog-row-title", text: post.title }),
          el("p", { className: "blog-row-desc", text: post.desc }),
          el("div", { className: "blog-row-foot" }, [
            el("span", { className: "blog-row-pub", text: post.publication })
          ])
        ]),
        el("span", { className: "blog-row-arrow", "aria-hidden": "true", text: "↗" })
      ]
    );

    if (isAnimated) {
      row.style.setProperty("--blog-delay", `${delayMs}ms`);
    }

    return row;
  }

  function renderFooter(total, shown) {
    if (!footerEl) return;
    const { el } = window.Portfolio.utils;

    if (total <= PAGE_SIZE) {
      footerEl.hidden = true;
      footerEl.replaceChildren();
      return;
    }

    footerEl.hidden = false;
    const remaining = Math.max(0, total - shown);
    const nextBatch = Math.min(PAGE_SIZE, remaining);
    const progressPct = Math.min(100, Math.round((shown / total) * 100));

    const track = el("div", { className: "blog-progress-track", "aria-hidden": "true" });
    const fill = el("div", { className: "blog-progress-fill" });
    fill.style.width = `${progressPct}%`;
    track.appendChild(fill);

    const status = el("div", { className: "blog-progress-text" }, [
      el("span", { text: "Showing " }),
      el("strong", { text: String(shown) }),
      el("span", { text: " of " }),
      el("strong", { text: String(total) }),
      el("span", { text: currentQuery.trim() || currentTopic !== "all" ? " matching articles" : " articles" })
    ]);

    const actions = el("div", { className: "blog-footer-actions" });

    if (remaining > 0) {
      const loadBtn = el("button", {
        type: "button",
        className: isLoadingMore ? "blog-load-btn is-loading" : "blog-load-btn"
      });
      loadBtn.disabled = isLoadingMore;

      if (isLoadingMore) {
        loadBtn.appendChild(el("span", { className: "blog-spinner", "aria-hidden": "true" }));
        loadBtn.appendChild(el("span", { text: "Loading articles..." }));
      } else {
        loadBtn.appendChild(el("span", { text: `Load ${nextBatch} more` }));
        loadBtn.appendChild(el("span", { className: "blog-load-count", text: `+${remaining}` }));
      }

      loadBtn.addEventListener("click", () => {
        if (isLoadingMore) return;
        isLoadingMore = true;
        renderFooter(total, shown);

        if (loadTimerId !== null) window.clearTimeout(loadTimerId);
        loadTimerId = window.setTimeout(() => {
          loadTimerId = null;
          isLoadingMore = false;
          const prevShown = visibleCount;
          visibleCount = Math.min(total, visibleCount + PAGE_SIZE);
          render(prevShown);
        }, LOAD_DELAY_MS);
      });

      const showAllBtn = el("button", {
        type: "button",
        className: "blog-ghost-btn",
        text: "Show all"
      });
      showAllBtn.disabled = isLoadingMore;
      showAllBtn.addEventListener("click", () => {
        if (isLoadingMore) return;
        const prevShown = visibleCount;
        visibleCount = total;
        render(prevShown);
      });

      actions.appendChild(loadBtn);
      actions.appendChild(showAllBtn);
    } else {
      const collapseBtn = el("button", {
        type: "button",
        className: "blog-ghost-btn",
        text: `Show latest ${PAGE_SIZE}`
      });
      collapseBtn.addEventListener("click", () => {
        visibleCount = PAGE_SIZE;
        render(PAGE_SIZE);
        if (window.Portfolio.router && window.Portfolio.router.switchPanel) {
          window.Portfolio.router.switchPanel("blog", {
            updateHash: false,
            behavior: "smooth"
          });
        }
      });
      actions.appendChild(collapseBtn);
    }

    footerEl.replaceChildren(track, status, actions);
  }

  function render(animateFrom = 999) {
    const { el } = window.Portfolio.utils;
    const filtered = getFilteredPosts();

    if (countEl) countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      listEl.replaceChildren(
        el("div", { className: "blog-empty" }, [
          el("div", { className: "blog-empty-title", text: "No matching articles" }),
          el("div", {
            className: "blog-empty-sub",
            text: "Try a different keyword or switch back to All topics."
          })
        ])
      );
      renderFooter(0, 0);
      return;
    }

    const shown = Math.min(filtered.length, visibleCount);
    const slice = filtered.slice(0, shown);
    const showFeatured = !currentQuery.trim() && currentTopic === "all" && slice.length > 0;

    const nodes = [];
    if (showFeatured) {
      nodes.push(buildFeaturedCard(slice[0]));
      const restWrap = el("div", { className: "blog-rows-wrap" });
      slice.slice(1).forEach((post, i) => {
        restWrap.appendChild(buildEditorialRow(post, i + 1, animateFrom));
      });
      if (slice.length > 1) nodes.push(restWrap);
    } else {
      const rowsWrap = el("div", { className: "blog-rows-wrap" });
      slice.forEach((post, i) => {
        rowsWrap.appendChild(buildEditorialRow(post, i, animateFrom));
      });
      nodes.push(rowsWrap);
    }

    listEl.replaceChildren(...nodes);
    renderFooter(filtered.length, shown);
  }

  function init() {
    listEl = document.getElementById("blog-list");
    topicsEl = document.getElementById("blog-topics");
    footerEl = document.getElementById("blog-footer");
    countEl = document.getElementById("blog-count");
    searchInput = document.getElementById("blog-search");
    if (!listEl) return;

    sortedPosts = enrichPosts(window.Portfolio.DATA.BLOG_POSTS || []);
    renderTopics();

    if (searchInput) {
      searchInput.placeholder = `Search ${sortedPosts.length} articles...`;
      searchInput.addEventListener("input", event => {
        if (loadTimerId !== null) {
          window.clearTimeout(loadTimerId);
          loadTimerId = null;
        }
        isLoadingMore = false;
        currentQuery = event.target.value;
        visibleCount = PAGE_SIZE;
        render(999);
      });
    }

    render(0);
  }

  return { init };
})();
