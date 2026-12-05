Luma adds a moving halo and a fine illuminated border to the agent composer in Paseo. In New workspace, small rows of letters and numbers slide into place above a band of colored light. Moving the pointer leaves a faint wake in the letters. Clicking or tapping sends a wider ripple through them.

## Appearance

Open **Luma** above an agent composer, or open the plugin’s appearance panel in Paseo settings. The panel follows Paseo’s interface language. It supports English and Simplified Chinese, with English as the fallback for other languages. Preview four composer effects, choose a palette and adjust the speed and intensity. The composer glow, border and interactive background each have their own switch.

New workspace has five gradient choices. The default follows the composer palette. Four additional palettes range from cyan and violet to amber, sage or indigo. Animation follows the device’s reduced-motion preference by default. Choose the static option to keep the letters and light in place.

## Compatibility

The manifest requires Paseo 0.18.2 or later. The desktop and browser effects were tested with Paseo 0.19.1. The interactive background requires WebGL2. Wide layouts also show the background in new agent drafts. On narrow web layouts it appears in New workspace. On iOS and Android, New workspace has a soft light band that ripples where you tap. With motion enabled, the Luma button breathes while the agent is idle and sweeps while it runs. The shared appearance panel previews the effects for your device.

## Data and setup

Luma uses agent IDs, workspace membership, archive state and running status from your connected Paseo host to place and animate its button. Pointer positions drive the effects on the client. Paseo stores appearance preferences on each device. Luma has no external service, account or API key to configure and sends no prompts or tool results to a provider.
