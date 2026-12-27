// The book shelf, shown on the 3D shop and on /book/. Each book: cover in book/shelf/, Etsy print listing, Etsy PDF listing.
const BOOKS = [
  ['faves', 'Famous Faves', '11 stars and the brands they own', '4649578056/celebrity-brands-shopping-book-11-stars', '4649673895/celebrity-brands-shopping-guide-pdf'],
  ['dog', 'My Dog Is Famous', 'A fill-in book about your dog', '4649623970/my-dog-is-famous-fill-in-book-funny-dog', '4649663046/my-dog-is-famous-printable-fill-in-book'],
  ['eat-art-1', 'Eat the Art', '16 food art projects', '4649638875/food-art-cookbook-16-edible-art-projects', '4649672693/food-art-cookbook-pdf-digital-download'],
  ['baking', 'Game-Inspired Baking', '16 sports and game day bakes', '4649769016/easy-game-inspired-baking-ideas-book', '4649771260/easy-game-inspired-baking-ideas-pdf'],
  ['trivia', 'Celebrity Trivia', '10 games, quizzes and a crossword', '4649629279/celebrity-trivia-book-10-games-with', '4649662700/celebrity-trivia-game-pdf-digital'],
  ['vision', '2027 Vision Board', '48 cut-out cards and quizzes', '4649657476/2027-vision-board-book-celebrity', '4649670095/2027-vision-board-printable-pdf-digital'],
];
const base = new URL('./book/shelf/', import.meta.url);
export const fillShelf = (el, log, skip) => {
  for (const [id, title, sub, print, pdf] of BOOKS) {
    if (id === skip) continue;
    const row = document.createElement('article'); row.id = 'book-' + id;
    row.innerHTML = `<img src="${new URL(id + '.jpg', base)}" width="340" height="440" alt="" loading="lazy"><div><h3>${title}</h3><p>${sub}</p><nav></nav></div>`;
    for (const [label, path, format] of [['Printed book', print, 'print'], ['PDF', pdf, 'pdf']]) {
      const a = document.createElement('a'); a.href = 'https://www.etsy.com/listing/' + path; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = label; a.setAttribute('aria-label', `${title}, ${label} on Etsy`); a.onclick = () => log('buy_click', { item: title, format, store: 'etsy' });
      row.querySelector('nav').append(a);
    }
    el.append(row);
  }
};
