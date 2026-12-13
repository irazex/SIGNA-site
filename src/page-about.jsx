// page-about.jsx
window.mountSitePage("about", ({ lang, scrapbook }) => {
  const t = window.T(lang);
  return (
    <>
      <window.ProseSection id="story" heading="h1" {...t("about_story")} />
      <window.ExperienceSection scrapOn={scrapbook} lang={lang} />
      <window.ProseSection id="work" {...t("about_work")} />
      <window.FooterSection lang={lang} />
    </>
  );
});
