// What each part is, how it works, how to choose one and how it fails.
// `inside` keys match the pieces in parts3d.js. `because` uses the live build numbers.
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.AtlasExplain = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const kg = (g) => g < 1000 ? Math.round(g) + ' g' : (g / 1000).toFixed(2) + ' kg';
  // Kits and planes have no bench tables, so their reasons come from the recorded facts.
  const KIT = {
    motor: { 'whoop-75': ['It is a tiny 1102 motor at 21000 KV. One cell gives only 3.7 V, so it needs a very high KV to spin a small propeller fast enough.'], 'foam-plane': ['A 1000 KV motor on a 4S pack turns a medium propeller. The wing carries the weight, so one motor is enough.'], 'vtol-1200': ['Three motors lift the aircraft. Sellers list 2812 or 3110 size at 680 KV, a low KV that suits 10 inch propellers on 6S.'] },
    prop: { 'whoop-75': ['At 45 mm it fits inside the ducts. Three blades give more grip where there is no room for a bigger propeller.'], 'foam-plane': ['Two blades are efficient, and the wing does the lifting. This propeller only has to pull the plane forward.'], 'vtol-1200': ['10x6 glass fibre propellers have to do two jobs: lift in hover and pull in cruise. The size is a compromise between them.'] },
    battery: { 'whoop-75': ['One cell keeps the whole drone near 45 g. It gives about 5 minutes in an independent test, so get several.'], 'foam-plane': ['The logged flight used 603 mAh in about 6 minutes, because the wing keeps the current low.'], 'vtol-1200': ['Hovering needs a lot of power for a short time. A 6S pack supplies it with less current, so wires stay cooler.'] },
  };
  const kit = (k, b) => (KIT[k][b.id] || []);
  const K = {
    motor: {
      name: 'Motor', what: 'A brushless motor. It turns electric current into rotation, and the propeller turns that rotation into lift. The outer shell spins; the copper coils inside stay still.',
      how: ['Three wires bring in three currents that take turns.', 'Each current makes a group of coils magnetic. The coils pull the magnets in the shell towards them.', 'Just before the magnets arrive, the next group switches on. The pull keeps moving, so the shell keeps turning.', 'Nothing rubs except the bearings. That is why it is called brushless, and why it lasts.'],
      choose: ['KV is the speed per volt with no load. High KV suits small props and low voltage. Low KV suits big props and high voltage.', 'The size code is the stator, not the shell. 2207 means 22 mm wide and 7 mm tall. More volume means more torque.', 'Look for a thrust table made with your exact propeller.', 'Match the mounting holes to the frame.'],
      fail: ['Screws that are too long touch the coils and short the motor. Check the length before the first power-up.', 'Dirt or a crash damages the bearings. You hear grinding and see vibration in the log.', 'A propeller that is too large draws too much current, and the coils overheat.'],
      inside: { base: ['Base and wires', 'Bolts to the frame arm. The three wires go to the ESC. Swap any two and the motor spins the other way.'], stator: ['Stator and coils', 'Thin steel plates wound with copper. This is where electricity becomes magnetism. The glow shows which coils are on.'], bearing: ['Bearings', 'Two small ball bearings hold the shaft straight. They are the only parts that wear.'], magnets: ['Magnets', 'Strong permanent magnets, north and south in turn. The coils pull on these.'], bell: ['Bell', 'The spinning shell. It carries the magnets, and its openings let air cool the coils.'], shaft: ['Shaft', 'Passes the rotation from the bell to the propeller.'], nut: ['Prop nut', 'Holds the propeller on. Use a lock nut and check it before every flight.'] },
      because(r, b) { if (!r) return kit('motor', b); const m = r.config.motor, v = r.config.battery.cells * 3.7, t = r.config.prop.table, top = Math.max(...t.map((q) => q[1])), g = r.auw_g / r.config.n; return [`At ${m.kv} KV on ${v.toFixed(1)} V, it would spin at about ${Math.round(m.kv * v / 100) * 100} rpm with no propeller. A propeller loads it, so real speed is lower.`, `In the bench test it lifts up to ${kg(top)} with this propeller. Hover needs only ${kg(g)} from each motor, so there is power left to climb and fight wind.`, ...(m.poles ? [`It has ${m.poles} magnets. Your firmware needs this number to read motor speed correctly.`] : [])]; },
      graphic: 'thrust',
    },
    prop: {
      name: 'Propeller', what: 'A spinning wing. It throws air down, and the reaction pushes the drone up. It affects flight time and noise more than almost any other cheap part.',
      how: ['Each blade is curved and tilted like a wing. As it moves, pressure drops above it and rises below.', 'The blade is twisted. The tip moves much faster than the root, so it needs a flatter angle.', 'Two propellers spin clockwise and two spin counter-clockwise, so their turning forces cancel.', 'A larger propeller moves more air more slowly. That takes less power for the same lift.'],
      choose: ['Read the numbers as diameter, then pitch. 5x4.5 means 5 inches wide, and 4.5 inches forward per turn in theory.', 'More pitch gives more speed and draws more current.', 'Two blades are more efficient. Three blades grip better in turns.', 'Leave space between neighbouring tips, and between the tips and the body.'],
      fail: ['A small nick causes vibration, which confuses the sensors. Propellers are cheap, so replace them.', 'Fitted upside down or on the wrong motor, it pushes the wrong way and the drone flips at takeoff.', 'It can cut you badly. Always remove propellers for bench work.'],
      inside: { hub: ['Hub', 'Fits over the shaft and carries all the force. Small cracks start here.'], blade: ['Blade', 'The curved shape makes the lift. Most of it comes from the outer half, where the air is fastest.'], tip: ['Tip', 'The fastest part, and the source of much of the noise. Air spills around it, which wastes energy.'], pitch: ['Pitch path', 'The spiral shows how far the propeller would screw forward in one turn if air were solid. Real air slips.'], nut: ['Nut', 'Clamps the propeller to the motor.'] },
      because(r, b) { if (!r) return kit('prop', b); const p = r.config.prop, h = r.hover; return [`At ${p.diameter_in} inches it fits this frame with ${(r.spacing_mm - r.prop_mm).toFixed(0)} mm between neighbouring tips.`, ...(h ? [`In hover each one makes about ${(r.auw_g / r.config.n / h.power).toFixed(1)} g of lift per watt${h.extrapolated ? ', estimated below the lowest bench-test point' : ''}.`] : [])]; },
      graphic: 'efficiency',
    },
    battery: {
      name: 'Battery', what: 'The fuel tank. Most drones use lithium polymer packs, because they can release a lot of current for their weight.',
      how: ['Inside are flat cells of 3.7 V each, joined in series. The S number counts them, so 6S means six cells and 22.2 V.', 'mAh is how much charge it stores. Volts times amp-hours gives watt-hours, the real energy.', 'The C number is the current it claims to supply, as a multiple of its capacity. Many C ratings are optimistic.', 'A full cell is 4.2 V. Damage starts when a cell drops too low, so land with about 20 % left.'],
      choose: ['Compare watt-hours for each gram.', 'A bigger pack is also heavier, so each extra gram gives less extra time.', 'Li-ion packs store more energy per gram but supply less current. They suit gentle, long flights.', 'Match the plug, or fit one rated for the current.'],
      fail: ['A puffy, dented or punctured pack can catch fire. Stop using it.', 'Charge it on a surface that cannot burn, with a balance charger, and stay nearby.', 'Leaving it full for many days ages it. Store it at about 3.8 V per cell.'],
      inside: { cells: ['Cells', 'Each silver pouch is one 3.7 V cell. They are wired in a chain, so their voltages add up.'], wrap: ['Wrap', 'Thin plastic that protects the cells. It is not armour, so keep sharp carbon edges away.'], strap: ['Strap', 'Holds the pack on. A loose battery in flight means a crash.'], leads: ['Main wires', 'Thick, because all of the current goes through them. Thin wire would get hot.'], connector: ['Power plug', 'Often an XT60 or XT90. The number is roughly the amps it is made for.'], balance: ['Balance plug', 'One thin wire for every cell. The charger uses it to keep the cells equal.'] },
      because(r, build) { if (!r) return kit('battery', build); const b = r.config.battery; return [`It stores ${r.energy_wh.toFixed(0)} Wh and weighs ${kg(b.weight_g)}. That is ${(b.weight_g / r.auw_g * 100).toFixed(0)} % of the takeoff weight.`, ...(r.hover_min ? [`Hover uses about ${r.hover_w.toFixed(0)} W, which gives about ${r.hover_min.toFixed(0)} minutes with 20 % kept in reserve.`] : []), `Its label allows ${r.battery_a.toFixed(0)} A. Full throttle needs ${r.max_total_a.toFixed(0)} A.${r.battery_a < r.max_total_a ? ' That is too much for this pack, so avoid full throttle.' : ''}`]; },
      graphic: 'amps',
    },
    esc: {
      name: 'ESC', full: 'Electronic speed controller', what: 'The muscle between the battery and the motors. The flight controller asks for a speed, and the ESC switches battery power to make it happen.',
      how: ['The battery gives steady current. A brushless motor needs three currents that rise and fall in turn.', 'The ESC makes them with fast electronic switches called MOSFETs, six for each motor.', 'It senses where the magnets are from the voltage on the unused wire, then switches at the right moment.', 'With bidirectional DShot, it also reports motor speed back. The flight controller uses that to filter vibration.'],
      choose: ['Pick a continuous current rating above what the motor draws at full throttle.', 'Check that it accepts your battery voltage.', 'A 4-in-1 board is light and tidy. Separate ESCs are easier to replace and cool.', 'Check the hole spacing. 20x20 and 30.5x30.5 mm are common.'],
      fail: ['Voltage spikes destroy switches. Always solder the supplied capacitor to the battery pads.', 'A loose solder ball can short it. Use a smoke stopper for the first power-up.', 'One burnt switch makes a motor twitch, stop or get hot.'],
      inside: { board: ['Circuit board', 'Thick copper layers carry the current and spread the heat.'], pads: ['Motor pads', 'Three for each motor. The motor wires are soldered here.'], fets: ['MOSFETs', 'The switches. They turn on and off many thousands of times a second. The glow shows them firing in turn.'], brain: ['Control chip', 'A small processor that times the switches and reads the motor position.'], power: ['Battery pads', 'All of the current enters here. Use plenty of solder and heat.'], capacitor: ['Capacitor', 'Soaks up voltage spikes when motors brake. It protects everything else on the drone.'], sleeve: ['Heat-shrink sleeve', 'Insulates the board from the carbon frame, which conducts electricity.'] },
      because(r) { if (!r) return []; const e = r.config.esc; return [`Each motor can draw ${r.max_motor_a.toFixed(1)} A at full throttle. This ESC is rated for ${e.cont_a} A ${e.rating_kind || 'continuous'}.`, r.hover ? `In hover it carries only about ${r.hover.current.toFixed(1)} A for each motor, so it runs cool.` : '', e.type === '4in1' ? 'One board drives all four motors, which saves weight and wiring.' : e.type === 'integrated' ? 'It is built into the motor unit, so there is less wiring for you to do.' : 'Each motor has its own ESC, so one failure means replacing one small part.'].filter(Boolean); },
      graphic: 'phases',
    },
    fc: {
      name: 'Flight controller', what: 'The brain. It feels how the drone is moving, compares that with what you asked for, and corrects every motor, many hundreds or thousands of times a second.',
      how: ['A gyroscope measures how fast the drone is turning. An accelerometer senses which way is down.', 'The firmware compares the measured movement with your stick command. The difference is the error.', 'A PID loop turns the error into motor changes: P reacts to it now, I to error that stays, and D to how fast it is changing.', 'With GPS and a compass, firmware such as ArduPilot can also hold position and fly missions.'],
      choose: ['Choose the firmware first. Betaflight is for flying by hand. ArduPilot and PX4 are for autonomy.', 'Count the serial ports. The receiver, GPS, video and telemetry each need one.', 'For autonomous flight, look for a barometer and enough memory for logs.'],
      fail: ['Vibration reaches the gyro and the drone shakes, or the motors get hot. Use soft mounts and good propellers.', 'An arrow facing the wrong way in the settings causes an instant flip. Check the orientation before the first flight.', 'A short on a 5 V pin can kill the board.'],
      inside: { board: ['Circuit board', 'Mount it near the centre, with its arrow set correctly in the firmware.'], processor: ['Processor', 'Runs the firmware. F405 and H743 are common names. A faster chip has room for more features.'], imu: ['Gyro and accelerometer', 'The most important sensor on the drone. It measures rotation and acceleration.'], barometer: ['Barometer', 'Senses air pressure to estimate height. Cover it with foam so wind does not fool it.'], memory: ['Log memory', 'Records the flight. After a crash, this tells you what really happened.'], usb: ['USB port', 'Connects to your computer for setup. Remove the propellers first.'], ports: ['Ports', 'Connect the receiver, GPS, video system and ESC.'], case: ['Case', 'Protects the board and shields the barometer from wind.'], grommets: ['Soft mounts', 'Rubber rings that keep motor vibration away from the gyro.'] },
      because(r, b) { return [`This build runs ${b.firmware}.`, ...(r && r.config.fc && r.config.fc.mount !== 'case' ? [`Its ${r.config.fc.mount} mm hole pattern matches the ESC below it, so both share the same four screws.`] : [])]; },
      graphic: 'pid',
    },
    aio: {
      name: 'All-in-one board', what: 'A flight controller, four ESCs, a radio receiver and a video transmitter on one small board. It is what makes a 45 g drone possible.',
      how: ['The gyro senses movement and the processor works out the correction.', 'Tiny MOSFETs on the same board drive the four motors directly.', 'The receiver and video transmitter share the same power and circuit board, so there is almost no wiring.'],
      choose: ['Check that the receiver type matches your radio.', 'Check the motor plug and the hole pattern before you buy a spare.'],
      fail: ['If one section burns out, you replace the whole board.', 'The video transmitter gets hot without airflow. Do not leave it powered on the bench for long.'],
      inside: { board: ['Circuit board', 'Carries everything, and also acts as part of the structure.'], processor: ['Processor', 'Runs the flight firmware.'], imu: ['Gyro', 'Senses every tilt and turn.'], fets: ['MOSFETs', 'The switches that power the motors.'], radio: ['Radio section', 'Receives your stick commands and sends video.'], usb: ['USB port', 'For setup. Remove the propellers first.'] },
      because() { return ['At this size, separate boards would weigh too much.', 'Fewer wires and joints means less can break in a crash.']; }, graphic: 'pid',
    },
    frame: {
      name: 'Frame', what: 'The skeleton. It holds the motors in exactly the right places, protects the electronics and takes the hits.',
      how: ['Most frames are carbon fibre, which is stiff and light. A stiff frame lets the gyro feel the real movement and not a wobble.', 'Every arm is a lever, with the motor pushing up at the end. Thicker arms bend less.', 'Wheelbase is the diagonal distance between motors. It sets the largest propeller that fits.'],
      choose: ['Choose the propeller size first. It decides the frame.', 'Separate arms are easier to replace than a one-piece frame.', 'Check the motor holes and the board holes.', 'Ducts protect people and walls. They add weight and catch the wind.'],
      fail: ['Carbon conducts electricity. A wire rubbing on an edge can short.', 'A cracked arm or loose screw causes vibration. Squeeze and twist each arm after a crash.', 'Vibration loosens screws. Use thread lock where metal meets metal.'],
      inside: { arms: ['Arms', 'Carry the thrust and hit the ground first. Keep spares.'], bottom: ['Bottom plate', 'Clamps the arms together and carries the electronics.'], ducts: ['Ducts', 'Rings that guard the propellers. A well-shaped duct can also add some lift.'], standoffs: ['Standoffs', 'Metal posts that make space for the electronics.'], top: ['Top plate', 'Closes the box, which makes the frame much stiffer. It often carries the battery.'], screws: ['Screws', 'Usually M3 steel. Count them, because one lost screw can end up in a motor.'] },
      because(r) { if (!r) return ['This one is moulded plastic, not carbon. Plastic bends and springs back when it hits a wall.', 'The ducts are part of the frame, so they protect the propellers without extra screws.']; const f = r.config.frame; return [`Its motors sit ${f.wheelbase_mm} mm apart, corner to corner. That leaves ${(r.spacing_mm - r.prop_mm).toFixed(0)} mm between the propeller tips.`, `It weighs ${kg(f.weight_g)}, or ${(f.weight_g / r.auw_g * 100).toFixed(0)} % of the takeoff weight.`, ...(f.mtow_g ? [`The maker's takeoff limit is ${kg(f.mtow_g)}. This build is ${kg(r.auw_g)}.`] : [])]; },
      graphic: 'clearance',
    },
    camera: {
      name: 'Camera', what: 'Your eyes. It sends live video to your goggles, so you fly as if you were sitting inside.',
      how: ['The lens focuses light on a small sensor, which turns it into a picture.', 'The picture goes to the video transmitter. Low delay matters more here than beauty.', 'The camera is tilted up because a drone leans forward to fly forward. At speed, the view becomes level.'],
      choose: ['Analog is cheap and simple. Digital is much clearer but costs more.', 'A camera and transmitter must belong to the same system.', 'Check the width: 19 mm and 14 mm are common.', 'Beginners should start with 15 to 25 degrees of tilt.'],
      fail: ['The lens gets hit first. Buy one with a replaceable lens.', 'Too much tilt makes slow flight and landing hard.'],
      inside: { glass: ['Lens glass', 'A wide lens shows more and makes speed feel natural.'], barrel: ['Lens barrel', 'Screws in and out to set the focus. Lock it with its ring.'], housing: ['Housing', 'Protects the electronics. Side screws set the tilt.'], sensor: ['Image sensor', 'Turns light into an electrical signal. A larger one sees better in the dark.'], cable: ['Cable', 'Carries power and picture.'] },
      because() { return ['It sits at the front, inside the frame plates, so the carbon takes the hit and not the lens.']; }, graphic: 'tilt',
    },
    antenna: {
      name: 'Video antenna', what: 'The last piece of the video link. It turns the electrical signal from the video transmitter into radio waves.',
      how: ['Current flows back and forth in the small copper loops, and that sends out radio waves.', 'Most FPV video uses 5.8 GHz. The waves are about 5 cm long, so the antenna is small.', 'The signal forms a doughnut. It is strong to the sides and weak along the axis.', 'Many use circular polarisation. That helps reject echoes from walls.'],
      choose: ['Match the polarisation, right-hand or left-hand, on both ends.', 'Match the plug. SMA, RP-SMA, MMCX and U.FL are all different.', 'Mount it where carbon does not block it.'],
      fail: ['Never power a video transmitter without its antenna. The power has nowhere to go and can damage it.', 'A propeller can cut it. Tie it out of the way.', 'Pointing its tip straight at you gives the weakest signal.'],
      inside: { plug: ['Plug', 'Must be tight. A loose plug loses signal and heats the transmitter.'], coax: ['Coax cable', 'Carries the signal, shielded from interference. A sharp bend harms it.'], lobes: ['Radiating loops', 'This is the actual antenna. Their size sets the frequency.'], cap: ['Cap', 'Plastic that radio waves pass through. It protects the thin loops.'] },
      because() { return ['It stands at the back, away from the carbon and the propellers, with a clear view of you.']; }, graphic: 'pattern',
    },
    receiver: {
      name: 'Radio receiver', what: 'It hears your radio controller and passes your stick positions to the flight controller.',
      how: ['Your controller sends the stick positions many times a second.', 'The receiver decodes them and sends them down one wire as serial data.', 'If the signal stops, it reports a failsafe. The flight controller then lands, stops or returns home, depending on your settings.'],
      choose: ['It must match your radio system. ELRS and Crossfire do not work together.', '2.4 GHz antennas are small. 900 MHz gets around obstacles better.', 'Set and test the failsafe before you fly.'],
      fail: ['A broken antenna still works at close range and then fails far away. Do a range test.', 'An antenna lying flat on carbon loses much of its signal.'],
      inside: { board: ['Circuit board', 'Often smaller than a fingernail. Cover it with heat-shrink.'], radio: ['Radio chip', 'Picks your signal out of the noise. A metal lid shields it.'], processor: ['Processor', 'Decodes the signal and talks to the flight controller.'], antenna: ['Antenna', 'Keep it straight and away from carbon and power wires.'], pads: ['Solder pads', '5 V, ground, transmit and receive. TX goes to RX, and RX goes to TX.'] },
      because() { return ['This build does not depend on one brand. Use the receiver that matches your radio.', 'The model here is a generic example.']; }, graphic: 'range',
    },
    gps: {
      name: 'GPS and compass', what: 'It tells the drone where it is and which way it faces. Position hold, missions and return-to-home all depend on it.',
      how: ['Each satellite sends the exact time. The delay tells the receiver how far away that satellite is.', 'With four or more satellites, it can solve its position and correct its own clock.', 'GPS cannot tell which way a hovering drone faces. The compass does that.'],
      choose: ['Get one with a compass if you want autonomous flight.', 'Receivers that use several systems, such as GPS, Galileo and BeiDou, see more satellites.', 'RTK units reach centimetres, but need a base station or correction service.'],
      fail: ['Power wires make magnetic fields that turn the compass. The drone then circles or flies away. That is why it stands on a mast.', 'Buildings reflect signals and move the position by metres.', 'Taking off before it has a good fix can save the wrong home point.'],
      inside: { base: ['Base and cable', 'Has an arrow that must face forward, or be set in the firmware.'], receiver: ['Receiver chip', 'Tracks many satellites at once and calculates the position.'], board: ['Circuit board', 'Its copper also helps the antenna see upwards.'], compass: ['Compass chip', 'A tiny magnetic sensor. Keep it away from power wires and steel screws.'], patch: ['Patch antenna', 'A ceramic tile that listens to the sky. It must face up.'], dome: ['Cover', 'Plastic, because metal would block the satellites.'] },
      because() { return ['It is raised on a mast to keep the compass away from the current in the battery and motor wires.']; }, graphic: 'timing',
    },
    gear: {
      name: 'Landing gear', what: 'Legs that keep the propellers, battery and payload off the ground.',
      how: ['A wide stance stops the drone tipping over in wind or on a slope.', 'The legs bend a little and spread the shock of landing.', 'Soft feet reduce shaking while the drone stands with its motors running.'],
      choose: ['Leave space below the lowest part of the payload.', 'Wider is more stable. Lighter flies longer.', 'Folding legs keep out of the camera view, but add weight and parts that can fail.'],
      fail: ['Clamps slip or crack. Check them after a hard landing.', 'A leg caught in grass can flip the drone. Lift off cleanly, without dragging.'],
      inside: { legs: ['Legs', 'Carbon tubes. Strong lengthwise and weak if crushed, so do not over-tighten clamps.'], joints: ['Joints', 'Plastic clamps. They are meant to break before the frame does.'], skids: ['Skids', 'Spread the weight so the drone does not sink into soft ground.'], feet: ['Feet', 'Foam or rubber that absorbs shock and grips.'] },
      because() { return ['This drone carries its load underneath, so it needs legs. Small freestyle drones land on their belly to save weight.']; }, graphic: 'tip',
    },
    payload: {
      name: 'Payload', what: 'The reason the drone flies: a camera, a mapping sensor or something to deliver.',
      how: ['Every gram you add needs more thrust, and more power, all the time.', 'A camera usually hangs from a gimbal. Its motors turn against the movement of the drone, so the picture stays level.', 'It should hang under the centre of the drone, so all motors work equally.'],
      choose: ['Choose the payload first, then build the drone around it.', 'Check its weight, its power and how it is triggered.'],
      fail: ['Off-centre weight makes two motors work harder and get hot.', 'A loose payload shakes. That blurs the picture and disturbs the gyro.'],
      inside: { sensor: ['Camera or sensor', 'Does the job. Its value is often more than the whole drone.'], arm: ['Gimbal arm', 'Holds the camera at its balance point, so the motors only have to steady it.'], motors: ['Gimbal motor', 'Turns smoothly and slowly to cancel each movement.'], dampers: ['Rubber dampers', 'Stop fast vibration, which a gimbal motor cannot follow.'], mount: ['Mounting plate', 'Joins it to the drone, with room to slide for balance.'] },
      because(r) { return r ? [`This build is planned with ${kg(r.config.payload)} of payload. You can change that further down the page.`] : []; }, graphic: 'payload',
    },
    tank: {
      name: 'Spray tank', what: 'It holds the liquid for the field. A small pump pushes it through hoses to the nozzles under the arms.',
      how: ['The tank hangs in the centre, so the balance stays right as it empties.', 'The pump sets the flow. The controller can match the flow to the flying speed for an even dose.', 'Air from the propellers pushes the droplets down into the plants.', 'The drone gets lighter as it sprays, so power use falls through the flight.'],
      choose: ['Baffles inside stop the liquid from sloshing.', 'Nozzle size sets droplet size. Small drops cover better, but wind carries them away.', 'Pick a tank that lifts out quickly for refilling.'],
      fail: ['Blocked nozzles leave stripes. Rinse the system after every use.', 'Liquid moving from side to side can make the drone swing.', 'Chemicals are dangerous. Follow the label, wear protection and check the local rules.'],
      inside: { shell: ['Tank', 'Tough plastic that resists chemicals and lets you see the level.'], liquid: ['Liquid', '10 litres of water weighs 10 kg, more than a third of this drone.'], cap: ['Filler cap', 'Has a vent. Without air coming in, the pump could not pull liquid out.'], pump: ['Pump', 'Makes the pressure. The controller sets its speed.'], hose: ['Hose', 'Runs along the arm to the nozzle.'], nozzle: ['Nozzle', 'Breaks the liquid into fine drops.'] },
      because() { return ['Ten litres is a full load for this frame. The hover time shown is with a full tank, so it is the worst case.']; }, graphic: 'payload',
    },
    fuselage: {
      name: 'Fuselage', what: 'The body of the plane. It joins the wing to the tail and carries the battery and electronics.',
      how: ['It holds the tail far behind the wing, so small tail forces can steer the plane.', 'The heavy battery sits near the front. Sliding it moves the balance point.', 'The balance point must be ahead of the neutral point. Then the plane corrects itself after a gust.'],
      choose: ['Foam is light, cheap and easy to repair.', 'Leave space to slide the battery for balance.', 'Make openings for cooling air to enter and leave.'],
      fail: ['Tail-heavy is the classic first-flight crash. Check the balance every time you change something.', 'Foam goes soft in a hot car.'],
      inside: { nose: ['Nose', 'Takes the hit. It may also hold the motor.'], hatch: ['Hatch', 'Opens for the battery. Tape or a magnet must hold it shut.'], battery: ['Battery bay', 'Slide the pack to set the balance.'], avionics: ['Electronics', 'The autopilot sits near the balance point, level and facing forward.'], shell: ['Walls', 'Light foam forms a stiff box.'], boom: ['Tail boom', 'The lever arm for the tail.'] },
      because(r, b) { return [b.vtol ? 'EPP foam is light and springs back after small knocks.' : 'Foam board costs very little, so a crash is a cheap lesson.']; }, graphic: 'balance',
    },
    wing: {
      name: 'Wing', what: 'It makes the lift. That is why a plane flies much longer than a multirotor with the same battery.',
      how: ['The wing meets the air at a small angle and pushes it down. The air pushes the wing up.', 'Lift grows with the square of speed. Twice the speed gives four times the lift.', 'Too slow or too steep, and the air no longer follows the top surface. Lift drops suddenly. That is a stall.', 'Ailerons on the outer edges move in opposite directions and roll the plane.'],
      choose: ['A long, narrow wing glides better. A short, wide one is stronger.', 'A high wing is steadier, so it is good for a first plane.', 'Wing loading is weight divided by wing area. Lower means slower, easier flight.'],
      fail: ['Turning tightly at low speed can stall one wing. Keep your speed up near the ground.', 'A loose servo rod lets the aileron flap about. Pull on each one before flight.', 'A twisted wing always wants to roll.'],
      inside: { skin: ['Wing surface', 'Its shape decides how much lift and drag you get.'], spar: ['Spar', 'A carbon tube that takes the bending. Without it, the wing would fold.'], aileron: ['Aileron', 'Moves up on one side and down on the other to roll.'], servo: ['Servo', 'A small geared motor that moves to an exact angle.'], linkage: ['Pushrod', 'Connects the servo to the aileron.'], root: ['Wing root', 'Where all of the lift passes into the body.'] },
      because(r, b) { return b.vtol ? ['The 1.2 m wing carries the aircraft in cruise, so the motors only have to push it forward.'] : ['On the logged flight it cruised at 11-12 m/s and used about 6 A. The wing did the lifting.']; }, graphic: 'lift',
    },
    tail: {
      name: 'Tail', what: 'It keeps the plane pointing forward, like the feathers on an arrow, and steers the nose.',
      how: ['The flat surface controls pitch. The upright one controls yaw.', 'Elevator up pushes the tail down, so the nose rises.', 'The tail is far from the balance point. That gives a small force a lot of leverage.'],
      choose: ['A longer tail boom needs a smaller tail.', 'Keep it light. Weight at the back is hard to balance.'],
      fail: ['A reversed elevator is a certain crash. Check that stick back means elevator up.', 'A loose hinge can flutter and break at speed.'],
      inside: { stabiliser: ['Stabiliser', 'The fixed part that keeps the nose steady.'], elevator: ['Elevator', 'Moves to raise or lower the nose.'], fin: ['Fin', 'Stops the plane from sliding sideways.'], rudder: ['Rudder', 'Turns the nose left and right.'], servo: ['Servo and rod', 'Moves the surface to an exact angle.'], boom: ['Boom', 'Joins the tail to the body.'] },
      because() { return ['The model shows a standard tail with separate surfaces, which is the easiest layout to understand.']; }, graphic: 'elevator',
    },
    tiltmotor: {
      name: 'Tilting motor', what: 'A motor that points up for takeoff and turns forward to cruise. It lets one aircraft be both a drone and a plane.',
      how: ['For takeoff, both front motors point up and work with the rear motor, like a three-motor drone.', 'As the aircraft gains height, a servo turns them forward and speed builds up.', 'Once the wing is fast enough to carry the weight, the rear motor stops.', 'To land, it all happens in reverse.'],
      choose: ['The tilt servo needs strong metal gears. It holds the full thrust of the motor.', 'Use firmware with tilt-rotor support, such as ArduPilot.'],
      fail: ['The change from hover to cruise is the riskiest moment. Do it high up, with space ahead.', 'If one side tilts and the other does not, the aircraft rolls hard. Test both servos on the ground.'],
      inside: { unit: ['Motor and propeller', 'The same motor lifts in hover and pulls in cruise.'], servo: ['Tilt servo', 'Turns the motor through about 90 degrees and holds it there.'], boom: ['Boom', 'Holds the motor ahead of the wing, in clean air.'] },
      because() { return ['Two of its three motors work in both modes, so little weight is wasted in cruise.']; }, graphic: 'vector',
    },
  };
  // Which parts a build has. `c` is the resolved parts list, or null for kits and planes.
  Object.defineProperty(K, 'partsOf', { value: (b, c) => {
    if (b.plane) return ['fuselage', 'wing', 'tail', 'motor', 'prop', ...(b.vtol ? ['tiltmotor'] : []), 'battery', 'fc'];
    if (!c) return ['frame', 'motor', 'prop', 'aio', 'battery', 'camera', 'antenna'];
    const four = c.esc.type === '4in1';
    return ['frame', 'motor', 'prop', 'esc', ...(c.fc || !four ? ['fc'] : []), 'battery', ...(four ? ['camera', 'antenna', 'receiver'] : ['gps', 'receiver', 'gear']), ...(b.motors === 6 ? ['tank'] : b.payload_g ? ['payload'] : [])];
  } });
  return K;
});
