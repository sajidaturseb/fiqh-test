(function () {
  "use strict";

  const app = document.getElementById("bookApp");
  const course = window.FIQH_COURSE;
  const lessons = window.FIQH_QUIZ_DATA?.lessons || [];
  const russian = window.FIQH_RU_DATA?.lessons || [];
  const russianModules = new Map((window.FIQH_RU_DATA?.modules || []).map((module) => [module.id, module]));
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const russianById = new Map(russian.map((lesson) => [lesson.id, lesson]));
  const requestedLanguage = new URLSearchParams(location.search).get("lang");
  let language = requestedLanguage === "ru" || requestedLanguage === "tt"
    ? requestedLanguage
    : localStorage.getItem("fiqh-book-language") === "ru" ? "ru" : "tt";

  function tr(tt, ru) { return language === "ru" ? ru : tt; }
  function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }
  function title(id) {
    return (language === "ru" ? russianById.get(id)?.title : null) || lessonById.get(id)?.title || "";
  }
  function lessonHref(id) { return `#lesson-${String(id).padStart(2, "0")}`; }
  function currentLesson() {
    const match = /^#lesson-(\d{1,2})$/.exec(location.hash);
    const id = match ? Number(match[1]) : 0;
    return lessonById.has(id) ? id : 0;
  }
  function languageButtons() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-book-lang]").forEach((button) => {
      const active = button.dataset.bookLang === language;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    document.querySelector(".book-brand").setAttribute("aria-label", tr("Китап башына кайту", "К началу книги"));
  }
  function contents() {
    return course.modules.map((module) => `
      <section class="book-chapter" id="chapter-${module.number}">
        <div class="book-chapter-head">
          <span class="book-chapter-number">${String(module.number).padStart(2, "0")}</span>
          <div><h2>${safe(language === "ru" ? russianModules.get(module.id)?.title || module.title : module.title)}</h2>
            ${language === "tt" || russianModules.get(module.id)?.description ? `<p>${safe(language === "ru" ? russianModules.get(module.id).description : module.description)}</p>` : ""}</div>
          <span class="book-chapter-pages">${safe(tr("Китап: " + module.bookPages + " нче битләр", "Книга: стр. " + module.bookPages))}</span>
        </div>
        <div class="book-lesson-list">${module.lessonIds.map((id) => `
          <a href="${lessonHref(id)}" class="book-lesson-link">
            <span class="book-lesson-number">${String(id).padStart(2, "0")}</span>
            <span class="book-lesson-title">${safe(title(id))}<small>${safe(tr("Китап: " + course.lessonPages[id] + " нче бит", "Книга: стр. " + course.lessonPages[id]))}</small></span>
            <span aria-hidden="true">→</span>
          </a>`).join("")}</div>
      </section>`).join("");
  }
  function renderCover() {
    app.innerHTML = `
      <section class="book-cover" aria-labelledby="bookTitle">
        <div class="book-cover-inner">
          <p class="book-kicker">✦ &nbsp; ${tr("УКЫТУЧЫЛАР ӨЧЕН", "ДЛЯ ПРЕПОДАВАТЕЛЕЙ")}</p>
          <h1 id="bookTitle">Фикһ китабы</h1>
          <p class="book-subtitle">${tr("«Фикһ китабы»на электрон ярдәмлек", "Электронное пособие к «Фикһ китабы»")}</p>
          <p class="book-cover-meta">${tr("7 бүлек · 50 дәрес", "7 разделов · 50 уроков")}</p>
          <a class="book-start" href="#contents">${tr("Эчтәлекне ачарга", "Открыть оглавление")} <span aria-hidden="true">↓</span></a>
        </div>
        <div class="book-monogram" aria-hidden="true"><span>ФК</span><small>01—50</small></div>
      </section>
      <section class="book-intro" id="contents">
        <p class="book-eyebrow">${tr("БЕР КИТАПТА", "В ОДНОЙ КНИГЕ")}</p>
        <h2>${tr("Дәресләр эчтәлеге", "Оглавление уроков")}</h2>
        <p>${tr("Монда әзер дәрес материаллары бер урында җыелган. Һәр дәрестә «Фикһ китабы»ның кайсы битләренә мөрәҗәгать итәргә кирәклеге күрсәтелә.", "Здесь собраны готовые материалы уроков. Для каждого урока указаны страницы книги «Фикһ китабы», к которым нужно обратиться.")}</p>
      </section>
      <div class="book-contents">${contents()}</div>`;
    document.title = tr("«Фикһ китабы»на электрон ярдәмлек", "Электронное пособие к «Фикһ китабы»");
    if (location.hash === "#contents") document.getElementById("contents")?.scrollIntoView();
  }
  function renderLesson(id) {
    const material = window.renderFiqhLessonMaterial?.(id, language) || "";
    const previous = id > 1 ? `<a href="${lessonHref(id - 1)}">← ${tr("Алдагы дәрес", "Предыдущий урок")}</a>` : "<span></span>";
    const next = id < 50 ? `<a href="${lessonHref(id + 1)}">${tr("Киләсе дәрес", "Следующий урок")} →</a>` : "<span></span>";
    app.innerHTML = `
      <nav class="book-breadcrumb" aria-label="${tr("Китап юлы", "Навигация по книге")}">
        <a href="book.html#contents">← ${tr("Эчтәлек", "Оглавление")}</a>
        <span>${tr(id + " нче дәрес / 50", "Урок " + id + " / 50")}</span>
      </nav>
      <article class="book-page">
        <header class="book-page-head">
          <p class="book-eyebrow">${tr("«ФИКҺ КИТАБЫ»НА ЭЛЕКТРОН ЯРДӘМЛЕК", "ЭЛЕКТРОННОЕ ПОСОБИЕ К «ФИКҺ КИТАБЫ»")}</p>
          <div class="book-page-title"><span>${String(id).padStart(2, "0")}</span><h1>${safe(title(id))}</h1></div>
          <p class="book-page-reference">${safe(tr("Китаптагы битләр: " + course.lessonPages[id], "Страницы книги: " + course.lessonPages[id]))}</p>
        </header>
        ${material || `<p class="book-missing">${tr("Бу дәрес материалы әлегә табылмады.", "Материал этого урока пока не найден.")}</p>`}
        <div class="book-student-link"><a href="index.html?lesson=${id}&amp;lang=${language}">${tr("Укучы өчен дәрес битен ачарга", "Открыть страницу урока для ученика")} ↗</a></div>
      </article>
      <nav class="book-pager" aria-label="${tr("Дәресләр арасында күчү", "Переход между уроками")}">${previous}<a href="book.html#contents">${tr("Эчтәлек", "Оглавление")}</a>${next}</nav>`;
    document.title = tr(id + " нче дәрес · «Фикһ китабы»", "Урок " + id + " · «Фикһ китабы»");
    window.scrollTo(0, 0);
  }
  function render() {
    languageButtons();
    const id = currentLesson();
    if (id) renderLesson(id);
    else renderCover();
  }
  document.querySelectorAll("[data-book-lang]").forEach((button) =>
    button.addEventListener("click", () => {
      language = button.dataset.bookLang;
      localStorage.setItem("fiqh-book-language", language);
      render();
    }));
  window.addEventListener("hashchange", render);
  render();
})();
