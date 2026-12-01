-- Lets the `hs` command (installed by the Homebrew cask) reach Hammerspoon;
-- zeg's mise postinstall uses it to reload this config after an upgrade.
require("hs.ipc")

-- zeg dictation. zeg's mise postinstall links Zeg.spoon into Spoons/,
-- and the Spoon finds zeg on the login shell's PATH.
-- Until mise installs zeg, loadSpoon shows an error and returns nil;
-- skip the hotkeys then so the rest of this config still loads.
if hs.loadSpoon("Zeg") then
  spoon.Zeg:bindHotkeys({
    toggle = { { "ctrl", "shift" }, "d" },
    pasteAgain = { { "ctrl", "shift" }, "v" },
  })
end

-- Last, so it shows only once everything above has loaded.
hs.alert.show("Hammerspoon loaded", 1)
