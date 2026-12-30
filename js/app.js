window.Portfolio = window.Portfolio || {};

window.Portfolio.app = (function () {
  function updateAboutStats() {
    const projects = window.Portfolio.DATA.PROJECTS || [];
    const blogs = window.Portfolio.DATA.BLOG_POSTS || [];
    const projectCountEl = document.getElementById("about-project-count");
    const articleCountEl = document.getElementById("about-article-count");

    if (projectCountEl) projectCountEl.textContent = `${projects.length} Projects`;
    if (articleCountEl) articleCountEl.textContent = `${blogs.length} Articles`;
  }

  async function boot() {
    if (window.Portfolio.theme) window.Portfolio.theme.init();
    window.Portfolio.modal.init();
    const hasSections = await window.Portfolio.loader.loadSections();
    if (!hasSections) return;

    updateAboutStats();
    window.Portfolio.pipeline.init();
    window.Portfolio.expertise.init();
    window.Portfolio.works.init();
    window.Portfolio.recommendations.init();
    window.Portfolio.blog.init();
    window.Portfolio.certs.init();
    window.Portfolio.contact.init();
    window.Portfolio.router.init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  return { boot };
})();
