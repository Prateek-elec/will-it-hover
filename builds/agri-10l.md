<!-- Generated from data/builds/agri-10l.json. Edit that file, then run: node scripts/generate.js -->

# 10 L Spray Hexacopter

**Farm work, serious machine.**

![10 L Spray Hexacopter](../docs/assets/renders/agri-10l.jpg)

![10 L Spray Hexacopter, taken apart, with every part named](../docs/assets/renders/agri-10l-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=agri-10l)

| | |
|---|---|
| Good for | Crop spraying |
| Level | Professional |
| Firmware | ArduPilot |
| Proof | **Calculated only.** Nobody has reported flying this exact combination to us yet. |

## Key numbers

| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |
|---|---|---|---|---|
| 24.0 kg | ~12 min | 1.9:1 | 2770 W | 311 A |

Steady hover to 20 % battery, carrying 7.0 kg. 900 g of the weight is estimated.

## Parts

| Part | Qty | Weight |
|---|---:|---:|
| [EFT G610 10 L spray frame](https://zbotic.in/product/eft-g610-10l-6-axis-agriculture-drone-frame/) | 1 | 6640 g |
| [Hobbywing X6 Plus power system](https://hobbywing.com/en/products/xrotor-x6-plus269) | 6 | 4740 g |
| [MFP 24x8.0 folding (included)](https://hobbywing.com/en/products/xrotor-x6-plus269) | 6 | included |
| [Tattu Pro Max 12S 16000 mAh HV](https://genstattu.com/tattu-16000mah-12s-25c-45-6v-hv-smart-lipo-battery-as150u-f-plug-tattu-pro-max/) | 1 | 4700 g |
| Flight controller, GPS, radar, pump, wiring *(est.)* | 1 | 900 g |
| Payload | 1 | 7000 g |
| **Takeoff weight** | | **23980 g** |

## Compatibility check

| Result | Check | Detail |
|---|---|---|
| ✅ OK | Motor voltage | 12S pack, rated 12-14S |
| ✅ OK | ESC voltage | 12S pack, rated 12-14S |
| ⚠️ Caution | ESC current | 51.8 A per motor at full throttle, ESC rated 80 A short-duration. That rating is only for a short time, so keep full throttle short |
| ❔ Unknown | Motor current | No peak rating published |
| ⚠️ Caution | Battery current | 311 A at full throttle, pack limit 100 A (150 A in short bursts). Set a throttle limit, or pick a stronger pack: this one gives 1.9:1 in short bursts and 1.4:1 for longer. Above 100 A, lower the throttle again |
| ✅ OK | Propeller clearance | 120 mm between neighbouring prop tips (610 mm props, 730 mm spacing, assuming a regular layout) |
| ❔ Unknown | Propeller size | No propeller limit found for this frame |
| ❔ Unknown | Motor mounting holes | Hole pattern not confirmed for both parts. Check before buying |
| ❔ Unknown | Flight controller | Counted only as an estimated weight. Choose one before you buy |
| ❔ Unknown | Battery connector | Pack has AS150U. The plug on the other side is not confirmed. Check both before you buy |
| ⚠️ Caution | Plug current | Hover 58 A, full throttle 311 A. AS150 is rated 75 A continuous and 150 A for one minute |
| ⚠️ Caution | Thrust-to-weight | 1.9:1, target for this class 2:1 or more. The motors could reach 2.7:1, but this pack cannot safely give that current |
| ✅ OK | Hover throttle | About 51 % on the bench-test scale |
| ❔ Unknown | Frame weight limit | 24.0 kg. No limit found for this frame, but the similar EFT E610P stops at 25 kg |
| ✅ OK | Load per motor | 4.00 kg per motor, maker recommends 3.5-5.5 kg |

### Notes on the parts

- **EFT G610 10 L spray frame:** No takeoff-weight limit found for the G610. The similar EFT E610P is listed at 25 kg. One seller gives the G610 a full load weight of 27 kg, but we could not confirm it with EFT. Get the limit from EFT in writing before filling the tank. The seller lists 30 mm arms, which match the X6 Plus motor clamp. We found no trustworthy propeller limit; the similar E610P kit uses 23 inch.
- **Hobbywing X6 Plus power system:** 790 g includes motor, ESC, cables and 24x8.0 prop. Clamps to a 30 mm tube: confirm your frame's arm diameter. Table is for 46 V (12S).
- **Hobbywing 80A FOC (built into X6 Plus):** 80 A is the maker's SHORT-duration input rating, not a continuous one.
- **Tattu Pro Max 12S 16000 mAh HV:** High-voltage cells: 52.2 V when full, so the charger needs an LiHV mode and every 12S part must accept that voltage. The maker limits the pack to 100 A continuous and 150 A in pulses. We count 3.7 V per cell, so the real energy is about 3 % higher.

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=prop) · [ESC](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=esc) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=fc) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=battery) · [GPS and compass](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=gps) · [Radio receiver](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=receiver) · [Landing gear](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=gear) · [Spray tank](https://prateek-elec.github.io/will-it-hover/#build=agri-10l&part=tank)

## Why this combination

- Motor, ESC and prop come as one sealed (IPX6) unit, which matters around chemicals.
- With 7 litres on board it stays under 24.9 kg (55 lb, the US limit) and under 25 kg, the limit of the similar EFT E610P frame. The tank holds 10 litres, but filling it goes past both.
- The load per motor stays inside Hobbywing's recommended 3.5 to 5.5 kg.
- Six motors give more margin than four, but do not count on a safe landing after a motor failure with a full tank.

## Wiring

```mermaid
flowchart LR
  n0["Battery 12S"] -->|"AS150U anti-spark plug. A main fuse must be rated 60 V DC or more and carry 311 A for at least a minute (check its time chart). If it opens in flight, all motors stop"| n1["Power distribution"]
  n1["Power distribution"] -->|"One lead each"| n2["6 X6 Plus units"]
  n1["Power distribution"] -->|"Isolated power module rated above 52.2 V, the full voltage of this pack"| n3["Flight controller"]
  n3["Flight controller"] -->|"PWM plus CAN (order the CAN version)"| n2["6 X6 Plus units"]
  n3["Flight controller"] -->|"PWM out, pulse in"| n4["Pump and flow meter"]
  n1["Power distribution"] -->|"Fused supply at the pump's rated voltage"| n4["Pump and flow meter"]
  n5["Receiver"] -->|"Serial"| n3["Flight controller"]
  n6["Telemetry radio"] -->|"TELEM1"| n3["Flight controller"]
  n7["GPS or RTK"] -->|"Serial or CAN"| n3["Flight controller"]
  n8["Terrain radar"] -->|"Serial or CAN"| n3["Flight controller"]
```

## Setup, in order

1. Get the frame's maximum takeoff weight from EFT in writing. We could not find one for the G610. Until you have it, stay under 24.9 kg on a real scale, with everything on board. You planned 7 kg of liquid. Never carry more than that with these parts. Some liquids are heavier than water, so go by weight, not litres.
2. The seller lists 30 mm arms, which match the motor clamp. Measure yours. Order the CAN version of the X6 Plus.
3. Build the frame with EFT's manual. Clamp the motors on, and point every arm lock and spray line the way the manual shows.
4. Remove the propellers. Check polarity, and check for a short between + and - with a multimeter. Your pack is 52.2 V when full, so check that every part on the 12S side accepts that. For the first power-up use a current-limited supply rated above that. Many small smoke stoppers are not made for 12S.
5. Fix the autopilot flat, near the middle, with its arrow pointing to the front. Load ArduCopter for your autopilot and bind the receiver. For ELRS or Crossfire, set its serial port first: SERIALx_PROTOCOL 23. Calibrate accelerometer, compass and radio. Tilt the drone by hand: the horizon on the screen must follow. *ArduPilot docs: [Accelerometer](https://ardupilot.org/copter/docs/common-accelerometer-calibration.html), [Compass](https://ardupilot.org/copter/docs/common-compass-calibration-in-mission-planner.html), [Radio](https://ardupilot.org/copter/docs/common-radio-control-calibration.html)*
6. Set up the switches on your radio: Stabilize, AltHold and Loiter on one, RTL or Land on another, and Motor Emergency Stop on a third. ArduPilot starts with all six flight modes on Stabilize, so no switch brings the drone back until you do this. Motor Emergency Stop cuts the motors at once, even in the air, so the drone falls: use it only in an emergency or on the ground. Move each switch and check the result on the screen.
7. Set the frame to Hexa X and follow ArduPilot's Hobbywing DroneCAN ESC guide. Its example value of 15 is for four motors: for six, set CAN_D1_UC_ESC_BM to 63. *ArduPilot docs: [Frame type](https://ardupilot.org/copter/docs/frame-type-configuration.html), [Hobbywing DroneCAN ESC](https://ardupilot.org/copter/docs/common-hobbywing-dronecan-esc.html)*
8. Open Mission Planner's Initial Parameter Setup and enter 24 inch and 12S. It sets filters and battery scaling for the size. Check that MOT_BAT_VOLT_MAX is 52.2, the full voltage of your pack. Then set MOT_BAT_CURR_MAX to 150. This only stops extreme peaks: above 100 A, climb for a few seconds only. *ArduPilot docs: [First tuning values](https://ardupilot.org/copter/docs/setting-up-for-tuning.html), [Current limit](https://ardupilot.org/copter/docs/current-limiting-and-voltage-scaling.html)*
9. With the propellers still off, use Motor Test to confirm order and direction. *ArduPilot docs: [Motor order](https://ardupilot.org/copter/docs/connect-escs-and-motors.html)*
10. With the propellers off, switch the radio off and check that the failsafe starts. Check that the pump stops when the drone stops or lands. *ArduPilot docs: [Radio failsafe](https://ardupilot.org/copter/docs/radio-failsafe.html)*
11. Check the battery voltage against a multimeter and set the current scale for your sensor. After a flight, compare the mAh used with the mAh your charger puts back, and correct it.
12. Set the battery failsafe with the full-tank current in mind. Voltage sags much more when loaded. *ArduPilot docs: [Battery failsafe](https://ardupilot.org/copter/docs/failsafe-battery.html)*
13. Set return-to-home so that it stops the pump and avoids houses and roads.
14. Check every arm lock and prop bolt before each flight.
15. Stop here and do tests 1 to 5 of "Test before you fly" in the guide. The first flight is test 6.
16. Unplug the battery. Fit the propellers the way the motor manual shows. Clockwise and counter-clockwise blades are different, so match each one to its motor.
17. First flights with an empty tank: Stabilize, then AltHold, then Loiter. Check vibration in the log and set up the harmonic notch filter. Then run AutoTune in calm air with plenty of room, and read the log again. *ArduPilot docs: [Vibration](https://ardupilot.org/copter/docs/common-measuring-vibration.html), [Notch filter](https://ardupilot.org/copter/docs/common-imu-notch-filtering.html), [AutoTune](https://ardupilot.org/copter/docs/autotune.html)*
18. Now add plain water: a quarter, then half, then all of the 7 kg you planned, but never past 24.9 kg on the scale. Land, disarm and unplug after each step. Then feel the motors, the battery and its plug, and stop if anything is too hot to hold.
19. Mix and fill with the battery unplugged. Wear the gloves, mask and eye protection on the product label. Rinse over the treated field, never near a well, drain or stream.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Climbing at full throttle with a loaded tank. All six motors at maximum ask for about 311 A. The maker allows 100 A from this pack, or 150 A in short bursts, and an AS150-size plug is rated about 75 A continuous. Hover needs about 58 A. Check the plug for heat after every flight.
- Trusting six motors to save a loaded drone. If one motor stops, a hexacopter can lose control of heading or height. Never fly over people.
- Flying a half-full tank fast. The liquid sloshes, so use a baffled tank.
- Treating spraying as hobby flying. It is not, at any weight. EU: you need permission from your aviation authority, and most aerial spraying is banned unless your country allows it. US: under 55 lb you need a Part 107 certificate, an FAA exemption and a Part 137 certificate. India: you need a type-certified drone, a remote pilot certificate and a pesticide approved for drones. Get all of this before you buy.
- Spraying in wind above the limit on the label, or near homes, water, bees or animals. Use only products whose label allows it, and keep people out of the field.
- Rushing to a crashed sprayer. Stay upwind, wait until the propellers stop, unplug the battery if it is safe, and contain the leak.
- Using the same band for control and telemetry. The telemetry radio can deafen the receiver beside it. Use 2.4 GHz for one and 433, 868 or 915 MHz for the other, whichever is legal for you. Wi-Fi on a companion computer also uses 2.4 GHz.

## Other options

- **[Hobbywing X8 G2](https://www.hobbywing.com/en/products/xrotor-x8-g2):** 17.5 kg maximum thrust per motor, for larger frames

## Sources

- <https://zbotic.in/product/eft-g610-10l-6-axis-agriculture-drone-frame/>
- <https://uavgarage.com/product-category/drones/drone-frame>
- <https://hobbywing.com/en/products/xrotor-x6-plus269>
- <https://genstattu.com/tattu-16000mah-12s-25c-45-6v-hv-smart-lipo-battery-as150u-f-plug-tattu-pro-max/>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
