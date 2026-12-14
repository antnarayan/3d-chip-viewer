# What each layer does

A guide to the 16 SKY130 layers in the `spm` model, from the bottom up. Heights and thicknesses are in [`layermap.json`](../layermap.json). The viewer's info card shows a short version of each note (from [`viewer/src/layer-notes.js`](../viewer/src/layer-notes.js)).

One rule first: **layers never connect on their own.** Two conductors only connect where a cut layer (licon1, mcon, via through via4) is placed between them. So each conductor touches only the layers directly above and below it, through those cuts.

## Transistor level (front end)

### nwell (64/20)
- **What it does:** A region of the silicon doped n-type, inside the p-type substrate. PMOS transistors have to sit in n-type silicon, so every PMOS in spm is inside an nwell.
- **Why it matters:** Without it there would be only NMOS transistors and no CMOS logic.
- **Connects to:** diff (PMOS source and drain are diff inside the well) and tap (which holds the well at VPWR).
- **Note:** In real silicon the nwell is implanted *into* the substrate, not stacked on it. Its height in the model shows how deep it is.

### diff (65/20)
- **What it does:** The active area. A transistor forms wherever poly crosses diff, and the diff on either side becomes the source and drain.
- **Why it matters:** Every gate in spm comes down to diff and poly crossings. Implant layers (nsdm and psdm, ignored in the model because they change doping, not shape) decide whether a region is n+ (NMOS) or p+ (PMOS).
- **Connects to:** nwell (for PMOS), poly (which crosses it), and licon1 (up to li1).

### tap (65/44)
- **What it does:** Doped patches that tie the silicon to the power rails: nwell taps to VPWR and substrate taps to VGND. In spm these are the `tapvpwrvgnd` cells placed along each row.
- **Why it matters:** A floating well or substrate can trigger *latch-up*: a parasitic short between the supply and ground that can destroy the chip.
- **Connects to:** nwell, and licon1 (then li1, then the met1 rails).

### poly (66/20)
- **What it does:** Polysilicon transistor gates. The gate voltage turns the channel underneath on or off. Poly is also used for very short wires inside a cell, such as tying an inverter's PMOS and NMOS gates together.
- **Why it matters:** Its width is the channel length (0.15 µm minimum in SKY130), the smallest and most speed-critical feature on the chip.
- **Connects to:** diff (forming transistors) and licon1 (up to li1).

### licon1 (66/44)
- **What it does:** The first contact layer: small conductive plugs from diff, tap and poly up to li1.
- **Why it matters:** It's the only way signals get in and out of the transistors.
- **Connects to:** diff, tap and poly below, and li1 above.

## Local wiring (inside the standard cells)

### li1 (67/20)
- **What it does:** Local interconnect, a thin (0.1 µm) titanium-nitride wiring layer specific to SKY130. Most processes go straight from contacts to metal 1. In SKY130 standard cells, li1 does most of the wiring *inside* each cell, and the cell pins are on li1.
- **Why it matters:** It keeps met1 free for routing between cells. The cost is resistance: about 12 Ω/square, roughly 100× worse than met1, so it's only good for short hops.
- **Connects to:** licon1 below and mcon above.

### mcon (67/44)
- **What it does:** Contacts from li1 up to met1.
- **Why it matters:** This is where each cell's pins hand off to the router's metal wiring.
- **Connects to:** li1 and met1.

## Routing metals (between cells)

### met1 (68/20)
- **What it does:** The first aluminium layer. The horizontal stripes running the length of each row are the **power rails** (VPWR and VGND) that feed every cell. The router also uses met1 for short connections.
- **Why it matters:** Every cell draws power from these rails, and all routing between cells starts here.
- **Connects to:** mcon below and via above.

### via (68/44)
- **What it does:** Cuts from met1 up to met2, letting a route change from horizontal to vertical.
- **Connects to:** met1 and met2.

### met2 (69/20)
- **What it does:** Signal routing, mostly *vertical*. Metal layers alternate direction (met1 and met3 horizontal, met2 and met4 vertical), so the router can reach any point with an L-shaped path without wires crossing on the same layer.
- **Why it matters:** Together with met3, it carries most of spm's logic wiring: the partial-product bits and the shift register.
- **Connects to:** via below and via2 above.

### via2 (69/44)
- **What it does:** Cuts from met2 up to met3.
- **Connects to:** met2 and met3.

### met3 (70/20)
- **What it does:** Horizontal routing. At 0.845 µm it's more than twice as thick as met1 and met2, with lower resistance (about 0.047 Ω/square versus 0.125).
- **Why it matters:** Long wires are slow, and a thicker layer keeps cross-chip signals fast.
- **Connects to:** via2 below and via3 above.

### via3 (70/44)
- **What it does:** Cuts from met3 up to met4. Part of the via stacks that carry power from the met4 grid down to the rails.
- **Connects to:** met3 and met4.

## Power distribution (top of the stack)

### met4 (71/20)
- **What it does:** In spm, mostly the **power grid**: wide vertical stripes across the die.
- **Why it matters:** The met1 rails are thin. If every cell drew current only through them, the voltage would sag along each row (IR drop). The met4 stripes are a low-resistance highway that feeds power into the rails at regular intervals.
- **Connects to:** via3 below and via4 above. Where a met4 stripe crosses a met1 rail, a stack of vias (via3, via2, via) links them.

### via4 (71/44)
- **What it does:** Cuts from met4 up to met5, placed only where their stripes cross. They join the two power-grid directions into one mesh.
- **Connects to:** met4 and met5.

### met5 (72/20)
- **What it does:** The top and thickest metal (1.26 µm, about 0.03 Ω/square), used for horizontal power stripes.
- **Why it matters:** It has the lowest resistance on the chip, so power enters here. If spm were placed inside a larger chip, the chip-level power network would connect to it.
- **Connects to:** via4 below. Above it there's only the passivation (protective glass) and, on a full chip, the pads.

## The whole path

A signal leaving one gate climbs and comes back down:

> diff → licon1 → li1 → mcon → met1 → via → met2 → (via2 → met3 for longer wires) → … → back down the same ladder into the next gate's poly.

Power runs from the top down:

> met5 → via4 → met4 → via3 → met3 → via2 → met2 → via → met1 rails → mcon → li1 → licon1 → diff and tap.

Resistance figures are approximate typical sheet resistances from the SKY130 documentation.
