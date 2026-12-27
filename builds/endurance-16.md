<!-- Generated from data/builds/endurance-16.json. Edit that file, then run: node scripts/generate.js -->

# 16 inch Endurance

**Slow props, long flights.**

![16 inch Endurance](../docs/assets/renders/endurance-16.jpg)

![16 inch Endurance, taken apart, with every part named](../docs/assets/renders/endurance-16-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=endurance-16)

| | |
|---|---|
| Good for | Mapping, Inspection, Search |
| Level | Advanced |
| Firmware | ArduPilot or PX4 |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 3.9 kg | ~26 min | 2.5:1 | 404 W | 59 A |

Steady hover to 20 % battery, carrying 300 g. 150 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [Holybro X650 V2 frame (kit)](https://holybro.com/products/x650-kits) | 1 | 1209 g |
| [T-Motor MN4014 330KV](https://www.ligpower.com/product/mn4014-kv330-motor-navigator-type.html) | 4 | 684 g |
| [T-Motor P16x5.4 carbon](https://www.ligpower.com/product/16x5-4-polish-carbon-fiber-propeller.html) | 4 | 100 g |
| [Holybro Tekko32 F4 45A (kit)](https://www.readymaderc.com/products/details/87186-holybro-tekko32-f4-45a-esc-am32) | 4 | 23 g |
| [Holybro Pixhawk 6C](https://holybro.com/products/pixhawk-6c) | 1 | 59 g |
| [Tattu 6S 10000 mAh 30C](https://www.gensace.de/tattu-10000mah-22-2v-30c-6s1p-lipo-battery-pack-with-xt90-anti-spark-plug.html) | 1 | 1357 g |
| GPS and power module *(est.)* | 1 | 90 g |
| Telemetry, receiver, wiring *(est.)* | 1 | 60 g |
| Payload | 1 | 300 g |
| **Takeoff weight** | | **3883 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 4-8S |
| ✅ OK | ESC voltage | 6S pack, rated 2-6S |
| ✅ OK | ESC current | 14.7 A per motor at full throttle, ESC rated 45 A continuous |
| ✅ OK | Motor current | 14.7 A with this prop, motor peak rating 25 A. A peak rating is for a short time only, sometimes just 6 to 30 seconds, so keep full throttle short |
| ✅ OK | Battery current | 59 A at full throttle, pack limit 70 A (200 A in short bursts) |
| ✅ OK | Propeller clearance | 53 mm between neighbouring prop tips (406 mm props, 460 mm spacing, assuming a regular layout) |
| ✅ OK | Propeller size | 16 inch, frame listed for up to 16 inch |
| ✅ OK | Motor mounting holes | Frame and motors are sold together as a kit |
| ⚠️ Caution | Battery connector | Pack has XT90-S, the drone side is XT60. Change the plug on the drone side, not on the battery: battery wires are always live, and touching them together can start a fire |
| ✅ OK | Plug current | Hover 18 A, full throttle 59 A. All of it flows through the frame's power module, and its XT60 is rated 30 A continuous and 60 A for one minute |
| ✅ OK | Thrust-to-weight | 2.5:1, target for this class 2:1 or more |
| ✅ OK | Hover throttle | About 51 % on the bench-test scale |
| ✅ OK | Frame weight limit | 3.88 kg, limit 6.3 kg |

### Notes on the parts

- **Holybro X650 V2 frame (kit):** Holybro gives about 2000 g for the kit with motors, ESCs and propellers. We took those off, so 1209 g is the frame with its landing gear, power board and lights. The shop says it is designed for 15 to 16 inch propellers. The 6.3 kg limit is Holybro's, at 70 % throttle.
- **T-Motor MN4014 330KV:** Weight includes 600 mm wires (150 g without). Table is for a fixed 22.2 V (6S) and starts at 50 % throttle, so light hover figures are extrapolated. 25 A is the maker's 180 s limit.
- **Holybro Tekko32 F4 45A (kit):** The X650 kit comes with these already fitted. On 6S, Holybro recommends a 330 uF 35 V capacitor on each one.
- **Holybro Pixhawk 6C:** 59.3 g is the version in an aluminium case. The plastic one is 34.6 g.
- **Tattu 6S 10000 mAh 30C:** Tattu says 30C describes the cells only. Its US page limits the same pack with an EC5 plug to 70 A continuous and 200 A pulse, and we use that here.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=battery) · [GPS and compass](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=gps) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=receiver) · [Landing gear](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=gear) · [Payload](https://prateek-elec.github.io/will-it-hover/#build=endurance-16&part=payload)

## Why this combination

- Large, slow props lift far more per watt: about 10 g/W here, against about 3 to 5 g/W for a 5 or 7 inch.
- It is a kit. The motors, ESCs and power board are already on the arms, so there is no soldering. We only swap its 15 inch props for 16 inch ones, for more thrust.
- Holybro publishes a takeoff-weight limit (6.3 kg) and a hover time (about 30 minutes without payload), so we can test our calculator against it.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60. This pack comes with XT90-S, so change the plug on the drone side, never on the live battery"| n1["Power module"]
  n1["Power module"] -->|"XT60"| n2["Power distribution board"]
  n2["Power distribution board"] -->|"XT30 plugs, one each"| n3["4 ESCs"]
  n3["4 ESCs"] -->|"330 µF 35 V on each ESC. Check that yours are fitted"| n4["Capacitors"]
  n1["Power module"] -->|"POWER1: 5V and sensing"| n5["Holybro Pixhawk 6C"]
  n3["4 ESCs"] -->|"Signal and ground to motor outputs"| n5["Holybro Pixhawk 6C"]
  n6["GPS + compass"] -->|"GPS1 port, GPS on a mast"| n5["Holybro Pixhawk 6C"]
  n7["Telemetry radio"] -->|"TELEM1"| n5["Holybro Pixhawk 6C"]
  n8["Receiver"] -->|"RC input for SBUS or PPM. For ELRS or Crossfire in ArduPilot, a free serial port: TX, RX, 5V, ground. PX4 needs a custom firmware for those two"| n5["Holybro Pixhawk 6C"]
```

## Setup, in order

1. Build the kit with the maker's manual. Keep the propellers in the bag until every ground test is done.
2. Remove the propellers. Before the first power-up, check for a short between battery + and - with a multimeter. Then power up through a smoke stopper or a current-limited supply rated for 25.2 V.
3. Load ArduCopter or PX4 and bind the receiver to your radio. For ELRS or Crossfire in ArduPilot, set its serial port first: SERIALx_PROTOCOL 23. In PX4, use an SBUS or PPM receiver in the RC port: ELRS and Crossfire need a custom PX4 firmware. Then calibrate accelerometer, compass and radio. Tilt the drone by hand: the horizon on the screen must follow. *ArduPilot docs: [Accelerometer](https://ardupilot.org/copter/docs/common-accelerometer-calibration.html), [Compass](https://ardupilot.org/copter/docs/common-compass-calibration-in-mission-planner.html), [Radio](https://ardupilot.org/copter/docs/common-radio-control-calibration.html)*
4. Set up the switches on your radio: Stabilize, AltHold and Loiter on one, RTL or Land on another, and Motor Emergency Stop on a third. ArduPilot starts with all six flight modes on Stabilize, so no switch brings the drone back until you do this. Motor Emergency Stop cuts the motors at once, even in the air, so the drone falls: use it only in an emergency or on the ground. Move each switch and check the result on the screen. PX4 calls them Stabilized, Altitude, Position, Return and Kill.
5. Set the frame to Quad X. *ArduPilot docs: [Frame type](https://ardupilot.org/copter/docs/frame-type-configuration.html)*
6. In ArduPilot, open Mission Planner's Initial Parameter Setup and enter your prop size and 6S. It sets filters and battery scaling for the size. *ArduPilot docs: [First tuning values](https://ardupilot.org/copter/docs/setting-up-for-tuning.html)*
7. With the propellers off, set the ESC protocol. DSHOT needs no calibration. With normal PWM, calibrate the ESCs first. *ArduPilot docs: [ESC calibration](https://ardupilot.org/copter/docs/esc-calibration.html)*
8. With the propellers still off, use Motor Test to confirm order and direction. *ArduPilot docs: [Motor order](https://ardupilot.org/copter/docs/connect-escs-and-motors.html)*
9. Check the battery voltage against a multimeter and set the current scale for your sensor. After a flight, compare the mAh used with the mAh your charger puts back, and correct it.
10. Set battery failsafes: warn first, then RTL or land. Test radio-loss failsafe with props removed. *ArduPilot docs: [Battery failsafe](https://ardupilot.org/copter/docs/failsafe-battery.html), [Radio failsafe](https://ardupilot.org/copter/docs/radio-failsafe.html)*
11. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
12. Unplug the battery. Fit the propellers the way the kit manual shows, each on a motor that turns its way.
13. First flight in Stabilize with no payload, then AltHold, then Loiter. Check vibration in the log before any automatic mission. *ArduPilot docs: [Vibration](https://ardupilot.org/copter/docs/common-measuring-vibration.html)*
14. Set up the harmonic notch filter from your first log. When the drone flies steadily in AltHold, run AutoTune in calm air. Then read the log again. *ArduPilot docs: [Notch filter](https://ardupilot.org/copter/docs/common-imu-notch-filtering.html), [AutoTune](https://ardupilot.org/copter/docs/autotune.html)*
15. Now add the payload. Fix it firmly under the centre, hover low first, start with a small part of the weight if you can, and read the log again. If the drone wobbles with the load, tune it again at that weight.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Holding full throttle. The motors can pull about 59 A together, and the plug and wire on the kit's PM02 power module are rated 30 A continuous and 60 A for under one minute. Hover needs about 18 A. Keep full-power climbs short.
- Fitting 17 inch props because they look close enough. The shop lists this frame for 15 to 16 inch.
- Trusting folding arms without checking the locks before each flight.
- Expecting the brochure time with a camera on board. Move the payload slider and see what each 100 g costs.
- Using the same band for control and telemetry. The telemetry radio can deafen the receiver beside it. Use 2.4 GHz for one and 433, 868 or 915 MHz for the other, whichever is legal for you. Wi-Fi on a companion computer also uses 2.4 GHz.
- Flying over people, roads or animals. If one motor, ESC or propeller fails in hover, this drone falls. There is no backup.

## Other options

- **[The kit's own 15x5.5 props](https://holybro.com/products/x650-kits):** Already in the box. They give less thrust, so keep the payload small

## Sources

- <https://docs.holybro.com/drone-development-kit/x650-development-kit/overview>
- <https://www.readymaderc.com/products/details/87062-holybro-x650-frame-kit>
- <https://www.readymaderc.com/products/details/87063-holybro-x650-almost-ready-to-fly-arf-kit>
- <https://www.ligpower.com/product/mn4014-kv330-motor-navigator-type.html>
- <https://cdn.shopify.com/s/files/1/0604/5905/7341/files/Holybro_Tekko32_F4_45A_ESC_SPEC.pdf>
- <https://docs.holybro.com/autopilot/pixhawk-6c>
- <https://docs.holybro.com/autopilot/pixhawk-6c/technical-specification>
- <https://www.gensace.de/tattu-10000mah-22-2v-30c-6s1p-lipo-battery-pack-with-xt90-anti-spark-plug.html>
- <https://genstattu.com/ta-30c-10000-6s1p-ec5.html>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
