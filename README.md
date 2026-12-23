[README.md](https://github.com/user-attachments/files/36758299/README.md)
# ⚡ Electron Quest: Secrets of the CRT TV

A colorful browser game that answers one question: **why can a CRT TV show pictures?**
Grandma's old TV is dead, and you bring it back to life one part at a time.

## 🎮 Missions

| # | Mission | What you do | What you learn |
|---|---------|-------------|----------------|
| 1 | Heat | Hold the button to heat the cathode | Thermionic emission |
| 2 | Speed up | Set the anode voltage and fire | High voltage accelerates electrons |
| 3 | Steer | Move the beam to catch 4 stars | Magnetic deflection (Lorentz force) |
| 4 | Scan | Raise the scan speed | Raster scan and persistence of vision |
| 5 | Color | Mix red, green and blue | Phosphors and the shadow mask |
| 🏆 | Quiz | Answer 4 questions | Review |

## 🚀 How to run

No installation or build step is needed. You only need a modern web browser.

**Option A: open the file**
Double-click `index.html`.

**Option B: VS Code with Live Server**
1. Open this folder in VS Code (**File → Open Folder**).
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## 📁 Files

```
crt/
├── index.html   # page layout and styles
├── game.js      # game logic, levels, animation and sound
└── README.md
```

## 🛠️ Built with

HTML, CSS and plain JavaScript
## ✏️ Customizing

All levels are in the `LEVELS` array in `game.js`. Each level has:

- `name`, `title`, `task`: the text shown to the player
- `fact`: the explanation revealed after winning
- `setup()`: creates the controls and returns the drawing function

Quiz questions are in the `Q` list inside the last level. If you change the number of questions, also update the `4` in the score messages and in the quiz `task` text.

## 📝 Note on accuracy

The animations are simplified for learning and are not to scale. Electrons are invisible in a real tube; you only see the light from the phosphor.

⚠️ **Safety:** never open a real CRT TV. It can hold a dangerous high-voltage charge even when unplugged.
