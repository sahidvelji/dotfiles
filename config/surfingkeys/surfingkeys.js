const { Hints, map, unmap } = api;

// Keys
function moveKey(to, from) {
  map(to, from);
  unmap(from);
}

map("gt", "T");
unmap("<Ctrl-i>");

moveKey("h", "S");
moveKey("l", "D");
moveKey("J", "E");
moveKey("K", "R");

unmap("<Alt-p>");
unmap("0");

// Hints
const hintStyle = "font-family: arial; font-size: 12px;";
Hints.setCharacters("sdfgwertcvbnmo");
Hints.style(hintStyle);
Hints.style(hintStyle, "text");
settings.hintAlign = "left";

// Omnibar and theme
settings.omnibarMaxResults = 100;
settings.theme = `
.sk_theme {
    font-size: 12pt;
}
`;

// Keep Surfingkeys working on Chrome's error pages.
settings.interceptedErrors = ["*"];
