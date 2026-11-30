-- Lets the `hs` command (installed by the Homebrew cask) reach Hammerspoon;
-- zeg's mise postinstall uses it to reload this config after an upgrade.
require("hs.ipc")

-- zeg dictation. zeg's mise postinstall links Zeg.spoon into Spoons/,
-- and the Spoon finds zeg on the login shell's PATH.
hs.loadSpoon("Zeg")
spoon.Zeg:bindHotkeys({
  toggle = { { "ctrl", "shift" }, "d" },
  pasteAgain = { { "ctrl", "shift" }, "v" },
})
