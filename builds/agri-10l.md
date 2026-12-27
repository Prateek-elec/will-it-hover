<!-- Generated from data/builds/agri-10l.json. Edit that file, then run: node scripts/generate.js -->

# 10 L Spray Hexacopter

**Farm work, serious machine.**

![10 L Spray Hexacopter](../docs/assets/renders/agri-10l.jpg)

![10 L Spray Hexacopter, taken apart, with every part named](../docs/assets/renders/agri-10l-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l)

| | |
|---|---|
| Good for | Crop spraying |
| Level | Professional |
| Firmware | ArduPilot |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 27.0 kg | ~10 min | 2.6:1 | 3295 W | 311 A |

Steady hover to 20 % battery, carrying 10.0 kg. 900 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [EFT G610 10 L spray frame](https://zbotic.in/product/eft-g610-10l-6-axis-agriculture-drone-frame/) | 1 | 6640 g |
| [Hobbywing X6 Plus power system](https://hobbywing.com/en/products/xrotor-x6-plus269) | 6 | 4740 g |
| [MFP 24x8.0 folding (included)](https://hobbywing.com/en/products/xrotor-x6-plus269) | 6 | included |
| [Tattu Plus 12S 16000 mAh 15C](https://grepow.com/uav-battery/15c-16000-12s-lipo-tattu-smart-uav-battery.html) | 1 | 4700 g |
| Flight controller, GPS, radar, pump, wiring *(est.)* | 1 | 900 g |
| Payload | 1 | 10000 g |
| **Takeoff weight** | | **26980 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 12S pack, rated 12-14S |
| ✅ OK | ESC voltage | 12S pack, rated 12-14S |
| ✅ OK | ESC current | 51.8 A per motor at full throttle, ESC rated 80 A short-duration |
| ❔ Unknown | Motor current | No peak rating published |
| ⚠️ Caution | Battery current | 311 A at full throttle, pack rated 240 A. Full throttle would overload this pack, so limit the throttle or pick a stronger one |
| ✅ OK | Propeller clearance | 120 mm between neighbouring prop tips (610 mm props, 730 mm spacing, assuming a regular layout) |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ✅ OK | Thrust-to-weight | 2.6:1, target for this class 2:1 or more |
| ✅ OK | Hover throttle | About 52 % on the bench-test scale |
| ❔ Unknown | Frame weight limit | No takeoff-weight limit found for this frame |
| ✅ OK | Load per motor | 4.50 kg per motor, maker recommends 3.5-5.5 kg |

### Notes on the parts

- **EFT G610 10 L spray frame:** No takeoff-weight limit found for the G610. The related EFT E610 is listed at up to 25 kg. Get the limit from EFT in writing before filling the tank.
- **Hobbywing X6 Plus power system:** 790 g includes motor, ESC, cables and 24x8.0 prop. Clamps to a 30 mm tube: confirm your frame's arm diameter. Table is for 46 V (12S).
- **Hobbywing 80A FOC (built into X6 Plus):** 80 A is the maker's SHORT-duration input rating, not a continuous one.
- **Tattu Plus 12S 16000 mAh 15C:** Listings range from 4.25 to 4.8 kg depending on version.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=frame) · [Motor](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=motor) · [Propeller](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=prop) · [ESC](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=esc) · [Flight controller](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=fc) · [Battery](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=battery) · [GPS and compass](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=gps) · [Radio receiver](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=receiver) · [Landing gear](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=gear) · [Spray tank](https://prateek-elec.github.io/drone-build-atlas/#build=agri-10l&part=tank)

## Why this combination

- Motor, ESC and prop come as one sealed (IPX6) unit, which matters around chemicals.
- The load per motor stays inside Hobbywing's recommended 3.5 to 5.5 kg with a full tank.
- Six motors give more margin than four, but do not count on a safe landing after a motor failure with a full tank.

## Wiring

```mermaid
flowchart LR
  n0["Battery 12S"] -->|"AS150U anti-spark, fused"| n1["Power distribution"]
  n1["Power distribution"] -->|"One lead each"| n2["6 X6 Plus units"]
  n1["Power distribution"] -->|"Isolated power module"| n3["Flight controller"]
  n3["Flight controller"] -->|"PWM plus CAN"| n2["6 X6 Plus units"]
  n3["Flight controller"] -->|"PWM out, pulse in"| n4["Pump and flow meter"]
  n5["GPS or RTK"] -->|"Serial or CAN"| n3["Flight controller"]
  n6["Terrain radar"] -->|"Serial or CAN"| n3["Flight controller"]
```

## Setup, in order

1. Get the frame's maximum takeoff weight in writing. We could not find one for the G610.
2. Confirm that the arm diameter fits the 30 mm motor clamp.
3. Set the frame to Hexa X and follow ArduPilot's Hobbywing DroneCAN ESC guide. *ArduPilot docs: [Frame type](https://ardupilot.org/copter/docs/frame-type-configuration.html), [Hobbywing DroneCAN ESC](https://ardupilot.org/copter/docs/common-hobbywing-dronecan-esc.html)*
4. Remove propellers, then use Motor Test to confirm order and direction. *ArduPilot docs: [Motor order](https://ardupilot.org/copter/docs/connect-escs-and-motors.html)*
5. First flights: empty tank, then a quarter, a half and full, all with plain water.
6. Set the battery failsafe with the full-tank current in mind. Voltage sags much more when loaded. *ArduPilot docs: [Battery failsafe](https://ardupilot.org/copter/docs/failsafe-battery.html)*
7. Check every arm lock and prop bolt before each flight.

## Mistakes to avoid

- Climbing at full throttle with a full tank. All six motors at maximum exceed this battery's current rating.
- Flying a half-full tank fast. The liquid sloshes, so use a baffled tank.
- Ignoring the law. Spraying usually needs its own licence, on top of a drone licence.

## Other options

- **[Hobbywing X8 G2](https://www.hobbywing.com/en/products/xrotor-x8-g2):** 17.5 kg maximum thrust per motor, for larger frames

## Sources

- <https://zbotic.in/product/eft-g610-10l-6-axis-agriculture-drone-frame/>
- <https://uavgarage.com/product-category/drones/drone-frame>
- <https://hobbywing.com/en/products/xrotor-x6-plus269>
- <https://rcdrone.top/products/tattu-plus-1-0-compact-version-16000mah-44-4v-15c-12s1p-lipo-smart-battery-pack-with-as150u-plug>
- <https://grepow.com/uav-battery/15c-16000-12s-lipo-tattu-smart-uav-battery.html>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml)
