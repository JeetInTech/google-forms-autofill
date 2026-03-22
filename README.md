# QuickFill - Google Forms AI Autofiller

An intelligent, lightweight Chrome Extension designed to instantly fill complex Google Forms (including Text inputs, Dropdowns, Checkboxes, and Radio buttons) using your saved personal and academic profiles. 

## ✨ Features
- **Smart DOM Parsing**: Efficiently traces parent container paths to extract accurate Question labels regardless of Google Form's obfuscated HTML tree.
- **Advanced Matcher Engine**: Uses partial, exact, and array-based inclusion matching to map question variants (e.g. "depatment", "branch", "course") to the corresponding values seamlessly.
- **Complex Form Element Handling**: Bypasses frontend framework protections by dispatching native DOM `'input'` and `'change'` events.
- **Deep Form Controls**: Actively simulates click interaction handling for `[role="radiogroup"]`, `[role="checkbox"]`, and completely handles asynchronous flow rendering for dropdowns `[role="listbox"]`.
- **Sleek Dark Mode UI**: Features a modern, AI-aesthetic popup with dynamic visual states (orange gradients transitioning into emerald green).

## 🛠 Installation (Developer Mode locally)

QuickFill can be easily installed locally into any Chromium-based browser (Chrome, Edge, Brave, etc.):

1. Download or clone this repository to your local computer.
2. Open your Chrome browser and navigate to `chrome://extensions/` 
3. Switch the **Developer mode** toggle in the top right to **ON**.
4. Click **Load unpacked** in the top left corner.
5. Select the `google-forms-autofill` folder containing the `manifest.json`.
6. Pin the QuickFill extension icon to your toolbar for easy access!

## 🧑‍💻 How to Update Your Profile Data

The current iteration of QuickFill runs purely offline and uses a hardcoded configuration block within `content.js` allowing for immediate extension performance with zero API delays.

To update your autofill details:
1. Open `content.js` in any text editor.
2. At the top of the file, locate the `USER_DATA` object:
   ```javascript
   const USER_DATA = {
       name: "Your Name",
       email: "your.email@example.com",
       college: "Your University",
       // ... update fields
   };
   ```
3. Update any of the properties with your own details.
4. **CRITICAL:** Return to `chrome://extensions/` and click the **Reload button** (refresh arrow icon) on the QuickFill extension card. If you don't do this, Chrome won't recognize your new files!

## 🔍 How Field Matching Works

### The `FIELD_MAPPINGS` Array
Located right below `USER_DATA`, the `FIELD_MAPPINGS` configuration maps arrays of question triggers to your user data values. QuickFill strips special characters from form questions, makes them lowercase, and checks if they contain the words in `FIELD_MAPPINGS`.

* **Order matters:** Explicit fallback keywords (like sweeping global terms `"name"` and `"email"`) should always be at the **bottom** of the array. This guarantees that more specific strings (like `"college name"`) match correctly first.
* **Smart Radio & Dropdown Handling:** When interacting with Google Forms radio buttons (like picking your college Branch), QuickFill lets you assign multiple acceptable variations of your value so it can pick the most applicable one. For example, if your branch is *Computer Science*, you can inject `["cse", "cse it", "computer science"]` in the mapping list, and the algorithm will accurately pick any radio options utilizing those abbreviations.

## 🚧 Future Roadmap
* **Popup Configuration Options**: Build an `options.html` settings page utilizing `chrome.storage.local` to allow users to update their details solely through an interface rather than touching code.
* **Profile Switcher**: Store isolated "Professional", "Academic", and "General Info" profiles, allowing users to toggle between them via a seamless UI dropdown in the popup.
* **Regex / NLP Error Correction**: Incorporate Levenshtein Distance algorithms to gracefully detect questions battling heavy typos.
