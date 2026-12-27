<!-- Generated from data/builds/endurance-17.json. Edit that file, then run: node scripts/generate.js -->

# 17 inch Endurance

**Slow props, long flights.**

![17 inch Endurance](../docs/assets/renders/endurance-17.jpg)

![17 inch Endurance, taken apart, with every part named](../docs/assets/renders/endurance-17-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17)

| | |
|---|---|
| Good for | Mapping, Inspection, Search |
| Level | Advanced |
| Firmware | ArduPilot or PX4 |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 3.2 kg | ~35 min | 4.4:1 | 300 W | 106 A |

Steady hover to 20 % battery, carrying 300 g. 567 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [Tarot 650 folding frame (TL65B01)](https://hobbyking.com/en_us/tarot-fy650-iron-man-650-quad-copter-carbon-kit-tl65b01.html) | 1 | 476 g |
| [T-Motor MN5008 340KV](https://www.ligpower.com/product/mn5008-kv340-motor-antigravity-type.html) | 4 | 540 g |
| [T-Motor P17x5.8 carbon](https://uavgarage.com/product/t-motor-p17x5-8-propeller-cw-ccw/) *(est.)* | 4 | 112 g |
| [T-Motor AIR 40A](https://store.tmotor.com/goods.php?id=368) *(est.)* | 4 | 120 g |
| [Holybro Pixhawk 6C](https://holybro.com/products/pixhawk-6c) *(est.)* | 1 | 45 g |
| [Tattu 6S 10000 mAh 30C](https://www.gensace.de/tattu-10000mah-22-2v-30c-6s1p-lipo-battery-pack-with-xt90-anti-spark-plug.html) | 1 | 1357 g |
| GPS, power module, distribution board *(est.)* | 1 | 110 g |
| Telemetry, receiver, wiring, landing gear *(est.)* | 1 | 180 g |
| Payload | 1 | 300 g |
| **Takeoff weight** | | **3240 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 6S pack, rated 6S |
| ✅ OK | ESC voltage | 6S pack, rated 6S |
| ✅ OK | ESC current | 26.4 A per motor at full throttle, ESC rated 40 A continuous |
| ✅ OK | Motor current | 26.4 A with this prop, motor peak rating 35 A |
| ⚠️ Caution | Battery current | 106 A at full throttle, pack rated 70 A. Short bursts are fine: the maker allows 200 A pulses |
| ✅ OK | Propeller clearance | 28 mm between neighbouring prop tips (432 mm props, 460 mm spacing, assuming a regular layout) |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ✅ OK | Thrust-to-weight | 4.4:1, target for this class 2:1 or more |
| ✅ OK | Hover throttle | About 41 % on the bench-test scale |
| ❔ Unknown | Frame weight limit | No takeoff-weight limit found for this frame |

### Notes on the parts

- **Tarot 650 folding frame (TL65B01):** Only one listing found. Confirm the motor plate pattern and maximum prop size with the seller before ordering.
- **T-Motor MN5008 340KV:** Maker recommends the AIR 40A ESC and 17-18 inch props.
- **T-Motor AIR 40A:** Recommended by T-Motor for the MN5008 340KV. We only confirmed the 40 A name rating and 6S use through that recommendation.
- **Tattu 6S 10000 mAh 30C:** Tattu says 30C describes the cells only. Its US page limits the same pack with an EC5 plug to 70 A continuous and 200 A pulse, and we use that here.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=frame) · [Motor](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=motor) · [Propeller](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=prop) · [ESC](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=esc) · [Flight controller](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=fc) · [Battery](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=battery) · [GPS and compass](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=gps) · [Radio receiver](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=receiver) · [Landing gear](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=gear) · [Payload](https://prateek-elec.github.io/drone-build-atlas/#build=endurance-17&part=payload)

## Why this combination

- Large, slow props lift far more per watt: over 11 g/W here, against about 3 to 5 g/W for a 5 or 7 inch.
- T-Motor recommends this motor for 17 to 18 inch props on 6S.
- It hovers at about 40 % throttle, which leaves plenty of control in wind.

## Wiring

```mermaid
flowchart LR
  n0["Battery 6S"] -->|"Anti-spark XT90"| n1["Power module"]
  n1["Power module"] -->|"Main power"| n2["Power distribution board"]
  n2["Power distribution board"] -->|"One lead each"| n3["4 ESCs"]
  n1["Power module"] -->|"5V and sensing"| n4["Pixhawk 6C"]
  n3["4 ESCs"] -->|"Signal and ground"| n4["Pixhawk 6C"]
  n5["GPS + compass"] -->|"GPS1, on a mast"| n4["Pixhawk 6C"]
  n6["Telemetry radio"] -->|"TELEM1"| n4["Pixhawk 6C"]
  n7["Receiver"] -->|"RC input"| n4["Pixhawk 6C"]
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

- Ordering before checking the frame. We could not confirm its motor holes or maximum prop size.
- Fitting 18 inch props without measuring. The calculator shows how small the gap gets.
- Trusting folding arms without checking the locks before each flight.

## Other options

- **[18x6.1 props](https://www.3dxr.co.uk/products/t-motor-carbon-prop-p18x6-1):** More thrust, but only a few mm between the tips on this frame

## Sources

- <https://hobbyking.com/en_us/tarot-fy650-iron-man-650-quad-copter-carbon-kit-tl65b01.html>
- <https://www.ligpower.com/product/mn5008-kv340-motor-antigravity-type.html>
- <https://store.tmotor.com/goods.php?id=368>
- <https://docs.holybro.com/autopilot/pixhawk-6c>
- <https://www.gensace.de/tattu-10000mah-22-2v-30c-6s1p-lipo-battery-pack-with-xt90-anti-spark-plug.html>
- <https://genstattu.com/ta-30c-10000-6s1p-ec5.html>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml)
