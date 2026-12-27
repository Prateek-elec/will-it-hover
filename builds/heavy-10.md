<!-- Generated from data/builds/heavy-10.json. Edit that file, then run: node scripts/generate.js -->

# 10 inch Payload

**Lifts a real camera or a survey sensor.**

![10 inch Payload](../docs/assets/renders/heavy-10.jpg)

![10 inch Payload, taken apart, with every part named](../docs/assets/renders/heavy-10-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=heavy-10)

| | |
|---|---|
| Good for | Mapping camera, Cinema camera, Payload tests |
| Level | Advanced |
| Firmware | ArduPilot or Betaflight |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 2.9 kg | ~12 min | 4.9:1 | 456 W | 257 A |

Steady hover to 20 % battery, carrying 1.0 kg. 241 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [GEPRC Mark4-10 frame](https://team-blacksheep.com/products/product:7652) | 1 | 270 g |
| [T-Motor 3115 900KV](https://uav-en.tmotor.com/2026/Motor_0126/1338.html) | 4 | 445 g |
| [T-Motor C10.5x5x3](https://www.racedayquads.com/products/t-motor-c10-5x5x3-cinematic-macro-prop-2-pack-black) | 4 | 106 g |
| [T-Motor Cine 80A 4-in-1](https://racedayquads.com/collections/all-electronics/products/t-motor-cine-80a-4-8s-30x30-4in1-esc) | 1 | 29 g |
| [SpeedyBee F405 V4](https://www.speedybee.com/speedybee-f405-v4-bls-60a-30x30-fc-esc-stack/) *(est.)* | 1 | 11 g |
| [CNHL Black 6S 5000 mAh 65C](https://chinahobbyline.com/products/cnhl-black-series-5000mah-22-2v-6s-65c-lipo-battery-with-xt90-plug) | 1 | 790 g |
| Camera, video transmitter, antenna *(est.)* | 1 | 60 g |
| GPS, receiver, telemetry, wiring, screws *(est.)* | 1 | 90 g |
| Landing legs *(est.)* | 1 | 80 g |
| Payload | 1 | 1000 g |
| **Takeoff weight** | | **2881 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 4-8S |
| ✅ OK | ESC current | 64.4 A per motor at full throttle, ESC rated 80 A continuous, 90 A burst |
| ✅ OK | Motor current | 64.4 A with this prop, motor peak rating 64.37 A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short |
| ⚠️ Caution | ESC firmware | BLHeli_32. Its maker stopped in June 2024. It still flies and you can change settings, but you cannot update it. For a new build, look for AM32 or BLHeli_S first |
| ✅ OK | Battery current | 257 A at full throttle, pack label 325 A. That is 79 % of the label, and C ratings are often optimistic, so keep full throttle short |
| ✅ OK | Propeller clearance | 36 mm between neighbouring prop tips (267 mm props, 303 mm spacing, assuming a regular layout) |
| ✅ OK | Propeller size | 10.5 inch, frame listed for up to 10.5 inch |
| ✅ OK | Motor mounting holes | Motor 19x19; frame 19x19 |
| ✅ OK | Stack mounting | ESC 30.5x30.5, FC 30.5x30.5; frame 30.5x30.5. Compare the pin order of both boards before you plug in the cable between them |
| ⚠️ Caution | Battery connector | Pack has XT90, the drone side is XT60. Change the plug on the drone side, not on the battery: battery wires are always live, and touching them together can start a fire |
| ✅ OK | Plug current | Hover 20 A, full throttle 257 A. XT90 is rated 45 A continuous and 90 A for one minute |
| ✅ OK | Thrust-to-weight | 4.9:1, target for this class 3:1 or more |
| ✅ OK | Hover throttle | About 33 % on the bench-test scale |
| ❔ Unknown | Frame weight limit | No takeoff-weight limit found for this frame |

### Notes on the parts

- **GEPRC Mark4-10 frame:** The similar Readytosky V2 also lists 270 g; another clone lists about 227 g.
- **T-Motor 3115 900KV:** Maker recommends a 70 A ESC and a 10.5 inch X4 frame. The Power column in the maker's table is shaft output, so we use measured volts x amps for battery power.
- **T-Motor Cine 80A 4-in-1:** Often out of stock. T-Motor and most shops list BLHeli_32 firmware; one shop lists AM32, so check yours. The NewBeeDrone Hummingbird 305 80A runs AM32, but its 80 A rating is only for 10 seconds.
- **SpeedyBee F405 V4:** The maker's own shop was not selling it on 27 December 2026, so check other shops for stock. A newer V5 stack exists. It has a different ESC, so check the ESC settings and ArduPilot support before you swap.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=antenna) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=receiver) · [Landing gear](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=gear) · [Payload](https://prateek-elec.github.io/will-it-hover/#build=heavy-10&part=payload)

## Why this combination

- T-Motor tested this motor and prop together and recommends a 10.5 inch frame for it.
- The motor can pull 64 A, so 55 A and 60 A stacks are out. This ESC is rated 80 A.
- With 1 kg on board it hovers at about a third of full throttle, so it has power left for wind.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT90 lead (the ESC comes with XT60, so change it), 10 AWG or thicker, capacitor across the pads"| n1["4-in-1 ESC"]
  n1["4-in-1 ESC"] -->|"3 phase wires each"| n2["4 motors"]
  n1["4-in-1 ESC"] -->|"ESC harness: battery voltage, ground, M1-M4, current. The two boards are different brands, so compare both pin diagrams first and move wires in the plug if they differ. A wrong pin can destroy the flight controller"| n3["Flight controller"]
  n3["Flight controller"] -->|"Regulated supply, ground, video or UART"| n4["Video transmitter"]
  n3["Flight controller"] -->|"5V, ground, TX, RX"| n5["ELRS receiver"]
  n6["Camera"] -->|"Analog via FC, digital direct"| n4["Video transmitter"]
  n7["GPS + compass"] -->|"UART and I2C, on a mast"| n3["Flight controller"]
  n8["Telemetry radio"] -->|"Free UART: 5V, ground, TX, RX"| n3["Flight controller"]
```

## Setup, in order

1. Build the arms and the bottom plate with the maker's drawing or manual. Put every screw in loosely first, then tighten them all. Leave the top plate off.
2. Screw on the motors. Check the screw length first: no screw may touch the copper windings.
3. Fix the ESC in the frame on its soft rubber mounts. Solder the three wires of each motor to its three pads. Their order does not matter now, because you can reverse a motor later in the settings.
4. Solder the battery lead and the capacitor to the ESC. Red goes to +. The stripe on the capacitor marks minus.
5. Put the flight controller above the ESC on its own soft rubber mounts, with the arrow on the board pointing to the front. If the GPS has an arrow, point that to the front too.
6. Plug in the cable between the ESC and the flight controller. The two boards are different brands, so compare both pin diagrams first and move wires in the plug if they differ. A wrong pin can destroy the flight controller.
7. Connect the receiver, the GPS, the telemetry radio, the camera and the video transmitter. Fit every antenna before you power them: a transmitter without one can burn out.
8. Fit the landing legs. Leave the payload off until the empty drone flies well.
9. Close the frame with the top plate. Leave the propellers off.
10. Remove the propellers. Before the first power-up, check for a short between battery + and - with a multimeter. Then power up through a smoke stopper or a current-limited supply rated for 25.2 V.
11. Load ArduCopter (the speedybeef4v4 firmware) and bind the receiver to your radio. For ELRS or Crossfire, set its serial port first: SERIALx_PROTOCOL 23. Then calibrate accelerometer, compass and radio. Tilt the drone by hand: the horizon on the screen must follow. *ArduPilot docs: [Accelerometer](https://ardupilot.org/copter/docs/common-accelerometer-calibration.html), [Compass](https://ardupilot.org/copter/docs/common-compass-calibration-in-mission-planner.html), [Radio](https://ardupilot.org/copter/docs/common-radio-control-calibration.html)*
12. Set up the switches on your radio: Stabilize, AltHold and Loiter on one, RTL or Land on another, and Motor Emergency Stop on a third. ArduPilot starts with all six flight modes on Stabilize, so no switch brings the drone back until you do this. Motor Emergency Stop cuts the motors at once, even in the air, so the drone falls: use it only in an emergency or on the ground. Move each switch and check the result on the screen.
13. Set the frame to Quad and keep the type on BetaFlightX (FRAME_TYPE 12). That matches the M1 to M4 wiring of this board. If you change it to X, the motor outputs no longer match and the drone flips at takeoff. *ArduPilot docs: [Frame type](https://ardupilot.org/copter/docs/frame-type-configuration.html)*
14. In ArduPilot, open Mission Planner's Initial Parameter Setup and enter your prop size and 6S. It sets filters and battery scaling for the size. *ArduPilot docs: [First tuning values](https://ardupilot.org/copter/docs/setting-up-for-tuning.html)*
15. With the propellers off, set the ESC protocol. DSHOT needs no calibration. With normal PWM, calibrate the ESCs first. *ArduPilot docs: [ESC calibration](https://ardupilot.org/copter/docs/esc-calibration.html)*
16. Set a video power and channel that are legal where you live.
17. With the propellers still off, use Motor Test to confirm order and direction. *ArduPilot docs: [Motor order](https://ardupilot.org/copter/docs/connect-escs-and-motors.html)*
18. Check the battery voltage against a multimeter and set the current scale for your sensor. After a flight, compare the mAh used with the mAh your charger puts back, and correct it.
19. Set battery failsafes: warn first, then RTL or land. Test radio-loss failsafe with props removed. *ArduPilot docs: [Battery failsafe](https://ardupilot.org/copter/docs/failsafe-battery.html), [Radio failsafe](https://ardupilot.org/copter/docs/radio-failsafe.html)*
20. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
21. Unplug the battery. Fit each propeller on a motor that turns its way, with the raised writing facing up. Tighten the nut or the screws.
22. First flight in Stabilize with no payload, then AltHold, then Loiter. Check vibration in the log before any automatic mission. *ArduPilot docs: [Vibration](https://ardupilot.org/copter/docs/common-measuring-vibration.html)*
23. Set up the harmonic notch filter from your first log. When the drone flies steadily in AltHold, run AutoTune in calm air. Then read the log again. *ArduPilot docs: [Notch filter](https://ardupilot.org/copter/docs/common-imu-notch-filtering.html), [AutoTune](https://ardupilot.org/copter/docs/autotune.html)*
24. Now add the payload. Fix it firmly under the centre, hover low first, start with a small part of the weight if you can, and read the log again. If the drone wobbles with the load, tune it again at that weight.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Using a 5 inch tune. Large props need lower filter settings and their own gains.
- Keeping the XT60 lead. This pack has an XT90 plug. Full throttle asks for about 257 A, far above even the 90 A one-minute rating of an XT90. Hover needs about 20 A. Use full throttle for a second or two, never for a long climb.
- Flying without landing legs. This frame comes with thin foam pads only, and the payload hangs below it. Add legs that reach at least 20 mm below the payload.
- Hanging the payload loosely. It swings and the controller fights it.
- Using the same band for control and telemetry. The telemetry radio can deafen the receiver beside it. Use 2.4 GHz for one and 433, 868 or 915 MHz for the other, whichever is legal for you. Wi-Fi on a companion computer also uses 2.4 GHz.
- Flying over people, roads or animals. If one motor, ESC or propeller fails in hover, this drone falls. There is no backup.

## Other options

- **[NewBeeDrone Hummingbird 305 80A ESC](https://www.rotorama.com/product/newbeedrone-hummingbird-305-4in1-esc-80a-3-8s-am32):** 14.5 g and easier to find. Confirm which voltage version you get

## Sources

- <https://team-blacksheep.com/products/product:7652>
- <https://rotorama.com/product/readytosky-mark4-10-v2>
- <https://uav-en.tmotor.com/2026/Motor_0126/1338.html>
- <https://racedayquads.com/collections/all-electronics/products/t-motor-cine-80a-4-8s-30x30-4in1-esc>
- <https://betaflight.com/docs/wiki/boards/current/SPEEDYBEEF405V4>
- <https://ardupilot.org/plane/docs/common-speedybeef4-v3.html>
- <https://oscarliang.com/speedybee-f405-v4/>
- <https://chinahobbyline.com/products/cnhl-black-series-5000mah-22-2v-6s-65c-lipo-battery-with-xt90-plug>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
