# Multiplayer and handhelds

**Parked for later.** Nothing here is needed for the first version. This page exists so early choices do not rule it out.

## The natural fit

Two characters are always on screen, so a second player can be **Pell**: aiming bubbles, lighting the way, catching shots. A less experienced player can enjoy that role without holding up the runner. Solo, the game controls Pell as normal.

## Stages

1. **Same screen, two controllers.** By far the cheapest, and the most fun per hour of work.
2. **Same room, two devices** over Wi-Fi.
3. **Online**, by sharing a code.
4. **Race mode:** both play Nim, with ghosts of each other. Much easier than true co-op because players do not affect each other.

## The little linked consoles

Dan remembers small Nintendo-style handhelds that link for multiplayer. The likely match is the modern retro handheld, from makers such as Anbernic, Retroid and TrimUI. They mostly play older games and link through [RetroArch netplay over Wi-Fi](https://gamingpcguru.com/netplay-on-retro-handhelds-explained/), some running Android and others Linux. The original Game Boy did it with a cable.

- **Android models** are the realistic target, since Godot exports to Android.
- **Linux models** vary a lot and are often weak. They would need their own low-detail version.
- We would write our own Wi-Fi link. Netplay only works for emulated games.

**To confirm:** which device Dan saw.

## Cheap choices now that keep this possible

- Game logic runs at a fixed 60 steps a second, separate from drawing.
- Nim and Pell each take commands from an input source, which can be a person, the game or a network.
- Nothing in the code assumes there is only one player.
- Text and interface stay readable on a small screen.
