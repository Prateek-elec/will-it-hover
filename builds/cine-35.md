<!-- Generated from data/builds/cine-35.json. Edit that file, then run: node scripts/generate.js -->

# 3.5 inch Cinewhoop

**Smooth video close to people and walls.**

![3.5 inch Cinewhoop](../docs/assets/renders/cine-35.jpg)

![3.5 inch Cinewhoop, taken apart, with every part named](../docs/assets/renders/cine-35-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35)

| | |
|---|---|
| Good for | Real estate video, Indoor fly-throughs, Travel |
| Level | Intermediate |
| Firmware | Betaflight |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 550 g | ~8 min | 7.4:1 | 171 W | 87 A |

Steady hover to 20 % battery, no extra payload. 92 g of the weight is estimated. Hover is below the lowest bench-test point, so the time is extrapolated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [SpeedyBee Bee35 frame](https://www.speedybee.com/speedybee-bee35-3-5-inch-frame/) | 1 | 138 g |
| [OddityRC 2006 2150KV](https://cubefpv.com/product/motor-oddityrc-stream-2006-2150kv/) | 4 | 88 g |
| [Gemfan D90 3-blade](https://pyrodrone.com/products/gemfan-d90-ducted-durable-3-blade-t-mount-5mm-2cw-2ccw-choose-color) *(est.)* | 4 | 12 g |
| [SpeedyBee F405 Mini 35A stack (FC + ESC)](https://www.speedybee.com/speedybee-f405-mini-bls-35a-20x20-stack/) *(est.)* | 1 | 20 g |
| [CNHL Black 6S 1300 mAh 100C](https://www.myfpvstore.com/batteries/mini-quad-batteries/cnhl-black-series-1300mah-22-2v-6s-100c-lipo-battery) | 1 | 230 g |
| Camera and digital video unit *(est.)* | 1 | 40 g |
| Receiver, wiring, screws *(est.)* | 1 | 20 g |
| **Takeoff weight** | | **548 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 3-6S |
| ✅ OK | ESC current | 21.8 A per motor at full throttle, ESC rated 35 A continuous |
| ✅ OK | Motor current | 21.8 A with this prop, motor peak rating 21.81 A |
| ✅ OK | Battery current | 87 A at full throttle, pack rated 130 A |
| ✅ OK | Propeller clearance | 18 mm between neighbouring prop tips (90 mm props, 108 mm spacing, assuming a regular layout) |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ✅ OK | Stack mounting | ESC 20x20; frame 20x20, 25.5x25.5, 30.5x30.5 |
| ✅ OK | Battery connector | Both XT60 |
| ✅ OK | Thrust-to-weight | 7.4:1, target for this class 3:1 or more |
| ✅ OK | Hover throttle | Below 30 % (lighter than the lowest bench-test point) |

### Notes on the parts

- **SpeedyBee Bee35 frame:** Listings suggest 1800-2300 KV on 6S and a 900-1500 mAh pack. The optional heat sink (15 g) and camera gimbal (28 g) are listed separately.
- **OddityRC 2006 2150KV:** The test table is for samples, per the seller. The recommended ESC is 30 A.
- **SpeedyBee F405 Mini 35A stack (FC + ESC):** Listings give 7.2 g without saying whether that covers the whole stack, so we assume 20 g. XT60 lead assumed. The maker's own shop was not selling it on 27 December 2026, so check other shops for stock.
- **CNHL Black 6S 1300 mAh 100C:** The V2 130C pack is a different, lighter battery (about 209 g).

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=frame) · [Motor](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=motor) · [Propeller](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=prop) · [ESC](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=esc) · [Battery](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=battery) · [Camera](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=camera) · [Video antenna](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=antenna) · [Radio receiver](https://prateek-elec.github.io/drone-build-atlas/#build=cine-35&part=receiver)

## Why this combination

- Ducts let you fly near walls and make contact less damaging. They never make it safe to touch people.
- 2150KV sits inside the 1800-2300KV range listed for this frame on 6S.
- The motor needs under 22 A, so a small 35 A stack has room to spare.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60 lead, capacitor across the pads"| n1["4-in-1 ESC"]
  n1["4-in-1 ESC"] -->|"3 phase wires each"| n2["4 motors"]
  n1["4-in-1 ESC"] -->|"ESC harness: battery voltage, ground, M1-M4, current"| n3["Flight controller"]
  n3["Flight controller"] -->|"Regulated supply, ground, video or UART"| n4["Video transmitter"]
  n3["Flight controller"] -->|"5V, ground, TX, RX"| n5["ELRS receiver"]
  n6["Camera"] -->|"Analog via FC, digital direct"| n4["Video transmitter"]
```

## Setup, in order

1. Before the first power-up, check for a short between battery + and - with a multimeter, then use a smoke stopper.
2. Remove the propellers for every bench step.
3. Set the ESC protocol to DSHOT300 and the motor pole count to 14, then turn on bidirectional DSHOT if your ESC firmware supports it.
4. Check motor order and direction in the Motors tab.
5. Set the receiver protocol to CRSF and confirm every channel moves the right way.
6. Set failsafe to Drop and test it: switch the radio off with props removed.
7. Calibrate voltage against a multimeter. Set the current scale from the ESC maker (400 for the SpeedyBee BLS 60A).
8. Hover for 30 seconds, land, and feel the motors. Too hot to hold means stop and check the tune, filters and props.

## Mistakes to avoid

- Adding a full-size action camera and expecting the same flight time. Try it with the payload slider first.
- Using 4S-only 3000KV motors on 6S. They will overheat.
- Flying in strong wind. Ducts act like sails.

## Other options

- **[SpeedyBee 2006 1950KV motors](https://pyrodrone.com/products/speedybee-2006-1950kv-bee35-3-5-inch-fpv-motor-4-pcs):** Made for this frame. 23 g and 21.6 A peak, but we found no thrust table, so it is not modelled here

## Sources

- <https://www.getfpv.com/speedybee-bee35-3-5-cinewhoop-frame-kit.html>
- <https://pyrodrone.com/collections/3-5-frames/products/speedybee-bee35-3-5-fpv-drone-frame-kit>
- <https://oscarliang.com/speedybee-bee35-cinewhoop>
- <https://rcdrone.top/products/oddityrc-stream-2006-1950kv-high-efficiency-cinematic-motor>
- <https://oscarliang.com/speedybee-f405-mini-fc-stack>
- <https://ardupilot.org/copter/docs/common-speedybeef405-mini.html>
- <https://www.myfpvstore.com/batteries/mini-quad-batteries/cnhl-black-series-1300mah-22-2v-6s-100c-lipo-battery>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml)
