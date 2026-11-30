-- The `hs` command, which zeg's mise postinstall uses to reload this config
-- after an upgrade: hs.ipc lets it reach Hammerspoon, and cliInstall puts it
-- on PATH under Homebrew's prefix, which needs no sudo (a no-op once there).
require("hs.ipc")
hs.ipc.cliInstall("/opt/homebrew")

-- zeg dictation. zeg's mise postinstall links Zeg.spoon into Spoons/,
-- and the Spoon finds zeg on the login shell's PATH.
hs.loadSpoon("Zeg")
spoon.Zeg:bindHotkeys({
  toggle = { { "ctrl", "shift" }, "d" },
  pasteAgain = { { "ctrl", "shift" }, "v" },
})
