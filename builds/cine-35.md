<!-- Generated from data/builds/cine-35.json. Edit that file, then run: node scripts/generate.js -->

# 3.5 inch Cinewhoop

**Smooth video in tight spaces.**

![3.5 inch Cinewhoop](../docs/assets/renders/cine-35.jpg)

![3.5 inch Cinewhoop, taken apart, with every part named](../docs/assets/renders/cine-35-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=cine-35)

| | |
|---|---|
| Good for | Real estate video, Indoor fly-throughs, Travel |
| Level | Intermediate |
| Firmware | Betaflight |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 550 g | 7–8 min | 6.4:1 | 170 W | 87 A |

Steady hover to 20 % battery, no extra payload. 80 g of the weight is estimated. Hover is below the lowest bench-test point, so the time is extrapolated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [SpeedyBee Bee35 frame](https://www.speedybee.com/speedybee-bee35-3-5-inch-frame/) | 1 | 138 g |
| [OddityRC 2006 2150KV](https://cubefpv.com/product/motor-oddityrc-stream-2006-2150kv/) | 4 | 88 g |
| [Gemfan D90 3-blade](https://pyrodrone.com/products/gemfan-d90-ducted-durable-3-blade-t-mount-5mm-2cw-2ccw-choose-color) | 4 | 9 g |
| [SpeedyBee F405 Mini 35A stack (FC + ESC)](https://www.speedybee.com/speedybee-f405-mini-bls-35a-20x20-stack/) *(est.)* | 1 | 20 g |
| [CNHL Black 6S 1300 mAh 100C](https://www.myfpvstore.com/batteries/mini-quad-batteries/cnhl-black-series-1300mah-22-2v-6s-100c-lipo-battery) | 1 | 230 g |
| Camera and digital video unit *(est.)* | 1 | 40 g |
| Receiver, wiring, screws *(est.)* | 1 | 20 g |
| **Takeoff weight** | | **546 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 3-6S |
| ✅ OK | ESC current | 21.8 A per motor at full throttle, ESC rated 35 A continuous, 45 A burst |
| ✅ OK | Motor current | 21.8 A with this prop, motor peak rating 21.81 A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short |
| ✅ OK | Battery current | 87 A at full throttle, pack label 130 A. That is 67 % of the label, and C ratings are often optimistic, so keep full throttle short |
| ✅ OK | Propeller clearance | 18 mm between neighbouring prop tips (90 mm props, 108 mm spacing, assuming a regular layout) |
| ✅ OK | Propeller size | 3.54 inch, frame listed for up to 3.55 inch |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ✅ OK | Stack mounting | ESC 20x20; frame 20x20, 25.5x25.5, 30.5x30.5 |
| ⚠️ Caution | Battery connector | Pack has XT60, the drone side is XT30. Change the plug on the drone side, not on the battery: battery wires are always live, and touching them together can start a fire |
| ✅ OK | Plug current | Hover 7 A, full throttle 87 A. XT60 is rated 30 A continuous and 60 A for one minute |
| ✅ OK | Thrust-to-weight | 6.4:1, target for this class 3:1 or more |
| ✅ OK | Hover throttle | Below 30 % (lighter than the lowest bench-test point, so flight time is shown as a range) |

### Notes on the parts

- **SpeedyBee Bee35 frame:** Listings suggest 1800-2300 KV on 6S and a 900-1500 mAh pack. The optional heat sink (15 g) and camera gimbal (28 g) are listed separately.
- **OddityRC 2006 2150KV:** The test table is for samples, per the seller. The recommended ESC is 30 A.
- **SpeedyBee F405 Mini 35A stack (FC + ESC):** The two boards weigh about 15 g. We count 20 g with screws and wires. It comes with a small XT30 lead. The 45 A burst is for 5 seconds. The maker's own shop was not selling it on 27 December 2026, so check other shops for stock.
- **CNHL Black 6S 1300 mAh 100C:** The V2 130C pack is a different, lighter battery (about 209 g).

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=esc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=antenna) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=cine-35&part=receiver)

## Why this combination

- Ducts let you fly near walls and make contact less damaging. They never make it safe to touch people.
- 2150KV sits inside the 1800-2300KV range listed for this frame on 6S.
- The motor needs under 22 A, so a small 35 A stack has room to spare.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60 lead (the ESC comes with XT30, so change it), capacitor across the pads"| n1["4-in-1 ESC"]
  n1["4-in-1 ESC"] -->|"3 phase wires each"| n2["4 motors"]
  n1["4-in-1 ESC"] -->|"ESC harness: battery voltage, ground, M1-M4, current. Check the pin order in both manuals first"| n3["Flight controller"]
  n3["Flight controller"] -->|"Regulated supply, ground, video or UART"| n4["Video transmitter"]
  n3["Flight controller"] -->|"5V, ground, TX, RX"| n5["ELRS receiver"]
  n6["Camera"] -->|"Analog via FC, digital direct"| n4["Video transmitter"]
```

## Setup, in order

1. Build the arms and the bottom plate with the maker's drawing or manual. Put every screw in loosely first, then tighten them all. Leave the top plate off.
2. Screw on the motors. Check the screw length first: no screw may touch the copper windings.
3. Fix the ESC in the frame on its soft rubber mounts. Solder the three wires of each motor to its three pads. Their order does not matter now, because you can reverse a motor later in the settings.
4. Solder the battery lead and the capacitor to the ESC. Red goes to +. The stripe on the capacitor marks minus.
5. Put the flight controller above the ESC on its own soft rubber mounts, with the arrow on the board pointing to the front.
6. Plug in the cable between the ESC and the flight controller. Check the pin order in both manuals first.
7. Connect the receiver, the camera and the video transmitter. Fit the video antenna before you power it: without one the transmitter can burn out.
8. Close the frame with the top plate. Leave the propellers off.
9. Before the first power-up, check for a short between battery + and - with a multimeter, then use a smoke stopper.
10. Remove the propellers for every bench step.
11. Set the ESC protocol to DSHOT300 and the motor pole count to 14. The SpeedyBee F405 Mini 35A stack (FC + ESC) comes with BLHeli_S firmware. Bidirectional DSHOT and the RPM filter need the free Bluejay firmware, flashed with the online ESC configurator for the exact target it shows. If you are unsure, leave it off.
12. Put the drone on a level surface and calibrate the accelerometer in the Setup tab. Then tilt the drone by hand: the 3D model must tilt the same way. If it does not, correct the board alignment before you go on.
13. Check motor order and direction in the Motors tab.
14. Choose the receiver's serial port: in the Receiver tab in Betaflight 2026.12 or newer, or with Serial RX in the Ports tab in older Betaflight and in INAV. Bind the receiver to your radio; both need the same major ELRS version. Set the receiver protocol to CRSF and confirm every channel moves the right way.
15. In the Modes tab, set one switch to Arm and one to Angle. Angle mode levels the drone when you let go of the stick, so make your first hover in it. Practise Acro, the mode for flips, in a simulator for 5 to 10 hours first.
16. Set failsafe to Drop and test it with the propellers off: arm, raise the throttle a little, then switch the radio off. The motors must stop.
17. Calibrate voltage against a multimeter. For the SpeedyBee F405 Mini 35A stack, start with current scale 250 and offset -500. Then compare the mAh used with the mAh your charger puts back, and correct the scale.
18. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
19. Unplug the battery. Fit each propeller on a motor that turns its way, with the raised writing facing up. Tighten the nut or the screws.
20. Hover for 30 seconds, land, and feel the motors. Too hot to hold means stop and check the tune, filters and props.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Adding a full-size action camera and expecting the same flight time. Try it with the payload slider first.
- Using 4S-only 3000KV motors on 6S. They will overheat.
- Flying in strong wind. Ducts act like sails.
- Buying goggles last. Camera, video transmitter and goggles must be the same system, so choose the goggles first. Set a video power and channel that are legal where you live.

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

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
