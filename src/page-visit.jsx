// page-visit.jsx
window.mountSitePage("visit", ({ lang, scrapbook }) => (
  <>
    <window.PageHero {...window.T(lang)("visit_hero")} />
    <window.LocationSection scrapOn={scrapbook} lang={lang} />
    <window.FAQSection scrapOn={scrapbook} lang={lang} />
    <window.FeedbackSection scrapOn={scrapbook} lang={lang} />
    <window.FooterSection lang={lang} />
  </>
));
