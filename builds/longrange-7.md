<!-- Generated from data/builds/longrange-7.json. Edit that file, then run: node scripts/generate.js -->

# 7 inch Long Range

**Go far, come back.**

![7 inch Long Range](../docs/assets/renders/longrange-7.jpg)

![7 inch Long Range, taken apart, with every part named](../docs/assets/renders/longrange-7-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=longrange-7)

| | |
|---|---|
| Good for | Mountain cruising, Long-range video, Searching large areas |
| Level | Advanced |
| Firmware | Betaflight, INAV or ArduPilot |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 950 g | 16–19 min | 10.2:1 | 169 W | 194 A |

Steady hover to 20 % battery, no extra payload. 116 g of the weight is estimated. Hover is below the lowest bench-test point, so the time is extrapolated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [GEPRC Mark4 7" frame](https://www.hobbyrc.co.uk/geprc-mark4-7-frame-2) | 1 | 121 g |
| [Hobbywing XRotor 2807 1300KV](https://hobbywing.com/en/products/xrotor2807) | 4 | 236 g |
| [HQProp 7x3.5x3](https://www.racedayquads.com/products/hq-prop-durable-7x3-5x3-tri-blade-7-prop-4-pack) | 4 | 35 g |
| [SpeedyBee BLS 60A 4-in-1](https://www.unmannedtechshop.co.uk/products/speedybee-bls-60a-30x30-4-in-1-esc) | 1 | 24 g |
| [SpeedyBee F405 V4](https://www.speedybee.com/speedybee-f405-v4-bls-60a-30x30-fc-esc-stack/) *(est.)* | 1 | 11 g |
| [GNB 6S 3000 mAh 100C](https://www.rotorama.com/product/gnb-3000mah-6s-100c) | 1 | 418 g |
| Camera, video transmitter, antenna *(est.)* | 1 | 50 g |
| GPS, receiver, buzzer, wiring, screws *(est.)* | 1 | 55 g |
| **Takeoff weight** | | **949 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 4-6S |
| ✅ OK | ESC voltage | 6S pack, rated 3-6S |
| ✅ OK | ESC current | 48.5 A per motor at full throttle, ESC rated 60 A continuous, 80 A burst |
| ✅ OK | Motor current | 48.5 A with this prop, motor peak rating 56.7 A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short |
| ✅ OK | Battery current | 194 A at full throttle, pack label 300 A. That is 65 % of the label, and C ratings are often optimistic, so keep full throttle short |
| ✅ OK | Propeller clearance | 31 mm between neighbouring prop tips (178 mm props, 209 mm spacing, assuming a regular layout) |
| ✅ OK | Propeller size | 7 inch, frame listed for up to 7.1 inch |
| ✅ OK | Motor mounting holes | Motor 19x19; frame 16x16, 19x19 |
| ✅ OK | Stack mounting | ESC 30.5x30.5, FC 30.5x30.5; frame 20x20, 30.5x30.5. Compare the pin order of both boards before you plug in the cable between them |
| ✅ OK | Battery connector | Both XT60 |
| ✅ OK | Plug current | Hover 6 A, full throttle 194 A. XT60 is rated 30 A continuous and 60 A for one minute |
| ✅ OK | Thrust-to-weight | 10.2:1, target for this class 4:1 or more |
| ✅ OK | Hover throttle | Below 40 % (lighter than the lowest bench-test point, so flight time is shown as a range) |

### Notes on the parts

- **GEPRC Mark4 7" frame:** Sellers list 121 g, 140 g and 150 g. Many clones use the Mark4 name, so weigh yours.
- **Hobbywing XRotor 2807 1300KV:** Maker limits continuous full throttle to 14 s (HQ7x3.5x3) or 9 s (HQ7x4x3).
- **SpeedyBee BLS 60A 4-in-1:** BLHeli_S firmware. Fit the supplied 1000 uF capacitor. XT60 lead assumed.
- **SpeedyBee F405 V4:** The maker's own shop was not selling it on 27 December 2026, so check other shops for stock. A newer V5 stack exists. It has a different ESC, so check the ESC settings and ArduPilot support before you swap.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=antenna) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=longrange-7&part=receiver)

## Why this combination

- 7 inch props lift more per watt than 5 inch, so the same energy goes further.
- 3.5 pitch props draw 48.5 A at full throttle instead of 56.7 A with 4 pitch, which leaves the ESC more room.
- GPS gives you a rescue mode if the video or radio link drops.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60 lead, capacitor across the pads"| n1["4-in-1 ESC"]
  n1["4-in-1 ESC"] -->|"3 phase wires each"| n2["4 motors"]
  n1["4-in-1 ESC"] -->|"ESC harness: battery voltage, ground, M1-M4, current. Check the pin order in both manuals first"| n3["Flight controller"]
  n3["Flight controller"] -->|"Regulated supply, ground, video or UART"| n4["Video transmitter"]
  n3["Flight controller"] -->|"5V, ground, TX, RX"| n5["ELRS receiver"]
  n6["Camera"] -->|"Analog via FC, digital direct"| n4["Video transmitter"]
  n7["GPS + compass"] -->|"UART and I2C, mounted away from power wires"| n3["Flight controller"]
```

## Setup, in order

1. Build the arms and the bottom plate with the maker's drawing or manual. Put every screw in loosely first, then tighten them all. Leave the top plate off.
2. Screw on the motors. Check the screw length first: no screw may touch the copper windings.
3. Fix the ESC in the frame on its soft rubber mounts. Solder the three wires of each motor to its three pads. Their order does not matter now, because you can reverse a motor later in the settings.
4. Solder the battery lead and the capacitor to the ESC. Red goes to +. The stripe on the capacitor marks minus.
5. Put the flight controller above the ESC on its own soft rubber mounts, with the arrow on the board pointing to the front. If the GPS has an arrow, point that to the front too.
6. Plug in the cable between the ESC and the flight controller. Check the pin order in both manuals first.
7. Connect the receiver, the GPS, the camera and the video transmitter. Fit the video antenna before you power it: without one the transmitter can burn out.
8. Close the frame with the top plate. Leave the propellers off.
9. Before the first power-up, check for a short between battery + and - with a multimeter, then use a smoke stopper.
10. Remove the propellers for every bench step. The next steps are for Betaflight. If you use ArduPilot, follow the setup steps of the 10 inch build from here on.
11. Set the ESC protocol to DSHOT300 and the motor pole count to 14. The SpeedyBee BLS 60A 4-in-1 comes with BLHeli_S firmware. Bidirectional DSHOT and the RPM filter need the free Bluejay firmware, flashed with the online ESC configurator for the exact target it shows. If you are unsure, leave it off.
12. Put the drone on a level surface and calibrate the accelerometer in the Setup tab. Then tilt the drone by hand: the 3D model must tilt the same way. If it does not, correct the board alignment before you go on.
13. Check motor order and direction in the Motors tab.
14. Choose the receiver's serial port: in the Receiver tab in Betaflight 2026.12 or newer, or with Serial RX in the Ports tab in older Betaflight and in INAV. Bind the receiver to your radio; both need the same major ELRS version. Set the receiver protocol to CRSF and confirm every channel moves the right way.
15. Turn on the GPS and choose its serial port, then check outdoors that it finds satellites.
16. In the Modes tab, set one switch to Arm and one to Angle. Angle mode levels the drone when you let go of the stick, so make your first hover in it. Practise Acro, the mode for flips, in a simulator for 5 to 10 hours first.
17. With the propellers off, set failsafe to Drop. Arm, raise the throttle a little, then switch the radio off: the motors must stop. This is only a bench test. If you leave it on Drop, the drone falls when the radio link is lost.
18. Calibrate voltage against a multimeter. For the SpeedyBee BLS 60A, set the current scale to 400 in Betaflight or INAV. In ArduPilot, set BATT_AMP_PERVLT to 25 instead. This sensor cannot show more than about 82 A, so after hard flying trust the voltage, not the mAh.
19. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
20. Unplug the battery. Fit each propeller on a motor that turns its way, with the raised writing facing up. Tighten the nut or the screws.
21. Hover for 30 seconds, land, and feel the motors. Too hot to hold means stop and check the tune, filters and props.
22. Wait for a solid GPS fix before arming. Put GPS Rescue or RTL on a switch. In Betaflight, set the GPS Rescue hover throttle first. Test it high up and close to home, and flip the switch back if anything looks wrong. Never test it by turning the radio off in flight: when the link returns, the drone can disarm and fall. When it works every time, set the radio failsafe to use it: Stage 2 GPS Rescue in Betaflight, RTH in INAV or RTL in ArduPilot. In Betaflight, also set the Stage 1 throttle to about hover, not zero, or the drone can fall before the rescue starts.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Going out until the battery is half empty. A headwind home costs more, so turn around earlier.
- Using a Li-ion pack and full throttle together. Select the Li-ion pack in the calculator and watch the battery check.
- Mounting the GPS beside the video transmitter. It loses satellites.
- Buying goggles last. Camera, video transmitter and goggles must be the same system, so choose the goggles first. Set a video power and channel that are legal where you live.
- Flying where you cannot see the drone. In many countries this needs special permission, even with GPS and a strong radio. With goggles on, you usually need a helper beside you who watches the drone. Check your local rule first.

## Other options

- **[GNB 3000 mAh Li-ion pack](https://pyrodrone.com/collections/long-range-li-ion-batteries/products/gnb-3000mah-6s-10c-li-ion-sony-vtc6-long-range-battery-xt60):** 111 g lighter for the same energy, but only 30 A continuous
- **[HQ 7x4x3 props](https://www.racedayquads.com/products/hq-durable-7x4x3-tri-blade-7-prop-4-pack):** More grip, more current

## Sources

- <https://www.hobbyrc.co.uk/geprc-mark4-7-frame-2>
- <https://www.rotorama.com/product/geprc-mark4-7>
- <https://www.hobbywing.com/uploads/file/20251117/0e29a65434bf2d04b0106639cf5c77c9.pdf>
- <https://www.unmannedtechshop.co.uk/products/speedybee-bls-60a-30x30-4-in-1-esc>
- <https://betaflight.com/docs/wiki/boards/current/SPEEDYBEEF405V4>
- <https://ardupilot.org/plane/docs/common-speedybeef4-v3.html>
- <https://oscarliang.com/speedybee-f405-v4/>
- <https://myfpvstore.com/p4r6>
- <https://www.rotorama.com/product/gnb-3000mah-6s-100c>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
