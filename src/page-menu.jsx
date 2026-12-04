// page-menu.jsx
window.mountSitePage("menu", ({ lang, scrapbook }) => {
  const t = window.T(lang);
  return (
    <>
      <window.PageHero {...t("menu_hero")} />
      <window.MenuSection scrapOn={scrapbook} lang={lang} />
      <window.PromosSection scrapOn={scrapbook} lang={lang} />
      <window.SignatureSection scrapOn={scrapbook} lang={lang} />
      <window.ProseSection id="menu-about" {...t("menu_food")} />
      <window.FooterSection lang={lang} />
    </>
  );
});
