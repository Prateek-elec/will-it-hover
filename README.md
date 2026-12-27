<div align="center">

<a href="https://prateek-elec.github.io/will-it-hover/"><img src="docs/assets/hero.webp" alt="Animation: six drones and planes in 3D, coming apart and going back together" width="100%"></a>

# Will It Hover?

**Build your own drone in 3D. Then test it on a bad day.**

Ten drones and UAVs, from a 45 g whoop to a 27 kg crop sprayer. Every build has a parts list, wiring, setup steps and a compatibility check. Every part links to its sources, and every estimate is marked.

### [Build yours](https://prateek-elec.github.io/will-it-hover/#make) · [Explore the drones](https://prateek-elec.github.io/will-it-hover/)

[![tests](https://github.com/Prateek-elec/will-it-hover/actions/workflows/test.yml/badge.svg)](https://github.com/Prateek-elec/will-it-hover/actions/workflows/test.yml)

</div>

## The builds

<!-- builds:start -->
<a href="builds/whoop-75.md"><img src="docs/assets/renders/whoop-75.jpg" width="49%" alt="75 mm Whoop"></a>
<a href="builds/cine-35.md"><img src="docs/assets/renders/cine-35.jpg" width="49%" alt="3.5 inch Cinewhoop"></a>
<a href="builds/freestyle-5.md"><img src="docs/assets/renders/freestyle-5.jpg" width="49%" alt="5 inch Freestyle"></a>
<a href="builds/longrange-7.md"><img src="docs/assets/renders/longrange-7.jpg" width="49%" alt="7 inch Long Range"></a>
<a href="builds/heavy-10.md"><img src="docs/assets/renders/heavy-10.jpg" width="49%" alt="10 inch Payload"></a>
<a href="builds/dev-500.md"><img src="docs/assets/renders/dev-500.jpg" width="49%" alt="500 mm Developer Drone"></a>
<a href="builds/endurance-17.md"><img src="docs/assets/renders/endurance-17.jpg" width="49%" alt="17 inch Endurance"></a>
<a href="builds/agri-10l.md"><img src="docs/assets/renders/agri-10l.jpg" width="49%" alt="10 L Spray Hexacopter"></a>
<a href="builds/foam-plane.md"><img src="docs/assets/renders/foam-plane.jpg" width="49%" alt="Foam-Board Autopilot Plane"></a>
<a href="builds/vtol-1200.md"><img src="docs/assets/renders/vtol-1200.jpg" width="49%" alt="1.2 m VTOL Plane"></a>

| Build | Weight | Hover time | Thrust-to-weight | Level | Proof |
|---|---:|---:|---:|---|---|
| [**75 mm Whoop**](builds/whoop-75.md) | 45 g | see build | - | Beginner | Sold as a kit |
| [**3.5 inch Cinewhoop**](builds/cine-35.md) | 550 g | ~8 min | 7.4:1 | Intermediate | Calculated only |
| [**5 inch Freestyle**](builds/freestyle-5.md) | 620 g | ~11 min | 9.9:1 | Intermediate | Calculated only |
| [**7 inch Long Range**](builds/longrange-7.md) | 950 g | ~19 min | 11.9:1 | Advanced | Calculated only |
| [**10 inch Payload**](builds/heavy-10.md) | 2.8 kg | ~12 min | 5.0:1 | Advanced | Calculated only |
| [**500 mm Developer Drone**](builds/dev-500.md) | 1.7 kg | ~16 min | 3.2:1 | Beginner to intermediate | Sold as a kit |
| [**17 inch Endurance**](builds/endurance-17.md) | 3.2 kg | ~35 min | 4.4:1 | Advanced | Calculated only |
| [**10 L Spray Hexacopter**](builds/agri-10l.md) | 27.0 kg | ~10 min | 2.6:1 | Professional | Calculated only |
| [**Foam-Board Autopilot Plane**](builds/foam-plane.md) | not recorded | see build | - | Intermediate | Flown |
| [**1.2 m VTOL Plane**](builds/vtol-1200.md) | 2-3.5 kg | see build | - | Advanced | Sold as a kit |
<!-- builds:end -->

![All ten aircraft side by side at true scale](docs/assets/renders/fleet.jpg)

Models are sized from the parts data and shown at true scale, but the shapes are illustrations, not CAD. The foam plane's wingspan is not recorded, so it is drawn at about 1 m.

Hover time is calculated for a steady hover that lands with 20 % battery left.

## See inside every part

[![Six parts opened up: motor, battery, GPS, ESC, spray tank and tilting motor](docs/assets/renders/parts.jpg)](https://prateek-elec.github.io/will-it-hover/#build=freestyle-5&part=motor)

The insides show a typical layout for each kind of part, not a teardown of the exact product.

## What makes this different

- **It shows its proof.** Each build is labelled *Flown*, *Sold as a kit* or *Calculated only*. Most are calculated today. [Help change that](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml).
- **It uses measured thrust.** Hover power comes from bench-test tables for the exact motor and propeller, not a rule of thumb.
- **It admits what it doesn't know.** If a mounting pattern or weight limit could not be confirmed, the check says *Unknown*. It never counts as a pass.
- **You can open every part.** Click a motor, ESC, battery or GPS. It flies out, opens up, and the site explains what it is, how it works, why this build uses it and how it fails. It can read the explanation aloud.
- **You can fly it.** Press Fly and race any aircraft around eight gates, in chase view or pilot view.
- **You can build your own.** [Start here](https://prateek-elec.github.io/will-it-hover/#make). Say what the drone is for, then pick one part at a time. The best match is on top with its flight time and thrust, parts that will not work say why, and the drone comes together in 3D.
- **Will it hover?** The builder tests your finished drone on a hot afternoon, a high mountain, an old battery, 20% extra weight and even the top of Mount Everest, then names the one part to swap for the most extra flight time.
- **It finds a build for your job.** Say how much to carry and how long to hover. It tries every motor, propeller, ESC and battery in the data and shows what works.
- **It knows thin air.** Set the altitude and temperature to see what they cost in flight time and thrust.
- **It helps you finish.** A shopping list adds up your own local prices, and you can tick off build steps. Both are saved only in your browser.
- **It helps you choose.** The [guide](https://prateek-elec.github.io/will-it-hover/guide.html) covers motor size, KV, battery types, C rating, ESCs and flight controllers, with live tools. [What's new](https://prateek-elec.github.io/will-it-hover/news.html) lists firmware, battery and rule changes, each with a date and a source.
- **You can ask.** Stuck on a motor or battery? Post it in the [forum](https://github.com/Prateek-elec/will-it-hover/discussions).
- **You can take it apart.** Every aircraft opens up in 3D with its real part names. Fly it, spin it, or line up all ten at true scale.
- **You can swap parts.** Change the battery, motor or payload in the builder and see what breaks. Then share the link.
- **It's open data.** Parts and builds are plain JSON. No affiliate links or paid placements.

## Use it from the command line

Needs Node.js 20 or newer. There is nothing to install.

```bash
node scripts/atlas.js
node scripts/atlas.js longrange-7
node scripts/atlas.js longrange-7 --battery gnb-6s-3000-liion --payload 200
```

The last command warns you that the Li-ion pack is rated for 30 A while full throttle needs 194 A. That is the kind of mistake this project exists to catch.

## How accurate is it?

Holybro publishes about 18 minutes of hover for the X500 V2 with a 5000 mAh battery. The calculator gives about 16. The motor data there is from a similar T-Motor unit, because Holybro does not publish a thrust table.

That is one comparison, not proof for every build. Known limits:

- Small parts such as receivers, wires and screws use estimated weights. Each build page shows how much is estimated.
- Light quads hover below the lowest throttle the maker tested, so their times are extrapolated.
- Prices are left out because they change weekly and differ by country.

## Is this the right tool for you?

For FPV shopping with live prices from many stores, try [FPVBuilder](https://fpvbuilder.io/en/drone-builder), which tracks far more parts than we do. For motor heat and deep tuning of the numbers, try [eCalc](https://www.ecalc.ch/xcoptercalc.php).

Use this one to understand each part, to see how a drone holds up on a bad day, or to build something bigger than FPV: mapping, payload and crop spraying. Every thrust table links to its source, and unknown values are shown as unknown.

## What could come next

Ideas, not promises. Help with any of them is welcome.

- **More parts.** The site can only suggest what is in the data: 17 motors and 17 batteries today. This would improve it most.
- **Measured flight times.** One comparison is not enough. Real reports would show how far off the calculator is.
- **Range and wind.** This needs measured cruise power, which bench tables do not give.
- **Works offline.** Useful at a field with no signal.
- **More languages.** Hindi first.
- **Drone rules by weight and country.** Only from official sources, with a date on each rule.

## Add a part or a build

Your measured weight and flight time are the most useful thing you can send. [Report a build](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml), or read [CONTRIBUTING.md](CONTRIBUTING.md) to add data.

## Safety

These are planning figures, not a safety approval. LiPo batteries can burn and propellers cut. Remove propellers for all bench work, confirm specs with the seller, and follow the drone law where you live. Spraying and heavy aircraft usually need extra licences.

## Related projects

- [ArduPilot Log Doctor](https://github.com/Prateek-elec/ardupilot-log-doctor): find out what your flight log says went wrong
- [Foam-board ArduPilot plane](https://github.com/Prateek-elec/rc-plane-speedybee-wing405): the flown build, with its log and parameters

## License

[MIT](LICENSE). The site includes [three.js](docs/vendor/three-LICENSE.txt) (MIT) and the [Archivo](docs/vendor/archivo-LICENSE.txt) font (SIL Open Font License). Product names belong to their owners. This project is not affiliated with the manufacturers listed.
