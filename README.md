# Orbit for ChatGPT

Four interactive skies for ChatGPT in Chromium browsers and Firefox. Watch a planet drift, follow birds over a sunset, turn on city rain or sweep snow off the prompt box with your cursor.

![Rendered previews of Orbit, Sunset, Rain and Snow](docs/scenes.png)

*Sample renderings on a dark background. ChatGPT provides the actual page layout and greeting.*

## Install from source (Chrome, Edge or Opera)

1. Download the [source ZIP](https://github.com/dayan-ai/orbit-for-chatgpt/archive/refs/heads/main.zip) and extract it to a folder you plan to keep.
2. Open `chrome://extensions`, enable **Developer mode** and select **Load unpacked**.
3. Select the **extension** folder containing `manifest.json`. Refresh any open ChatGPT tabs.
4. Pin Orbit from the extensions menu and click its icon to choose a scene.

If you use a previous copy of Orbit or Frost, disable it first to avoid overlapping effects. For updates, replace the files in the same folder, click **Reload** on Orbit's extension card and refresh ChatGPT.

## Controls

| Setting | Effect |
| --- | --- |
| Power | Removes the overlay until you switch it back on or choose a scene. |
| Intensity | Adjusts opacity. Dark mode works best. |
| Motion | Freezes the scene. The initial value follows your reduced motion preference. |
| Mouse interaction | Adds parallax, nudges particles and lets you brush snow away. |
| Quiet reading | Dims effects around the conversation when Orbit detects messages. |

Rain and Sunset keep the reading column clear even when quiet reading is off. On narrow windows with no side margins these scenes may disappear.

## Privacy and compatibility

[Read the privacy policy](PRIVACY.md)

Orbit runs on `https://chatgpt.com/*`. It uses the storage permission for local preferences. The content script checks layout, composer geometry and the presence of messages. It uses pointer coordinates for animation. It does not read chat text, record prompts or send data to a server.

The overlay ignores pointer clicks. Changes to ChatGPT’s layout may affect snow placement or reading mode. See [troubleshooting and testing](CONTRIBUTING.md). This independent project has no affiliation with OpenAI.

## Development

Load `extension/` directly. No bundler or npm install is required. To run checks and build a ZIP with the manifest at its root, use Node.js 22+ and Python 3.10+ from the repository root.

```sh
node --test
python3 scripts/package.py
```

The output in `dist/` includes a Chromium ZIP and an unsigned Firefox 142+ ZIP. Extract the Chromium ZIP for Load unpacked. For temporary Firefox testing, load the Firefox ZIP via `about:debugging` → This Firefox → Load Temporary Add-on.

| File | Responsibility |
| --- | --- |
| `extension/sky.js` | Canvas renderer shared by the popup thumbnails and page |
| `extension/mount.js` | Page integration, sizing, visibility and preference changes |
| `extension/panel.html`, `extension/panel.js` | Scene picker and local controls |

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [MIT License](LICENSE)

Created by [Muhammad Dayan](https://github.com/dayan-ai).
