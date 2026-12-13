const { Hints, map, unmap } = api;

// Keys
map("gt", "T");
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

// Hints
Hints.setCharacters("sdfgwertcvbnmo");
Hints.style("font-family: arial; font-size: 12px; font-weight: bold;");
Hints.style("font-family: arial; font-size: 12px; font-weight: bold;", "text");
settings.hintAlign = "left";

// Omnibar and theme
settings.omnibarMaxResults = 100;
settings.theme = `
.sk_theme {
    font-family: Input Sans Condensed, Charcoal, sans-serif;
    font-size: 12pt;
}
`;
