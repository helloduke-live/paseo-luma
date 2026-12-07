# Paseo Luma

Luma adds a moving halo and a fine illuminated border to the agent composer in Paseo. Open **New workspace** to see rows of characters drift into place above a band of colored light. Move the pointer to leave a wake, or click or tap to send a ripple through the letters.

[简体中文](README.zh-CN.md) · [Composer screenshot](marketplace/screenshots/composer.png) · [Settings screenshot](marketplace/screenshots/settings-en.png)

**Platform support.** Desktop and web support composer lighting. Mobile browsers with WebGL2 also support the interactive New workspace background. In the native iOS and Android apps, the only animation is a sweep across the Luma button when an agent starts running and motion is enabled.

![Interactive letters and colored light in New workspace](marketplace/screenshots/new-workspace.png)

## Install from GitHub

Run this command on the machine that hosts your Paseo daemon.

```sh
paseo plugin add git:helloduke-live/paseo-luma
```

Open an agent conversation and click **Luma** above the composer. You can also open **Settings → Plugins → paseo-luma**. If Paseo asks you to allow plugin execution, check that the ID is `paseo-luma`.

## Appearance

The halo spans the width of the chat pane while the border follows the rounded edges of the composer. The desktop and web settings panel previews both the composer and the interactive New workspace background. Click the workspace preview to try a ripple. Settings follow Paseo’s interface language, with English and Simplified Chinese available. Other languages use English. Paseo saves your preferences on each device.

- **Effect.** Fireflies, the default, combines a field of fine dots with a moving highlight along the border. It uses WebGL2 for the glow and Canvas 2D for the border, with a soft background gradient on devices without WebGL2. Gradient blends bands of color, Breathing expands and contracts the glow, and Waves sends crests across the composer. Aurora curtains layers softly folded light behind the composer and across the bottom of New workspace. These four effects require WebGL2.
- **Color and motion.** Choose from six composer color cards (Aurora, Sunset, Lagoon, Glacier, Gilded and Orchid), set the intensity, and adjust the speed to Slow, Standard (default) or Fast. The glow, animated border and interactive background each have their own switch. Agent animation playback follows the system’s reduced-motion setting by default. Choose **Only while the agent is running** to pause each chat’s lighting when its turn finishes or stops. Agent drafts and the composer preview stay still in this mode. You can also choose **Always animate** or **Always still**.
- **New workspace.** Leave the gradient on **Match palette** or choose Neon sky, Amber dusk, Forest mist or Indigo moon. Each time you return, the letters slide for about 2.6 seconds before settling, while colored light continues to move beneath them. New workspace and its preview always animate while the interactive background is enabled. The background requires WebGL2. Wide layouts also show it in new agent drafts.

## Install from a local directory

Keep the plugin directory on the daemon host. Enable plugins in Paseo settings and replace the path below with the absolute path to your copy.

```sh
paseo plugin install /absolute/path/to/paseo-luma
paseo plugin ls paseo-luma
```

## Manage the plugin

```sh
paseo plugin reload paseo-luma
paseo plugin disable paseo-luma
paseo plugin enable paseo-luma
paseo plugin remove paseo-luma
```

A directory installation points directly to your source files. Removing the plugin keeps that directory, so you can install it again from the same path.

## Data and license

Luma runs on the client. It uses agent IDs, workspace membership, archive state and running status from the connected host to place and animate its button. Pointer interactions and graphics are processed on the device. The desktop and web effects depend on the current structure of Paseo’s composer. Luma attaches decorations when it recognizes the composer and removes them when it unmounts.

Luma is distributed under the [Apache-2.0 license](LICENSE).
