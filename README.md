<div align="center">

<a href="https://prateek-elec.github.io/drone-build-atlas/"><img src="docs/assets/lineup.svg" alt="Drones from a 75 mm whoop to a spray hexacopter, drawn to the same scale" width="100%"></a>

# Drone Build Atlas

**Pick a size. Get the whole build.**

Ten drones and UAVs, from a 45 g whoop to a 27 kg crop sprayer. Every build has a parts list, wiring, setup steps and a compatibility check. Every part links to its sources, and every estimate is marked.

### [Open the interactive builder](https://prateek-elec.github.io/drone-build-atlas/)

[![tests](https://github.com/Prateek-elec/drone-build-atlas/actions/workflows/test.yml/badge.svg)](https://github.com/Prateek-elec/drone-build-atlas/actions/workflows/test.yml)

</div>

## The builds

<!-- builds:start -->
<!-- builds:end -->

The picture above is drawn to scale from the same data. Hover time is calculated for a steady hover that lands with 20 % battery left.

## What makes this different

- **It shows its proof.** Each build is labelled *Flown*, *Sold as a kit* or *Calculated only*. Most are calculated today. [Help change that](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml).
- **It uses measured thrust.** Hover power comes from bench-test tables for the exact motor and propeller, not a rule of thumb.
- **It admits what it doesn't know.** If a mounting pattern or weight limit could not be confirmed, the check says *Unknown*. It never counts as a pass.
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

## Add a part or a build

Your measured weight and flight time are the most useful thing you can send. [Report a build](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml), or read [CONTRIBUTING.md](CONTRIBUTING.md) to add data.

## Safety

These are planning figures, not a safety approval. LiPo batteries can burn and propellers cut. Remove propellers for all bench work, confirm specs with the seller, and follow the drone law where you live. Spraying and heavy aircraft usually need extra licences.

## Related projects

- [ArduPilot Log Doctor](https://github.com/Prateek-elec/ardupilot-log-doctor): find out what your flight log says went wrong
- [Foam-board ArduPilot plane](https://github.com/Prateek-elec/rc-plane-speedybee-wing405): the flown build, with its log and parameters

## License

[MIT](LICENSE). Product names belong to their owners. This project is not affiliated with the manufacturers listed.
