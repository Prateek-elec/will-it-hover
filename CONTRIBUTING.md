# Contributing

## Report a build you flew

Open a [build report](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml) with your parts, the weight on a scale, and a measured hover time. A flight log or photo lets us mark the build as *Flown*.

## Add or fix a part

1. Edit the matching file in `data/parts/`.
2. Add at least one source link. Prefer the maker's page over a shop.
3. If sources disagree, pick the cautious value and explain it in `notes`.
4. If you can't confirm a value, use `null`. If you must estimate a weight, add `"weight_estimated": true`.
5. Motors need a thrust table for a named propeller: `[throttle %, thrust g, current A, power W]`. Power must be battery input (volts x amps). Some makers print shaft output instead, and the tests catch that.

Write notes in your own words. Don't copy shop text or photos.

## Add a build

Copy a file in `data/builds/` and change it. Use `"proof": "calculated"` unless there is public evidence of a flight.

## Before you open a pull request

```bash
node scripts/generate.js
node --test
```

Don't edit `builds/*.md` or `docs/data.js` by hand. They are generated.

The pictures in `docs/assets/renders` are drawn from the 3D models. To redraw them, run `node scripts/render.js`, open the link it prints, and run `node scripts/generate.js` afterwards.

If you sell or make a part you are adding, say so in the pull request.
