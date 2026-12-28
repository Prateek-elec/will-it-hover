<div align="center">

<a href="https://prateek-elec.github.io/will-it-hover/"><img src="docs/assets/demo.webp" alt="Screen recording of the website: taking a 10 inch drone apart, looking inside its ESC, choosing parts for a 5 inch drone, testing if it will hover, and reading the build steps" width="100%"></a>

# Will It Hover?

**Pick drone parts. See if it will hover before you buy.**

Build a drone in 3D, check that the parts work together, then see how it does on a hot day, on a high mountain and with an old battery. Free, in your browser, nothing to install.

### [▶ Build yours](https://prateek-elec.github.io/will-it-hover/#make) · [Explore the drones](https://prateek-elec.github.io/will-it-hover/)

[![tests](https://github.com/Prateek-elec/will-it-hover/actions/workflows/test.yml/badge.svg)](https://github.com/Prateek-elec/will-it-hover/actions/workflows/test.yml) ![License: MIT](https://img.shields.io/badge/license-MIT-ff5b22) ![No ads or affiliate links](https://img.shields.io/badge/ads_or_affiliate_links-none-101215)

</div>

## Your drone gets a straight answer

<a href="https://prateek-elec.github.io/will-it-hover/#make"><img src="docs/assets/verdict.jpg" alt="Result page: a 610 g drone that hovers about 9 to 12 minutes, with separate results for a hot afternoon, a high mountain, an old battery and extra weight" width="100%"></a>

Say what the drone is for and pick one part at a time. Parts that will not work tell you why. At the end you see how it does on a bad day, and the one swap that adds the most hover time.

## What you can do

- **[Build your own](https://prateek-elec.github.io/will-it-hover/#make).** The best match for your job is on top, and the drone comes together in 3D.
- **[Find a drone for a job](https://prateek-elec.github.io/will-it-hover/#find).** Say how much to carry and for how long. It tries every motor, propeller, ESC and battery in the data.
- **Take it apart.** Click any part to open it up and learn how it works, how to choose one and how it fails.
- **Fly it.** Race any aircraft around eight gates, in chase or pilot view.
- **Finish the build.** Get wiring, setup steps, a shopping list and a link to share.
- **[Learn to choose parts](https://prateek-elec.github.io/will-it-hover/guide.html).** Motor size, KV, batteries, C rating, ESCs and flight controllers, with live tools.

[![Six parts opened up: motor, battery, GPS, ESC, spray tank and tilting motor](docs/assets/renders/parts.jpg)](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=motor)

<sub>The insides show a typical layout for each kind of part, not a teardown of the exact product.</sub>

## Why trust the numbers?

- **Measured thrust.** Hover power comes from bench-test tables for the motor and propeller, not a rule of thumb. Every table links to its source.
- **Unknown means unknown.** If a spec could not be confirmed, the check says so. It never counts as a pass.
- **Honest labels.** Each build is marked *Flown*, *Sold as a kit* or *Calculated only*. Most are calculated today, and **[your flight time can change that](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)**.

## How accurate is it?

<!-- real:start -->
We set the calculator to the weight and battery of drones that other people built and timed. In 8 comparisons, **3 match, 4 are within 15 %, and 1 is far off.**

| Drone | Real weight | Our own estimate | They say | We calculate | Result |
|---|---:|---:|---|---|---|
| [Holybro X500 V2, 5000 mAh](https://docs.holybro.com/drone-development-kit/px4-development-kit-x500v2) | not given | - | 18 min hover (maker) | 16 min | 12 % too low |
| [Holybro X650, 10000 mAh](https://holybro.com/products/x650-kits) | not given | - | 30 min hover (maker) | 33–34 min | 11 % too high |
| [iFlight Nazgul XL5 ECO, 5 inch, 1400 mAh](https://www.defiancerc.com/products/iflight-nazgul-xl5-eco-analog-6s-elrs-drone) | 652 g | 727 g | 7.5 min hover (maker) | 8–11 min | 12 % too high |
| [iFlight Nazgul XL5 ECO V1.1, 5 inch, 1550 mAh](https://www.rotorama.com/assets/docs/bd994f4755911871ff049609a8582380/49764-1/nazgul-xl5-eco-v1.1-6s-pnp-manual-en.pdf) | 676 g | - | 11.5 min hover (maker) | 9–12 min | Matches |
| [A pilot's own 5 inch, 1300 mAh](https://intofpv.com/archive/index.php/thread-19195.html) | 662 g | - | 8 min easy flying (pilot) | 8–10 min | Matches |
| [SpeedyBee Bee35 cinewhoop, 1100 mAh](https://oscarliang.com/speedybee-bee35-cinewhoop/) | 502 g | 513 g | 6–7 min cruising (reviewer) | 7–8 min | Matches |
| [iFlight Chimera7 ECO, 7.5 inch, 8000 mAh Li-ion](https://iflight-rc.eu/en-it/products/chimera7-eco-6s-analog) | 1556 g | 1663 g | 30 min hover (maker) | 26–28 min | 8 % too low |
| [iFlight Chimera CX10 ECO, 10 inch, 8000 mAh Li-ion](https://iflight-rc.eu/en/products/chimera-cx10-eco-6s-analog) | 1706 g | 2144 g | 20 min hover (maker) | 31–34 min | 54 % too high |

Our own weight estimate was too high on all 4 drones where we could compare it, by 2 to 26 %. The result is measured from the nearest end of our range.
<!-- real:end -->

The motor and propeller are the closest size in our list, not always the same model. Makers do not say how empty their battery was at the end; we stop at 20 %. A few comparisons are not proof for every build, so expect a difference of 15 % or more. [Send us your own numbers](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml), good or bad. Known limits:

- Small parts such as receivers, wires and screws use estimated weights. Each build page shows how much is estimated.
- Light quads hover below the lowest throttle the maker tested, so their times are extrapolated.
- Prices are left out because they change weekly and differ by country.

## Ten builds to start from

<!-- builds:start -->
<a href="builds/whoop-75.md"><img src="docs/assets/renders/whoop-75.jpg" width="49%" alt="75 mm Whoop"></a>
<a href="builds/cine-35.md"><img src="docs/assets/renders/cine-35.jpg" width="49%" alt="3.5 inch Cinewhoop"></a>
<a href="builds/freestyle-5.md"><img src="docs/assets/renders/freestyle-5.jpg" width="49%" alt="5 inch Freestyle"></a>
<a href="builds/longrange-7.md"><img src="docs/assets/renders/longrange-7.jpg" width="49%" alt="7 inch Long Range"></a>
<a href="builds/heavy-10.md"><img src="docs/assets/renders/heavy-10.jpg" width="49%" alt="10 inch Payload"></a>
<a href="builds/dev-500.md"><img src="docs/assets/renders/dev-500.jpg" width="49%" alt="500 mm Developer Drone"></a>
<a href="builds/endurance-16.md"><img src="docs/assets/renders/endurance-16.jpg" width="49%" alt="16 inch Endurance"></a>
<a href="builds/agri-10l.md"><img src="docs/assets/renders/agri-10l.jpg" width="49%" alt="10 L Spray Hexacopter"></a>
<a href="builds/foam-plane.md"><img src="docs/assets/renders/foam-plane.jpg" width="49%" alt="Foam-Board Autopilot Plane"></a>
<a href="builds/vtol-1200.md"><img src="docs/assets/renders/vtol-1200.jpg" width="49%" alt="1.2 m VTOL Plane"></a>

| Build | Weight | Hover time | Thrust-to-weight | Level | Proof |
|---|---:|---:|---:|---|---|
| [**75 mm Whoop**](builds/whoop-75.md) | 45 g | see build | - | Beginner | Sold as a kit |
| [**3.5 inch Cinewhoop**](builds/cine-35.md) | 550 g | 7–8 min | 6.4:1 | Intermediate | Calculated only |
| [**5 inch Freestyle**](builds/freestyle-5.md) | 610 g | 9–12 min | 9.9:1 | Intermediate | Calculated only |
| [**7 inch Long Range**](builds/longrange-7.md) | 950 g | 16–19 min | 10.2:1 | Advanced | Calculated only |
| [**10 inch Payload**](builds/heavy-10.md) | 2.9 kg | ~12 min | 4.9:1 | Advanced | Calculated only |
| [**500 mm Developer Drone**](builds/dev-500.md) | 1.7 kg | ~16 min | 2.7:1 | Beginner to intermediate | Sold as a kit |
| [**16 inch Endurance**](builds/endurance-16.md) | 3.9 kg | ~26 min | 2.5:1 | Advanced | Calculated only |
| [**10 L Spray Hexacopter**](builds/agri-10l.md) | 24.0 kg | ~12 min | 1.9:1 | Professional | Calculated only |
| [**Foam-Board Autopilot Plane**](builds/foam-plane.md) | not recorded | see build | - | Intermediate | Flown |
| [**1.2 m VTOL Plane**](builds/vtol-1200.md) | 2-3.5 kg | see build | - | Advanced | Sold as a kit |
<!-- builds:end -->

Models are sized from the parts data and shown at true scale, but the shapes are illustrations, not CAD. The foam plane's wingspan is not recorded, so it is drawn at about 1 m. Hover time is for a steady hover that lands with 20 % battery left.

![All ten aircraft side by side at true scale](docs/assets/renders/fleet.jpg)

## Is this the right tool for you?

For FPV shopping with live prices from many stores, try [FPVBuilder](https://fpvbuilder.io/en/drone-builder), which tracks far more parts than we do. For motor heat and deep tuning of the numbers, try [eCalc](https://www.ecalc.ch/xcoptercalc.php).

Use this one to understand each part, to see how a drone holds up on a bad day, or to build something bigger than FPV: mapping, payload and crop spraying. Every thrust table links to its source, and unknown values are shown as unknown.

## Use it from the command line

Needs Node.js 20 or newer. There is nothing to install.

```bash
node scripts/atlas.js
node scripts/atlas.js longrange-7
node scripts/atlas.js longrange-7 --battery gnb-6s-3000-liion --payload 200
```

The last command warns you that the Li-ion pack is rated for 30 A while full throttle needs 194 A. That is the kind of mistake this project exists to catch.

## What could come next

Ideas, not promises. Help with any of them is welcome.

- **More parts.** The site can only suggest what is in the data: 17 motors and 17 batteries today. This would improve it most.
- **Measured flight times.** One comparison is not enough. Real reports would show how far off the calculator is.
- **Range and wind.** This needs measured cruise power, which bench tables do not give.
- **Works offline.** Useful at a field with no signal.
- **More languages.** Hindi first.
- **Drone rules by weight and country.** Only from official sources, with a date on each rule.

## Add your drone

Your measured weight and flight time are the most useful thing you can send. [Report a build](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml), or read [CONTRIBUTING.md](CONTRIBUTING.md) to add data.

## Safety

These are planning figures, not a safety approval. LiPo batteries can burn and propellers cut. Remove propellers for all bench work, confirm specs with the seller, and follow the drone law where you live. Spraying and heavy aircraft usually need extra licences.

## Related projects

- [ArduPilot Log Doctor](https://github.com/Prateek-elec/ardupilot-log-doctor): find out what your flight log says went wrong
- [Foam-board ArduPilot plane](https://github.com/Prateek-elec/rc-plane-speedybee-wing405): the flown build, with its log and parameters

Made by [Prateek Sarkar](https://github.com/Prateek-elec), a freelance PCB designer who works on drone electronics. If this saved you from a bad parts order, a ⭐ helps other builders find it.

## License

[MIT](LICENSE). The site includes [three.js](docs/vendor/three-LICENSE.txt) (MIT) and the [Archivo](docs/vendor/archivo-LICENSE.txt) font (SIL Open Font License). Product names belong to their owners. This project is not affiliated with the manufacturers listed.
