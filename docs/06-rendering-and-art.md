# Rendering and art

## The short answer

We want **2.5D layered rendering**: painted 2D art arranged at many depths, lit by real-time lights, with animated characters and heavy atmosphere. It is the same family of techniques Ori uses. It needs a good artist's eye much more than it needs an expensive graphics card.

## How Ori does it

- Hand-painted 2D art with 3D animation, built in Unity with custom engine code ([Unity case study](https://create.unity.com/moon-studios-case-study)).
- Artists painted light coming from six directions for each asset, so painted scenery reacts properly to moving light. That was about 30,000 maps over roughly 7,000 assets ([TheGamer](https://www.thegamer.com/ori-and-the-will-of-the-wisps-artists-hand-painted-30000-light-maps/)).

The lesson is that lighting on painted art is the secret, and that the volume of art is the real cost.

## What goes into a frame

Back to front:

1. **Sky:** gradient, stars or cloud, slow movement.
2. **Far layers** (3 to 5): pale silhouettes that drift slowly as you move.
3. **Fog between layers:** the cheapest and strongest depth cue.
4. **Play layer:** full detail, lit, with normal maps.
5. **Characters:** rim-lit so they always separate from the background.
6. **Water:** ripples, bent background, bright edge, light patterns.
7. **Light shafts and glow.**
8. **Particles:** dust, salt, spores, spray.
9. **Foreground:** dark, blurred, fast-moving shapes.
10. **Final grade:** colour, vignette, slight grain.

## Engine

| | Godot 4 | Unity 6 | Unreal 5 |
| --- | --- | --- | --- |
| Fits painted 2D | Very well, 2D is native | Well, what Ori used | Possible, built for 3D |
| Plays in a browser, for GitHub Pages | Yes, through its simpler renderer | Yes, with the newer WebGPU since 6.6 | Not a practical route |
| Cost | Free and open source | Free tier, licence terms | Royalty terms |
| Project files Claude can write and review | Mostly plain text | Mixed, relies on the editor | Mostly binary |
| Small Linux or Android handhelds later | Good | Android only in practice | Poor |

**Recommendation: Godot 4 with GDScript.** It suits painted 2D, publishes to a browser, and its files work well in this repo.

**The honest catch:** in the browser Godot only offers its Compatibility renderer. That has 2D lighting and glow, but no compute shaders and no 2D HDR ([Godot docs](https://docs.godotengine.org/en/stable/tutorials/rendering/renderers.html)). So we plan two versions of the same game:

| | Browser | Download (PC, Mac, Linux) |
| --- | --- | --- |
| Renderer | Compatibility | Forward+ |
| Glow | Painted glow sprites plus basic bloom | Full HDR bloom |
| Water | Simple ripple and bend | Full, with light patterns and spray |
| Particles | Hundreds | Tens of thousands |
| Target | 1080p at 60 | 1440p to 4K at 60, 120 where possible |

If the browser version must look as good as the download, Unity 6.6 becomes the better choice, since [WebGPU is now fully supported there](https://app.cinevva.com/news/2026-09-01-unity-6-6-webgpu-production).

Other web constraints:

- GDScript, not C#. C# projects [cannot currently be exported to the web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) from Godot 4.
- Single-threaded export, because the threaded one needs server headers that GitHub Pages does not let us set.

## Budgets

| | Limit |
| --- | --- |
| Frame time | 16.6 ms, with 4 ms spare |
| Lights affecting one object | 8 |
| First browser download | Under 60 MB, with regions loaded as needed |
| Published site | Under 1 GB, with about 100 GB of traffic a month ([GitHub's limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)) |

These are starting targets, to be checked on real hardware in the first slice.

## Making the art

This is the biggest risk in the project.

- **Kits, not paintings.** Each region is about 50 painted pieces, reused, recoloured, scaled and layered. Eleven regions come to roughly 550 pieces, against Ori's 7,000.
- **Light maps:** generate a first pass, then paint corrections on the pieces that matter. Ori's team rejected fully scripted maps as looking "plasticky", so the hero pieces need the hand work.
- **Nim and Pell:** build Nim as a simple 3D model for smooth flips and spins from any angle, or as a jointed 2D puppet. Test both. The brindle coat favours 3D, because painted stripes flicker when redrawn frame by frame. The tail is simulated, so it always trails naturally. The idea board's pup already works this way: one chain from head to tail tip, with trailing ears and gills (`idea-board/pup.js`). Pell is mostly shader and particles.
- **Where images come from:** paint, commission, AI-assisted, licensed, or a mix. Each has a different cost, consistency and rights position. Record the source and licence of every asset in this public repo.

## Rules for readability

- Nim's glowing tail and horn are always the brightest things near the player, and the white coat never sits on a white background without a darker layer behind it.
- The play layer always has the strongest contrast.
- Hazards share one shape language: sharp, white-edged crystal.
- If a still screenshot is confusing in greyscale, the scene is not done.
