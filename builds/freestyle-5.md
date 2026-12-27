<!-- Generated from data/builds/freestyle-5.json. Edit that file, then run: node scripts/generate.js -->

# 5 inch Freestyle

**A popular size, with cheap parts and many guides.**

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
| 610 g | 9–12 min | 9.9:1 | 127 W | 141 A |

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
| ✅ OK | Motor current | 35.3 A with this prop, motor peak rating 39.3 A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short |
| ✅ OK | Battery current | 141 A at full throttle, pack label 210 A. That is 67 % of the label, and C ratings are often optimistic, so keep full throttle short |
| ✅ OK | Propeller clearance | 16 mm between neighbouring prop tips (130 mm props, 145 mm spacing) |
| ✅ OK | Propeller size | 5.1 inch, frame listed for up to 5.2 inch |
| ✅ OK | Motor mounting holes | Motor 16x16; frame 16x16, 19x19 |
| ✅ OK | Stack mounting | ESC 30.5x30.5, FC 30.5x30.5; frame 20x20, 30.5x30.5. Compare the pin order of both boards before you plug in the cable between them |
| ✅ OK | Battery connector | Both XT60 |
| ✅ OK | Plug current | Hover 5 A, full throttle 141 A. XT60 is rated 30 A continuous and 60 A for one minute |
| ✅ OK | Thrust-to-weight | 9.9:1, target for this class 5:1 or more |
| ✅ OK | Hover throttle | Below 50 % (lighter than the lowest bench-test point, so flight time is shown as a range) |

### Notes on the parts

- **TBS Source One V5 5" frame:** 6 mm arms. The motors are 173 mm apart side to side and 145 mm front to back, from the maker's own V5 drawing. The slots fit motors with 16x16 to 19x19 M3 holes. The V5 drawings are in an older version of the GitHub page and carry no licence.
- **T-Motor P2207 V2 1950KV:** Maker's table starts at 50 % throttle, so light hover figures are extrapolated.
- **SpeedyBee BLS 60A 4-in-1:** BLHeli_S firmware. Fit the supplied 1000 uF capacitor. XT60 lead assumed.
- **SpeedyBee F405 V4:** The maker's own shop was not selling it on 27 December 2026, so check other shops for stock. A newer V5 stack exists. It has a different ESC, so check the ESC settings and ArduPilot support before you swap.
- **Tattu R-Line V5 6S 1400 mAh 150C:** Three listings agree on 222 g. The US maker page allows 20 g either way.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=antenna) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=receiver)

## Why this combination

- Parts for this size are the cheapest and easiest to find, so repairs are quick.
- The maker's V5 frame drawings are public, in an older version of its GitHub page, so you can check every size. Spare arms are cheap and easy to find.
- The 60 A ESC runs well below its limit, which helps it survive crashes.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60 lead, capacitor across the pads"| n1["4-in-1 ESC"]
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
11. Set the ESC protocol to DSHOT300 and the motor pole count to 14. The SpeedyBee BLS 60A 4-in-1 comes with BLHeli_S firmware. Bidirectional DSHOT and the RPM filter need the free Bluejay firmware, flashed with the online ESC configurator for the exact target it shows. If you are unsure, leave it off.
12. Put the drone on a level surface and calibrate the accelerometer in the Setup tab. Then tilt the drone by hand: the 3D model must tilt the same way. If it does not, correct the board alignment before you go on.
13. Check motor order and direction in the Motors tab.
14. Choose the receiver's serial port: in the Receiver tab in Betaflight 2026.12 or newer, or with Serial RX in the Ports tab in older Betaflight and in INAV. Bind the receiver to your radio; both need the same major ELRS version. Set the receiver protocol to CRSF and confirm every channel moves the right way.
15. In the Modes tab, set one switch to Arm and one to Angle. Angle mode levels the drone when you let go of the stick, so make your first hover in it. Practise Acro, the mode for flips, in a simulator for 5 to 10 hours first.
16. Set failsafe to Drop and test it with the propellers off: arm, raise the throttle a little, then switch the radio off. The motors must stop.
17. Calibrate voltage against a multimeter. For the SpeedyBee BLS 60A, set the current scale to 400 in Betaflight or INAV. This sensor cannot show more than about 82 A, so after hard flying trust the voltage, not the mAh.
18. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
19. Unplug the battery. Fit each propeller on a motor that turns its way, with the raised writing facing up. Tighten the nut or the screws.
20. Hover for 30 seconds, land, and feel the motors. Too hot to hold means stop and check the tune, filters and props.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Motor screws that are too long. They touch the windings and burn the motor.
- Leaving out the capacitor. Voltage spikes kill flight controllers and add video noise.
- Fitting propellers on the wrong corner: it flips on takeoff. Fitting them upside down: the lift is weak and it may tip over.
- Buying goggles last. Camera, video transmitter and goggles must be the same system, so choose the goggles first. Set a video power and channel that are legal where you live.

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
