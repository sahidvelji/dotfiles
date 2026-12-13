// <Space> is used to map space
// instead of Copy everything after the first /, what I really want is copy user/repo on github.com origin.

// migrate from 0.9.74 to 1.0
const {
  aceVimMap,
  mapkey,
  imap,
  imapkey,
  getClickableElements,
  vmapkey,
  map,
  unmap,
  vunmap,
  cmap,
  addSearchAlias,
  removeSearchAlias,
  tabOpenLink,
  readText,
  Clipboard,
  Front,
  Hints,
  Visual,
  RUNTIME,
} = api;

// Hints.characters = "asdfgqwertzxcvb"
Hints.setCharacters("sdfgwertcvbnmo");

// an example to create a new mapping `ctrl-y`
mapkey("<Ctrl-y>", "Show me the money", () => {
  Front.showPopup(
    "a well-known phrase uttered by characters in the 1996 film Jerry Maguire (Escape to close).",
  );
});

mapkey(
  "y/",
  "Copy everything after the first / of the current page's URL",
  () => {
    var url = window.location.href;
    Clipboard.write(url.replace(/^[^.]+\.\w+\//, ""));
  },
);

mapkey("M", "Reload current page with uoft library domain", () => {
  var url = new URL(window.location.href);
  var first = url.origin.replace(/\./g, "-");
  var second = url.toString().replace(url.origin, "");
  // Clipboard.write(first.concat(".myaccess.library.utoronto.ca", second));
  window.location.href = first.concat(".myaccess.library.utoronto.ca", second);
});

mapkey("\\f", "Copy gh command to fork, clone, and add remote", () => {
  var url = new URL(window.location.href);
  var repo = url.href.replace(url.origin, "").slice(1);
  Clipboard.write("re && ghf ".concat(repo));
});

mapkey("\\c", "Copy gh command to clone", () => {
  var url = new URL(window.location.href);
  var repo = url.href.replace(url.origin, "").slice(1);
  Clipboard.write("ghc ".concat(repo));
});

// mapkey("\\p", "Open Piazza pages", function () {
//   window.open("https://piazza.com/class/kx4tqn7195h5vd");
//   window.open("https://piazza.com/class/kxhl6o1cccn2oo");
//   window.open("https://piazza.com/class/ky0gj0xtgph2d");
//   window.open("https://piazza.com/class/ky7stbvk11v4vz");
// });

// an example to replace `T` with `gt`, click `Default mappings` to see how `T` works.
map("gt", "T");

// an example to remove mapkey `Ctrl-i`
unmap("<Ctrl-i>");

map("h", "S");
map("l", "D");
unmap("S");
unmap("D");

map("J", "E");
map("K", "R");
unmap("E");
unmap("R");

unmap("<Alt-p>");
unmap("0");

mapkey("oa", "#8Open Search with alias a", () => {
  Front.openOmnibar({ type: "SearchEngine", extra: "a" });
});

mapkey("or", "#8Open Search with alias r", () => {
  Front.openOmnibar({ type: "SearchEngine", extra: "r" });
});

settings.omnibarMaxResults = 100;

settings.hintAlign = "left";
//Hints.style('border: solid 3px #552a48; color:#efe1eb; background: initial; background-color: #552a48;');
Hints.style("font-family: arial; font-size: 12px; font-weight: bold;");
Hints.style("font-family: arial; font-size: 12px; font-weight: bold;", "text");
//Hints.style("border: solid 8px #C38A22;padding: 1px;background: #e39913", "text");

//settings.focusFirstCandidate = "false";
settings.omnibarSuggestion = "false";
//settings.tabsMRUOrder = "false";

addSearchAlias("a", "amazon", "https://www.amazon.ca/s?k=", "s");
addSearchAlias(
  "r",
  "archwiki",
  "https://wiki.archlinux.org/index.php?search=",
  "s",
);

removeSearchAlias("w");
removeSearchAlias("d");
removeSearchAlias("b");

settings.theme = `
.sk_theme {
    font-family: Input Sans Condensed, Charcoal, sans-serif;
    font-size: 12pt;
}
`;

// set theme
//settings.theme = `
//.sk_theme {
//    font-family: Input Sans Condensed, Charcoal, sans-serif;
//    font-size: 10pt;
//    background: #24272e;
//    color: #abb2bf;
//}
//.sk_theme tbody {
//    color: #fff;
//}
//.sk_theme input {
//    color: #d0d0d0;
//}
//.sk_theme .url {
//    color: #61afef;
//}
//.sk_theme .annotation {
//    color: #56b6c2;
//}
//.sk_theme .omnibar_highlight {
//    color: #528bff;
//}
//.sk_theme .omnibar_timestamp {
//    color: #e5c07b;
//}
//.sk_theme .omnibar_visitcount {
//    color: #98c379;
//}
//.sk_theme #sk_omnibarSearchResult ul li:nth-child(odd) {
//    background: #303030;
//}
//.sk_theme #sk_omnibarSearchResult ul li.focused {
//    background: #3e4452;
//}
//#sk_status, #sk_find {
//    font-size: 20pt;
//}`;
// click `Save` button to make above settings to take effect.
