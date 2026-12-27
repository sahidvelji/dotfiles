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

-- Warn while there is still time to run `mise run clean`: a large Go scan can
-- fill the disk within half an hour. Warns once, then again only after free
-- space has recovered past the higher mark.
local GIB = 1024 ^ 3
local LOW_DISK_GIB = 30
local RECOVERED_DISK_GIB = 35
local lowDiskWarned = false

local function checkDiskSpace()
  local volume = hs.host.volumeInformation()["/"]
  local free = volume and volume.NSURLVolumeAvailableCapacityKey
  if not free then
    return
  end
  local freeGib = free / GIB
  if freeGib >= RECOVERED_DISK_GIB then
    lowDiskWarned = false
  elseif freeGib < LOW_DISK_GIB and not lowDiskWarned then
    lowDiskWarned = true
    hs.notify
      .new({
        title = "Disk space is low",
        informativeText = string.format(
          "%.0f GiB free. Stop large builds, then run: mise run clean. A restart clears temp files.",
          freeGib
        ),
        withdrawAfter = 0,
      })
      :send()
  end
end

-- Global, because Lua garbage-collects a timer that nothing references.
-- selene: allow(global_usage)
_G.diskSpaceTimer = hs.timer.doEvery(60, checkDiskSpace)
checkDiskSpace()

-- Last, so it shows only once everything above has loaded.
hs.alert.show("Hammerspoon loaded", 1)
