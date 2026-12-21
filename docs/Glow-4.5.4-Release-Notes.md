# Glow 4.5.4 for Safari Userscripts

Replace your previous `Glow.user.js` in Userscripts and reload the Safari tab.

- A touch that starts on the top grip belongs to the resize gesture. Swipes that start on the page scroll normally. The grip also has a slightly taller touch area in landscape.
- The panel previews its height while you drag. At the bottom of a tall page, Glow retains the space needed to keep the page at its current scroll position and releases that space as you scroll up.
- Double-tap to maximize or restore, mouse and keyboard resizing, and the original Xcode version are unchanged.

The regression suite passed 15/15 Chromium scenarios and 14/14 Linux WebKit scenarios at iPhone-sized viewports. The new check exercises a drag near the bottom of the page, verifies that the background stays in place through release, and checks that an ordinary page swipe still scrolls in Chromium. Physical iPhone and Safari toolbar verification remain pending.

[Glow 4.5.3 changelog and Safari limits](Glow-4.5.3-Release-Notes.md)
