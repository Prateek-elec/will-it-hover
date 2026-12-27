<!-- Generated from data/builds/heavy-10.json. Edit that file, then run: node scripts/generate.js -->

# 10 inch Payload

**Lifts a real camera or a survey sensor.**

![10 inch Payload](../docs/assets/renders/heavy-10.jpg)

![10 inch Payload, taken apart, with every part named](../docs/assets/renders/heavy-10-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10)

| | |
|---|---|
| Good for | Mapping camera, Cinema camera, Payload tests |
| Level | Advanced |
| Firmware | ArduPilot or Betaflight |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 2.8 kg | ~12 min | 5.0:1 | 433 W | 257 A |

Steady hover to 20 % battery, carrying 1.0 kg. 241 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [GEPRC Mark4-10 frame](https://team-blacksheep.com/products/product:7652) | 1 | 270 g |
| [T-Motor 3115 900KV](https://uav-en.tmotor.com/2026/Motor_0126/1338.html) | 4 | 445 g |
| [T-Motor C10.5x5x3](https://www.racedayquads.com/products/t-motor-c10-5x5x3-cinematic-macro-prop-2-pack-black) *(est.)* | 4 | 80 g |
| [T-Motor Cine 80A 4-in-1](https://racedayquads.com/collections/all-electronics/products/t-motor-cine-80a-4-8s-30x30-4in1-esc) | 1 | 29 g |
| [SpeedyBee F405 V4](https://www.speedybee.com/speedybee-f405-v4-bls-60a-30x30-fc-esc-stack/) *(est.)* | 1 | 11 g |
| [CNHL Black 6S 5000 mAh 65C](https://chinahobbyline.com/products/cnhl-black-series-5000mah-22-2v-6s-65c-lipo-battery-with-xt90-plug) | 1 | 790 g |
| Camera, video transmitter, antenna *(est.)* | 1 | 60 g |
| GPS, receiver, telemetry, wiring, screws *(est.)* | 1 | 90 g |
| Payload | 1 | 1000 g |
| **Takeoff weight** | | **2775 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 4-8S |
| ✅ OK | ESC current | 64.4 A per motor at full throttle, ESC rated 80 A continuous, 90 A burst |
| ✅ OK | Motor current | 64.4 A with this prop, motor peak rating 64.37 A |
| ✅ OK | Battery current | 257 A at full throttle, pack rated 325 A |
| ✅ OK | Propeller clearance | 36 mm between neighbouring prop tips (267 mm props, 303 mm spacing, assuming a regular layout) |
| ✅ OK | Motor mounting holes | Motor 19x19; frame 19x19 |
| ✅ OK | Stack mounting | ESC 30.5x30.5, FC 30.5x30.5; frame 30.5x30.5 |
| ⚠️ Caution | Battery connector | Pack has XT90, ESC lead is XT60. Re-solder one to match, sized for the current |
| ✅ OK | Thrust-to-weight | 5.0:1, target for this class 3:1 or more |
| ✅ OK | Hover throttle | About 32 % on the bench-test scale |
| ❔ Unknown | Frame weight limit | No takeoff-weight limit found for this frame |

### Notes on the parts

- **GEPRC Mark4-10 frame:** The similar Readytosky V2 also lists 270 g; another clone lists about 227 g.
- **T-Motor 3115 900KV:** Maker recommends a 70 A ESC and a 10.5 inch X4 frame. The Power column in the maker's table is shaft output, so we use measured volts x amps for battery power.
- **T-Motor Cine 80A 4-in-1:** Often out of stock. The NewBeeDrone Hummingbird 305 80A is an alternative, but its listings disagree on voltage (2-6S or 3-8S).
- **SpeedyBee F405 V4:** The maker's own shop was not selling it on 27 December 2026, so check other shops for stock.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=frame) · [Motor](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=motor) · [Propeller](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=prop) · [ESC](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=esc) · [Flight controller](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=fc) · [Battery](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=battery) · [Camera](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=camera) · [Video antenna](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=antenna) · [Radio receiver](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=receiver) · [Payload](https://prateek-elec.github.io/drone-build-atlas/#build=heavy-10&part=payload)

## Why this combination

- T-Motor tested this motor and prop together and recommends a 10.5 inch frame for it.
- The motor can pull 64 A, so 55 A and 60 A stacks are out. This ESC is rated 80 A.
- With 1 kg on board it hovers at about a third of full throttle, so it has power left for wind.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"XT60 lead, capacitor across the pads"| n1["4-in-1 ESC"]
  n1["4-in-1 ESC"] -->|"3 phase wires each"| n2["4 motors"]
  n1["4-in-1 ESC"] -->|"ESC harness: battery voltage, ground, M1-M4, current"| n3["Flight controller"]
  n3["Flight controller"] -->|"Regulated supply, ground, video or UART"| n4["Video transmitter"]
  n3["Flight controller"] -->|"5V, ground, TX, RX"| n5["ELRS receiver"]
  n6["Camera"] -->|"Analog via FC, digital direct"| n4["Video transmitter"]
  n7["GPS + compass"] -->|"UART and I2C, on a mast"| n3["Flight controller"]
```

## Setup, in order

1. Load ArduCopter or PX4, then calibrate accelerometer, compass and radio. *ArduPilot docs: [Accelerometer](https://ardupilot.org/copter/docs/common-accelerometer-calibration.html), [Compass](https://ardupilot.org/copter/docs/common-compass-calibration-in-mission-planner.html), [Radio](https://ardupilot.org/copter/docs/common-radio-control-calibration.html)*
2. Set the frame to Quad X. *ArduPilot docs: [Frame type](https://ardupilot.org/copter/docs/frame-type-configuration.html)*
3. In ArduPilot, open Mission Planner's Initial Parameter Setup and enter your prop size and 6S. It sets filters and battery scaling for the size. *ArduPilot docs: [First tuning values](https://ardupilot.org/copter/docs/setting-up-for-tuning.html)*
4. Remove propellers, then use Motor Test to confirm order and direction. *ArduPilot docs: [Motor order](https://ardupilot.org/copter/docs/connect-escs-and-motors.html)*
5. Set battery failsafes: warn first, then RTL or land. Test radio-loss failsafe with props removed. *ArduPilot docs: [Battery failsafe](https://ardupilot.org/copter/docs/failsafe-battery.html), [Radio failsafe](https://ardupilot.org/copter/docs/radio-failsafe.html)*
6. First flight in Stabilize, then AltHold, then Loiter. Check vibration in the log before any automatic mission. *ArduPilot docs: [Vibration](https://ardupilot.org/copter/docs/common-measuring-vibration.html)*
7. Run AutoTune in calm air, then read the log again. *ArduPilot docs: [AutoTune](https://ardupilot.org/copter/docs/autotune.html)*

## Mistakes to avoid

- Using a 5 inch tune. Large props need lower filter settings and lower gains.
- Keeping the XT60 lead. This pack has an XT90 plug, and the full-throttle current is over 250 A.
- Hanging the payload loosely. It swings and the controller fights it.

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

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml)
