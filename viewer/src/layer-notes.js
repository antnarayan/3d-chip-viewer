// Plain-language notes for the info card: what each layer does, why it matters,
// and which layers it touches directly. "connects" lists only direct contact
// (through a cut layer or by physical overlap), so the graph is symmetric:
// met4 reaches met1 through via3/via2/via, not on its own.
// Longer write-up: docs/layers.md. Heights and thicknesses stay in layermap.json.

export const LAYER_NOTES = {
  nwell: {
    does: "N-type region in the p-type substrate where every PMOS transistor sits.",
    why: "Without it there are no PMOS devices, so no CMOS logic. Held at VPWR through taps.",
    connects: ["diff", "tap"],
  },
  diff: {
    does: "Active area. A transistor forms wherever poly crosses it; the sides become source and drain.",
    why: "Where switching happens. Implants (not drawn) make it n+ for NMOS or p+ for PMOS.",
    connects: ["nwell", "poly", "licon1"],
  },
  tap: {
    does: "Ties the well to VPWR and the substrate to VGND (the tapvpwrvgnd cells in each row).",
    why: "A floating well or substrate can latch up and short the supply to ground.",
    connects: ["nwell", "licon1"],
  },
  poly: {
    does: "Polysilicon transistor gates, plus very short wires inside a cell.",
    why: "Its width is the channel length (0.15 µm minimum), the smallest and most speed-critical feature.",
    connects: ["diff", "licon1"],
  },
  licon1: {
    does: "Contacts from diff, tap and poly up to li1.",
    why: "The only way signals get in and out of the transistors.",
    connects: ["diff", "tap", "poly", "li1"],
  },
  li1: {
    does: "Thin titanium-nitride local interconnect. Wires inside standard cells; cell pins sit here.",
    why: "Keeps met1 free for routing, but about 100× more resistive, so only for short hops.",
    connects: ["licon1", "mcon"],
  },
  mcon: {
    does: "Contacts from li1 up to met1.",
    why: "Where each cell's pins hand off to the router's metal wires.",
    connects: ["li1", "met1"],
  },
  met1: {
    does: "First aluminium layer. Carries the VPWR/VGND rails along every cell row, plus short routes.",
    why: "Every cell draws power from these rails; all routing between cells starts here.",
    connects: ["mcon", "via"],
  },
  via: {
    does: "Cuts from met1 up to met2.",
    why: "Lets a route change direction from horizontal to vertical.",
    connects: ["met1", "met2"],
  },
  met2: {
    does: "Signal routing, mostly vertical. Metal layers alternate direction so routes never collide.",
    why: "With met3, carries most of spm's logic wiring between cells.",
    connects: ["via", "via2"],
  },
  via2: {
    does: "Cuts from met2 up to met3.",
    why: "Links vertical met2 routes to horizontal met3 routes.",
    connects: ["met2", "met3"],
  },
  met3: {
    does: "Horizontal routing, more than twice as thick as met1/met2.",
    why: "Lower resistance keeps longer cross-chip wires fast.",
    connects: ["via2", "via3"],
  },
  via3: {
    does: "Cuts from met3 up to met4.",
    why: "Part of the via stacks that carry power from the met4 grid down to the rails.",
    connects: ["met3", "met4"],
  },
  met4: {
    does: "Power grid: wide vertical stripes across the die.",
    why: "Feeds the thin met1 rails at regular intervals so the supply doesn't sag (IR drop).",
    connects: ["via3", "via4"],
  },
  via4: {
    does: "Cuts from met4 up to met5, only where their stripes cross.",
    why: "Joins the two power-grid directions into one mesh.",
    connects: ["met4", "met5"],
  },
  met5: {
    does: "Top and thickest metal (1.26 µm): horizontal power stripes.",
    why: "Lowest resistance on the chip, so power enters here; a larger chip's power network would connect to it.",
    connects: ["via4"],
  },
};

export function layerNote(name) {
  return LAYER_NOTES[name] ?? null;
}
