<!-- Generated from data/builds/whoop-75.json. Edit that file, then run: node scripts/generate.js -->

# 75 mm Whoop

**Learn indoors without breaking anything.**

![75 mm Whoop](../docs/assets/renders/whoop-75.jpg)

![75 mm Whoop, taken apart, with every part named](../docs/assets/renders/whoop-75-parts.jpg)

[Open it in 3D](https://prateek-elec.github.io/will-it-hover/#build=whoop-75)

| | |
|---|---|
| Good for | First FPV drone, Indoor flying, Winter practice |
| Level | Beginner |
| Firmware | Betaflight |
| Proof | **Sold as a kit.** The maker sells these parts together. We have not flown it ourselves. |

## [BETAFPV Meteor75 Pro](https://betafpv.com/collections/all/products/meteor75-pro-brushless-whoop-quadcopter)

| | |
|---|---|
| Weight without battery | 30.5 g |
| Wheelbase | 80.8 mm |
| Motors | 1102, 21000KV (22000KV before July 2026) |
| Props | Gemfan 45 mm 3-blade |
| Battery | 1S 550-580 mAh |
| Flight time | 6:30 claimed by the maker; about 5 minutes in Oscar Liang's test |
| Receiver | ELRS 2.4 GHz, built in |
| Video | 5.8 GHz analog, up to 400 mW |

## Learn each part

Open a part to see inside it and read how it works, how to choose one and what goes wrong.

[Frame](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=frame) · [Motor](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=motor) · [Propeller](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=prop) · [All-in-one board](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=aio) · [Battery](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=battery) · [Camera](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=camera) · [Video antenna](https://prateek-elec.github.io/will-it-hover/#build=whoop-75&part=antenna)

## Why this combination

- At this size, buying ready-built is cheaper than buying parts, and the soldering is too fine for a first project.
- Ducts protect the propellers and the walls. Keep your fingers away while they spin.
- One board holds the flight controller, ESC, receiver and video transmitter, so little can come loose.

## Setup, in order

1. Practise 5 to 10 hours in a simulator first with the same radio.
2. Bind the ELRS receiver. The radio module and the drone must run the same major ELRS version.
3. Set a video power that is legal where you live. Indoors, 25 mW is plenty.
4. Test the failsafe on the floor: arm, keep the throttle at zero and your hands away, then switch the radio off. The motors must stop. See test 5 in the guide.
5. Set a low-voltage alarm and land when it sounds.

The [nine tests before you fly](https://prateek-elec.github.io/will-it-hover/guide.html#test) are explained in the guide.

## Mistakes to avoid

- Forgetting the rest. You also need analog 5.8 GHz goggles, an ELRS radio and a 1S charger.
- Buying one battery. Flights last about 5 minutes, so get at least four.
- Leaving it powered on the bench with no airflow. The video transmitter overheats.
- Flying outdoors in wind. It weighs less than an egg.

## Other options

- **[BETAFPV Air75](https://betafpv.com/collections/air-series/products/air75-brushless-whoop-quadcopter):** Lighter at 21 g and quicker, but less durable

## Sources

- <https://betafpv.com/collections/all/products/meteor75-pro-brushless-whoop-quadcopter>
- <https://oscarliang.com/betafpv-meteor75-pro-whoop-analog>

---

[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)
