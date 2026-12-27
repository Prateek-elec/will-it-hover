<!-- Generated from data/builds/foam-plane.json. Edit that file, then run: node scripts/generate.js -->

# Foam-Board Autopilot Plane

**Scratch-built and really flown, log included.**

![Foam-Board Autopilot Plane](../docs/assets/renders/foam-plane.jpg)

![Foam-Board Autopilot Plane, taken apart, with every part named](../docs/assets/renders/foam-plane-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=foam-plane)

| | |
|---|---|
| Good for | Learning ArduPlane, Low-cost autonomy, Student projects |
| Level | Intermediate |
| Firmware | ArduPilot Plane 4.6.3 |
| Proof | **Flown.** We flew this aircraft, and the log is public. |

## [Scratch-built foam-board plane](https://github.com/Prateek-elec/rc-plane-speedybee-wing405)

| | |
|---|---|
| Flight controller | [SpeedyBee F405 Wing](https://ardupilot.org/plane/docs/common-speedybeef405wing.html) |
| Motor | 1000KV brushless, 2-blade prop |
| Battery | 4S |
| GPS | Ready To Sky, with compass |
| Telemetry | 433 MHz (check that this band and power are legal in your country) |
| Flight | About 6 minutes, 3.9 km |
| Cruise speed | 11-12 m/s, peak 15.6 m/s |
| Average current | About 6 A, 603 mAh used |
| Loiter hold | Within about 1 m of height for 100 s |
| Peak vibration | 8.8 m/s2, guideline is under 30 |

- [Flight log, parameters and photos](https://github.com/Prateek-elec/rc-plane-speedybee-wing405)
- [Analyse your own log](https://github.com/Prateek-elec/ardupilot-log-doctor)

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Fuselage](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=fuselage) · [Wing](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=wing) · [Tail](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=tail) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=prop) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=battery) · [Flight controller](https://prateek-elec.github.io/will-it-hover/#build=foam-plane&part=fc)

## Why this combination

- Wings do the lifting: it averaged about 6 A in flight. One 5 inch freestyle motor draws more than that at half throttle.
- Foam board costs very little, so crashes are cheap lessons.
- The full parameter file and flight log are public. You can check every number.

## Setup, in order

1. Remove the propeller. Keep it off until every ground test is done.
2. Balance the plane at the designed centre of gravity before anything else.
3. Load the parameter file from the linked repo as a reference, then redo every calibration on your own plane. The failsafes in that file are not tuned. Set and test your own for radio loss, GPS loss and low battery. *ArduPilot docs: [Failsafe](https://ardupilot.org/plane/docs/apms-failsafe-function.html), [First-time setup](https://ardupilot.org/plane/docs/arduplane-setup.html)*
4. In FBWA, tilt the plane by hand: the control surfaces must move to level it again. *ArduPilot docs: [FBWA mode](https://ardupilot.org/plane/docs/fbwa-mode.html)*
5. With the prop removed, check that the motor turns the right way, that every control surface moves the right way and far enough, and that nothing binds.
6. Test radio-loss failsafe on the ground with the prop removed. Then walk away with the radio in range-test mode and check that the link holds. *ArduPilot docs: [Failsafe](https://ardupilot.org/plane/docs/apms-failsafe-function.html)*
7. Before you fly, do tests 1 to 5 of "Test before you fly" in the guide. Skip the hover tests: they are for drones that hover.
8. Unplug the battery. Fit the propeller with the raised writing facing forward, and tighten it. Keep people and hands out of its path from now on.
9. First flight in calm wind with an experienced pilot. Take off in FBWA. *ArduPilot docs: [FBWA mode](https://ardupilot.org/plane/docs/fbwa-mode.html)*
10. Run AutoTune once it flies well. *ArduPilot docs: [AutoTune](https://ardupilot.org/plane/docs/automatic-tuning-with-autotune.html)*

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Copying someone else's trims and calibration values. Load them for reference only.
- A tail-heavy plane. It may fly only once.
- Mounting the flight controller on bare foam that flexes.

## Other options

- **[SonicModell AR Wing Pro (1000 mm)](https://www.unmannedtechshop.co.uk/products/sonicmodell-ar-wing-pro-fpv-airplane-1000mm):** Moulded flying wing: 2216 1400KV, 40 A ESC, 8x5 prop, 4S, 1425 g maximum takeoff weight

## Sources

- <https://github.com/Prateek-elec/rc-plane-speedybee-wing405>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
