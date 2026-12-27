<!-- Generated from data/builds/freestyle-5.json. Edit that file, then run: node scripts/generate.js -->

# 5 inch Freestyle

**The one everyone builds first, for good reason.**

![5 inch Freestyle](../docs/assets/renders/freestyle-5.jpg)

![5 inch Freestyle, taken apart, with every part named](../docs/assets/renders/freestyle-5-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5)

| | |
|---|---|
| Good for | Freestyle, Racing practice, Action camera |
| Level | Intermediate |
| Firmware | Betaflight |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 610 g | ~12 min | 10.1:1 | 127 W | 141 A |

Steady hover to 20 % battery, no extra payload. 91 g of the weight is estimated. Hover is below the lowest bench-test point, so the time is extrapolated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [TBS Source One V5 5" frame](https://www.racedayquads.com/products/tbs-source-one-v5-5-freestyle-long-range-frame) | 1 | 124 g |
| [T-Motor P2207 V2 1950KV](https://www.ligpower.com/product/p2207-v2-kv1950-fpv-motor.html) | 4 | 135 g |
| [T-Motor T5146 3-blade](https://pyrodrone.com/collections/t-motor-products/products/t-motor-t5146-propeller-set-of-4) | 4 | 20 g |
| [SpeedyBee BLS 60A 4-in-1](https://www.unmannedtechshop.co.uk/products/speedybee-bls-60a-30x30-4-in-1-esc) | 1 | 24 g |
| [SpeedyBee F405 V4](https://www.speedybee.com/speedybee-f405-v4-bls-60a-30x30-fc-esc-stack/) *(est.)* | 1 | 11 g |
| [Tattu R-Line V5 6S 1400 mAh 150C](https://gensace.de/products/tattu-r-line-version-5-0-1400mah-22-2v-150c-6s1p-lipo-battery-pack-with-xt60-plug) | 1 | 222 g |
| Camera, video transmitter, antenna *(est.)* | 1 | 45 g |
| Receiver, wiring, screws, straps *(est.)* | 1 | 35 g |
| **Takeoff weight** | | **614 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 3-6S |
| ✅ OK | ESC current | 35.3 A per motor at full throttle, ESC rated 60 A continuous, 80 A burst |
| ✅ OK | Motor current | 35.3 A with this prop, motor peak rating 39.3 A |
| ✅ OK | Battery current | 141 A at full throttle, pack rated 210 A |
| ✅ OK | Propeller clearance | 30 mm between neighbouring prop tips (130 mm props, 160 mm spacing, assuming a regular layout) |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ✅ OK | Stack mounting | ESC 30.5x30.5, FC 30.5x30.5; frame 20x20, 30.5x30.5 |
| ✅ OK | Battery connector | Both XT60 |
| ✅ OK | Thrust-to-weight | 10.1:1, target for this class 5:1 or more |
| ✅ OK | Hover throttle | Below 50 % (lighter than the lowest bench-test point) |

### Notes on the parts

- **TBS Source One V5 5" frame:** Open-source frame with 6 mm arms. 16x16 M3 motor holes are listed for the later V6; we could not confirm the V5 pattern.
- **T-Motor P2207 V2 1950KV:** Maker's table starts at 50 % throttle, so light hover figures are extrapolated.
- **SpeedyBee BLS 60A 4-in-1:** BLHeli_S firmware. Fit the supplied 1000 uF capacitor. XT60 lead assumed.
- **SpeedyBee F405 V4:** The maker's own shop was not selling it on 27 December 2026, so check other shops for stock.
- **Tattu R-Line V5 6S 1400 mAh 150C:** Three listings agree on 222 g. The US maker page allows 20 g either way.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=antenna) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=receiver)

## Why this combination

- Parts for this size are the cheapest and easiest to find, so repairs are quick.
- The frame is open source: you can cut your own replacement arms.
- The 60 A ESC runs well below its limit, which helps it survive crashes.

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

- Motor screws that are too long. They touch the windings and burn the motor.
- Leaving out the capacitor. Voltage spikes kill flight controllers and add video noise.
- Fitting props upside down or on the wrong corner. It flips on takeoff.

## Other options

- **[T-Hobby 2207 with T5147](https://www.ligpower.com/product/black-friday-2207-fpv-motor.html):** More thrust, but draws up to 46.7 A per motor. Swap it in the calculator

## Sources

- <https://www.racedayquads.com/products/tbs-source-one-v5-5-freestyle-long-range-frame>
- <https://oscarliang.com/source-one-v5>
- <https://www.ligpower.com/product/p2207-v2-kv1950-fpv-motor.html>
- <https://www.unmannedtechshop.co.uk/products/speedybee-bls-60a-30x30-4-in-1-esc>
- <https://betaflight.com/docs/wiki/boards/current/SPEEDYBEEF405V4>
- <https://ardupilot.org/plane/docs/common-speedybeef4-v3.html>
- <https://oscarliang.com/speedybee-f405-v4/>
- <https://gensace.de/products/tattu-r-line-version-5-0-1400mah-22-2v-150c-6s1p-lipo-battery-pack-with-xt60-plug>
- <https://genstattu.com/tattu-r-line-version-5-0-1400mah-6s-150c-22-2v-lipo-battery-pack-with-xt60-plug/>
- <https://www.racedayquads.com/products/copy-of-tattu-r-line-version-4-0-22-2v-6s-1400mah-130c-lipo-battery-xt60>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
