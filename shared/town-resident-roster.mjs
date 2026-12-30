import { townBuilding } from './town-catalog.mjs';

// Strings denote an indoor shift. A doorway denotes a shift on the street side.
const inn = 'lantern-rest-inn', yard = 'trestlewright-yard', herbs = 'the-stillroom';
const scales = 'market-weighhouse', oven = 'market-bakehouse', candle = 'market-chandlery';
const freight = 'drovers-freight-yard', wheel = 'drovers-wheelwright', hall = 'drovers-hall';
const gate = 'old-wall-gatehouse', chapel = 'old-wall-chapel', records = 'old-wall-record-hall';
const shelter = 'waystone-shelter', grain = 'waystone-granary', shed = 'waystone-cart-shed';
const shore = 'shorelight-inn', oil = 'shorelight-chandlery', nets = 'shorelight-net-loft';
const cistern = 'cistern-caravanserai', lodge = 'rimeback-lodge', packet = 'sound-packet-station';
const stair = 'ferrymans-stair', inverted = 'inverted-watchhouse';
const outside = doorId => ({doorId});
const point = (x,y) => ({x,y});
const brook = point(2,12), clearing = point(2,16), graves = point(18,2), common = point(12,14);

function shift(place, activity, line, posture = 'work', workProp = null) {
  const building = typeof place === 'string' ? townBuilding(place) : null;
  const location = building?.door ?? (place.doorId ? townBuilding(place.doorId).door : place);
  return Object.freeze({x: location.x, y: location.y, ...(building ? {buildingId:building.id} : {}), activity, line, posture,
    ...(workProp ? {workProp} : {})});
}
const sleep = (place, activity, line) => shift(place, activity, line, 'rest');
const meal = (place, activity, line) => shift(place, activity, line, 'sit');
const watch = (place, activity, line) => shift(place, activity, line, 'watch');

function resident(id, name, role, workplaceId, homeId, color, task, relationship, stops) {
  const work = townBuilding(workplaceId);
  return Object.freeze({id, name, role, regionId:work.regionId, settlementId:work.settlementId, wardId:work.wardId,
    workplaceId, homeId, color, task, relationship, stops:Object.freeze(stops)});
}

export const DISTRICT_RESIDENTS = Object.freeze([
  resident('brook-sawyer', 'Tamsin Fell', 'Sawyer', yard, yard, '#ba8b69', 'tools', 'Hal Tern taught Tamsin to mark bridge oak by its end grain.', [
    shift(brook, 'Rolling oak above the high-water mark', 'The river took the bottom course last winter. I stack above that scar now.'),
    shift(yard, 'Stacking the landing’s timber at Hal’s bench', 'Two chalk bars for Hal. Leave the crooked end on; he cuts his own pins.'),
    meal(inn, 'Sharing broth with the bridge crew', 'Hal always brings the bowl with the chip.'),
    shift(yard, 'Sawing bridge planks to Hal’s tally', 'Saw on the waste side of his blue line.'),
    shift(clearing, 'Banking sawmill scraps for charcoal', 'The scraps burn slow if I keep the heap tight.'),
    sleep(yard, 'Sleeping in the saw loft', 'Knock on the rail if the brook reaches the oak.'),
  ]),
  resident('brook-reed-cutter', 'Effie Wren', 'Reed cutter', herbs, herbs, '#91a273', 'basket', 'Effie brings Linn the roots that grow under the clean reeds.', [
    shift(brook, 'Cutting reeds while the stalks are wet', 'Leave a hand of green above the water. It grows back straighter.'),
    shift(herbs, 'Sorting black-root mint from the reed bundle', 'Linn wants the roots with their mud on. I tie those apart.'),
    meal(common, 'Unwrapping a heel of bread', 'A reed mat keeps the bread off the wet bench.'),
    shift(outside(freight), 'Lashing bundles for the pack shed', 'They fit the cart if the cut ends all point one way.'),
    shift(herbs, 'Hanging mint beneath the drying screens', 'Mind the dark bunch. We picked that after the bell.'),
    sleep(herbs, 'Sleeping behind the rush screens', 'The greenest mats smell sweet after dark.'),
  ]),

  resident('market-weighmaster', 'Bran Rusk', 'Weighmaster', scales, scales, '#a77e61', 'tools', 'His clerk Idra keeps a second copy of every disputed weight.', [
    shift(scales, 'Balancing the empty grain pans', 'A level pan points straight at the notch in the sill.'),
    shift(outside(scales), 'Weighing sacks beside the street scale', 'One sack at a time. The brass weight goes on after the pan settles.'),
    meal(oven, 'Collecting a crust and the flour receipt', 'A dusting in the sack is fair. A handful is not.'),
    shift(freight, 'Checking the carters’ stamped weights', 'That cart sank to its rims halfway here. We weigh it again.'),
    shift(scales, 'Sealing the day’s weight box', 'See the little split? Idra cut it so a fresh seal leaves a mark.'),
    sleep(scales, 'Sleeping above the brass weight chest', 'The key stays on its string.'),
  ]),
  resident('market-clerk', 'Idra Venn', 'Market clerk', scales, scales, '#ba9a77', 'basket', 'Idra copies weighmaster Bran’s freight entries for Mair in the record hall.', [
    shift(records, 'Fetching yesterday’s freight sheet', 'A number rubbed thin leaves a pale burr underneath.'),
    shift(scales, 'Copying the weight of each arriving sack', 'Keep both slips. One is yours and one comes back with the cart.'),
    meal(outside(oven), 'Folding the lunch tally into a pocket', 'If I put it by the fire the wax runs.'),
    shift(outside(freight), 'Taking delivery signatures from carters', 'Leave room for the wheel mark below your name.'),
    shift(records, 'Filing the matching copy of the freight tally', 'Mair keeps the original tied in blue. Mine is gray.'),
    sleep(scales, 'Asleep behind the clerk’s screen', 'The slate by the latch holds the last public tally.'),
  ]),
  resident('market-baker', 'Una Beck', 'Baker', oven, oven, '#c49b76', 'basket', 'Rafe grinds Una’s flour; she saves his first warm loaf.', [
    shift(scales, 'Collecting a weighed sack of rye flour', 'Give me the sack with the purple thread. Rafe milled it last.'),
    shift(oven, 'Scoring the rye loaves before baking', 'A long cut opens like a door; six short ones keep the crust on.'),
    meal(outside(oven), 'Setting warm rye loaves on the street counter', 'The end piece is still hot enough to sting.'),
    shift(outside(scales), 'Returning the empty flour sack', 'Touch the seam. A dry sack goes back lighter than Bran expects.'),
    shift(oven, 'Feeding tomorrow’s sour starter', 'A spoon of yesterday lives in every new batch.'),
    sleep(oven, 'Sleeping on the warm oven bench', 'Lift the starter clear of the fire if it rises past the rim.'),
  ]),
  resident('market-miller', 'Rafe Beck', 'Miller', oven, oven, '#b0a083', 'tools', 'Una is his sister; they argue about how fine to grind the last sack.', [
    shift(outside(freight), 'Checking the rye seals on the first cart', 'The Waystone stamp is a stone with a nick in its corner.'),
    shift(oven, 'Dressing the little millstone at the bakehouse', 'A blunt face warms the grain until it tastes old.'),
    meal(common, 'Breaking his sister’s first loaf in half', 'Listen to the crust. She has the oven right today.'),
    shift(scales, 'Weighing flour and bran separately', 'The chickens get the coarse meal. We still weigh it.'),
    shift(oven, 'Sweeping the mill hopper clean', 'Two kernels left overnight will bring a whole family of mice.'),
    sleep(oven, 'Sleeping in the hopper loft', 'The mill runs again when Bran opens the scales.'),
  ]),
  resident('market-chandler', 'Oren Tallow', 'Chandler', candle, candle, '#bd9758', 'lantern', 'Oren cuts a longer wick for Kit’s windward gate lamp.', [
    shift(candle, 'Rendering fat in the small copper pan', 'The clear skim goes in lamps. The last greasy ladle goes in soap.'),
    shift(outside(candle), 'Setting wrapped wicks on the counter', 'Count the twists. Three for the gate, two for a room.'),
    meal(inn, 'Eating under Kit’s spare lantern hook', 'The hook swings when the brook cart crosses.'),
    shift(candle, 'Measuring oil for the evening lamp round', 'Kit leaves the empty gate tin on that nail.'),
    shift(outside(gate), 'Checking a newly filled storm lamp', 'A wavering flame means the breather hole is wet.'),
    sleep(candle, 'Resting above the tallow pans', 'The lamp order book is by the shutter.'),
  ]),
  resident('market-porter', 'Fen Toll', 'Market porter', scales, hall, '#8b9a82', 'basket', 'Fen brings Sela’s loads to Bran and brings her back the brass seal.', [
    shift(freight, 'Laying out slings for the first market load', 'The wide sling is for rye. A narrow one cuts the sack.'),
    shift(outside(scales), 'Lifting sacks onto the balance', 'Give me the near corner when the pan is still.'),
    meal(outside(oven), 'Taking a heel from the cooling rack', 'Crumbs weigh nothing till they get down your collar.'),
    shift(candle, 'Stacking oil tins upright by the wicket', 'The solder seam goes away from the door latch.'),
    shift(hall, 'Handing the last brass seal to the dispatcher', 'Sela keeps a tally of these; do not pocket one.'),
    sleep(hall, 'Asleep on the carriers’ long bench', 'The foot of the bench is for muddy boots.'),
  ]),
  resident('market-sweeper', 'Willa Quill', 'Street sweeper', scales, hall, '#98a075', 'tools', 'Willa tells archivist Mair which scraps blew out of the weighhouse.', [
    shift(outside(oven), 'Sweeping the bread queue clear', 'Mind the flour. It turns to paste if you wet it first.'),
    shift(outside(scales), 'Separating paper scraps from the straw', 'A dated corner is worth keeping. Mair can place it.'),
    meal(common, 'Watching sparrows take the flour dust', 'One of them has a white foot from standing in the sack.'),
    shift(outside(records), 'Returning a damp slip to the record hall', 'The ink held. The thumb mark did too.'),
    shift(outside(candle), 'Sweeping wax off the gutter grating', 'If the wax cools in the drain the rain has nowhere to go.'),
    sleep(hall, 'Sleeping in the broom alcove', 'Set the broom bristles up if you borrow it.'),
  ]),

  resident('drovers-dispatcher', 'Sela Marr', 'Dispatcher', freight, hall, '#ba8064', 'basket', 'Sela leaves a freight key with night porter Odo before she turns in.', [
    shift(freight, 'Chalking the first dispatches on the board', 'One crate can go by the steps. Put a loaded cart on the ferry road.'),
    shift(outside(freight), 'Matching waiting carts to freight orders', 'Start at the timber landing if your purse is empty. The load belongs to Hal.'),
    meal(hall, 'Eating with the outgoing drivers', 'I can tell you who left by the hooks with no reins on them.'),
    shift(outside(wheel), 'Rescheduling the cart with a split wheel', 'A missed boat costs less than a lost axle.'),
    shift(freight, 'Handing the late cargo tally to Odo', 'He takes the board until I come down in the morning.'),
    sleep(hall, 'Sleeping above the teamsters’ hearth', 'The night porter has my duplicate key.'),
  ]),
  resident('drovers-wheelwright', 'Ivo Spoke', 'Wheelwright', wheel, wheel, '#aa9371', 'tools', 'Ivo fits his sister Anja’s cart before all the other wagons.', [
    shift(outside(wheel), 'Wetting a new ash rim', 'Listen when the fibers settle. A dry bend cracks like a twig.'),
    shift(wheel, 'Paring spokes to the axle pattern', 'A little light in this joint means a lot of play on the road.'),
    meal(hall, 'Counting wheel tracks from the hall step', 'Three wagons, but one is leaning left. It will call here tomorrow.'),
    shift(outside(freight), 'Testing a loaded handcart for a loose hub', 'Rock it toward the blue mark. You can feel the pin give.'),
    shift(wheel, 'Marking the cart ready in blue chalk', 'The driver wipes this mark off at the far gate.'),
    sleep(wheel, 'Sleeping beside a rack of dry rims', 'The round bars make steady bedposts.'),
  ]),
  resident('drovers-ostler', 'Garr Clee', 'Ostler', hall, hall, '#859469', 'basket', 'Garr minds Anja’s mule and shares the late round with Odo.', [
    shift(hall, 'Watering the teams before the harness goes on', 'Let them drink before you ask them to stand.'),
    shift(outside(freight), 'Leading a patient mule to its traces', 'Give her your shoulder and she will walk straight.'),
    meal(outside(hall), 'Warming an apple in his pocket', 'Half now, half when the traces are off.'),
    shift(outside(wheel), 'Walking a tired team clear of the cart', 'Mend the wheel with the mule clear of the sparks.'),
    shift(hall, 'Forking fresh straw into the standing stalls', 'Odo heard one team stamping at the bell last night.'),
    sleep(hall, 'Dozing in the stall loft', 'Leave a light in the passage if a wet team comes in.'),
  ]),
  resident('drovers-harness-maker', 'Perrin Ash', 'Harness maker', wheel, wheel, '#a9826e', 'tools', 'Perrin and Garr test every new collar on the same patient mule.', [
    shift(wheel, 'Cutting hide to the carters’ shoulder marks', 'A strap stretches along the grain. Cut across and it parts.'),
    shift(outside(freight), 'Trying a stitched strap against a loaded shaft', 'You should get two fingers under it without pinching them.'),
    meal(hall, 'Binding a cracked mug handle with offcuts', 'This leather will outlast the cup.'),
    shift(wheel, 'Punching a row of brass-bound holes', 'The last hole is for the ferry climb.'),
    shift(outside(hall), 'Hanging the repaired harness on Garr’s peg', 'Feel along the stitches in the dark. The new thread is rough.'),
    sleep(wheel, 'Sleeping beside the cutting table', 'Coil the leather; do not fold it.'),
  ]),
  resident('drovers-carter', 'Anja Spoke', 'Freight carter', freight, hall, '#a59574', 'tools', 'Anja trusts her brother Ivo to spot a split rim before the wagon leaves.', [
    shift(outside(wheel), 'Asking Ivo to sound a cart rim', 'My brother hears a split five miles before I feel it.'),
    shift(brook, 'Loading timber beside the brook', 'Heavy end toward the axle. A cart will carry what a shoulder cannot.'),
    meal(inn, 'Settling her lunch on the carters’ board', 'One mark beside the axle sign. I will settle after the ferry.'),
    shift(outside(freight), 'Turning the loaded wagon toward Amber Reach', 'Carts take the ferry. Save those coastal steps for your own two feet.'),
    shift(freight, 'Closing out her wagon slip', 'Match the shaft number and the weight before you sign.'),
    sleep(hall, 'Sleeping under a patched wagon cover', 'If it rains inside, wake the wheelwright.'),
  ]),
  resident('drovers-farrier', 'Sol Bream', 'Farrier', wheel, hall, '#a78b81', 'tools', 'Sol swaps crooked nails for the best of Tamsin’s charcoal.', [
    shift(clearing, 'Choosing dry charcoal from yesterday’s clamp', 'The light pieces give the quickest heat.'),
    shift(outside(wheel), 'Shaping an iron shoe beside the yard anvil', 'Watch the color at the toe; that is the part that cools first.'),
    meal(hall, 'Cooling the tongs in a horse bucket', 'Keep your soup bowl away from my quench.'),
    shift(outside(freight), 'Rasping a road shoe smooth', 'A proud nail on a cobble tells every dog you are coming.'),
    shift(wheel, 'Banking the forge for the night', 'Ash over the heart will hold a coal till dawn.'),
    sleep(hall, 'Sleeping with his boots under the settle', 'The first hammer wakes me.'),
  ]),
  resident('drovers-night-porter', 'Odo Marr', 'Night porter', freight, hall, '#8ba1a2', 'lantern', 'Odo takes the freight board from his sister Sela each evening.', [
    shift(outside(freight), 'Signing the night loads over to Sela', 'Both chalk lines are mine. The third was there when I came on.'),
    sleep(hall, 'Sleeping behind the day shutter', 'Wake me if my sister sends the brass token.'),
    meal(inn, 'Eating the carter’s stew after the noon bell', 'Late breakfast for a man who counts at midnight.'),
    shift(outside(gate), 'Learning the watch tally for the night', 'I need the two axle marks before the gate shuts.'),
    shift(freight, 'Opening the night freight wicket', 'Rye to the left, lamp oil against the back wall.'),
    watch(outside(freight), 'Receiving late wagons by lantern', 'Still taking loads. Sela gets a copy when the sun is up.'),
  ]),

  resident('old-wall-captain', 'Ada Vey', 'Gate captain', gate, gate, '#8994a7', 'tools', 'Ada keeps Corin’s day book and Ersa’s night book tied on the same ring.', [
    shift(gate, 'Comparing the two watch books', 'A cart cannot pass twice without a return stroke. Look here.'),
    shift(outside(gate), 'Setting the day watch at the gate', 'Leave the middle open. A stretcher needs just as much road as a cart.'),
    meal(hall, 'Checking the carriers’ tally over soup', 'The high gate saw three teams. Which one stayed here?'),
    shift(outside(chapel), 'Hearing the bell keeper’s account', 'I write the time he heard it. I do not guess who rang.'),
    shift(gate, 'Passing the wicket keys to Ersa', 'One for the wicket, one for the lamp, and no key for the road.'),
    sleep(gate, 'Sleeping above the inner wicket', 'The watch can reach me by knocking on that beam.'),
  ]),
  resident('old-wall-day-watch', 'Corin Bale', 'Day watchkeeper', gate, gate, '#8f9b9b', 'tools', 'Corin leaves the chalk where Ersa can find it without lighting a lamp.', [
    watch(outside(gate), 'Raising the day shutter', 'See the ruts? The big one is last night’s wet wheel.'),
    watch(outside(gate), 'Checking the lead wagon seals', 'Show me the mark. I have no need to untie an honest load.'),
    meal(gate, 'Eating from a tin beside the tally board', 'Ersa marked a wheel with one spoke missing. Look if you pass it.'),
    shift(outside(records), 'Delivering the gate roll to the archive', 'By the ink line, two men came back without their cart.'),
    shift(gate, 'Hanging the day key in the watch box', 'Hear the hook catch. If you miss it the key slides under the shelf.'),
    sleep(gate, 'Sleeping in the upper guardroom', 'Ersa has the outer stair tonight.'),
  ]),
  resident('old-wall-night-watch', 'Ersa Lye', 'Night watchkeeper', gate, gate, '#797f9c', 'lantern', 'Ersa keeps Corin’s day lens wrapped in wool through her night shift.', [
    shift(gate, 'Leaving a slate of night marks for Corin', 'That pale scratch is from a wheel rim, not my chalk.'),
    sleep(gate, 'Sleeping beside the shuttered arrow slit', 'I have seen enough daylight from this side of the shutter.'),
    meal(inn, 'Taking her first hot meal after the watch', 'Edda leaves the heel under a cloth for me.'),
    shift(outside(candle), 'Collecting a hooded gate lamp', 'A hood keeps my eyes on the road instead of the flame.'),
    watch(outside(gate), 'Taking the outer watch beneath the wall', 'If the lamps go out, walk toward the inn and the gate.'),
    watch(outside(gate), 'Counting wheels by sound at the night gate', 'More footfalls than wheels tonight.'),
  ]),
  resident('old-wall-bell-keeper', 'Oswin Vale', 'Bell keeper', chapel, chapel, '#a6a292', 'lantern', 'Oswin sends his bell rubbings to Mara at the marsh sounding post.', [
    shift(chapel, 'Checking the winding on the chapel rope', 'The hemp leans clockwise. A return twist is a hand mark.'),
    shift(outside(chapel), 'Marking each bell stroke on slate', 'Mara could hear this one from the water when the wind was east.'),
    meal(common, 'Sharing bread with the gate watch', 'The chapel bell has a bright lip. The marsh one used to hum.'),
    shift(records, 'Filing the marks of a bell he did not ring', 'The mark is there. I would sooner show you than explain it.'),
    watch(outside(chapel), 'Keeping a candle at the chapel step', 'Cup the flame when the cold comes off the stone.'),
    sleep(chapel, 'Sleeping in the rope loft', 'If it rings, count the strokes before you wake me.'),
  ]),
  resident('old-wall-archivist', 'Mair Rill', 'Archivist', records, records, '#a89a88', 'basket', 'Mair matches Idra Venn’s freight copies against the chapel’s burial register.', [
    shift(records, 'Unwrapping the burial register', 'Dry fingers, please. The early sheets were made of rushes.'),
    shift(outside(records), 'Laying the public ledger on its sloping board', 'You can read this copy after my shutter closes. Keep the stone on its corner.'),
    meal(inn, 'Taking a rubbing of a thumbprint between bites', 'The inn book has room for a date and a name. This one gave us only the date.'),
    shift(records, 'Comparing a future date with the burial roll', 'Here is the leaf. Count yesterday’s strokes for yourself.'),
    shift(chapel, 'Checking the date of the chapel vigil', 'Oswin remembers the rain. The paper remembers the hour.'),
    sleep(records, 'Sleeping above the locked stacks', 'The copy is outside. The original stays dry here.'),
  ]),
  resident('old-wall-gravedigger', 'Hett Lorn', 'Gravedigger', chapel, chapel, '#8d826d', 'tools', 'Hett brings loose names from the ivy ground to Mair to be read aloud.', [
    shift(graves, 'Measuring the sunken beds at the ivy wall', 'Stand on the plank. The earth under those leaves is hollow.'),
    shift(graves, 'Clearing roots from the old burial stones', 'Leave the ivy on the names till I can rub them.'),
    meal(outside(chapel), 'Eating with her spade across her knees', 'The ground is wet enough for iron to rust in half a day.'),
    shift(records, 'Reading a loosened grave plate to Mair', 'There was fresh clay in the stamped letters. That is what troubles me.'),
    shift(outside(chapel), 'Cleaning burial tools by the last daylight', 'I count them going out and coming in.'),
    sleep(chapel, 'Resting in the sexton’s cot', 'Put the muddy boots on the lower rung.'),
  ]),
  resident('old-wall-mason', 'Bex Flint', 'Wall mason', gate, gate, '#a18c78', 'tools', 'Bex shares Hal’s rule for marking cracks in bridge and wall stone.', [
    shift(outside(gate), 'Chalking cracks above the inner arch', 'If the two chalk marks part, leave the arch to me.'),
    shift(outside(chapel), 'Measuring a loose bell cradle', 'That wedge is oak. Somebody replaced the old one after the rain.'),
    meal(yard, 'Borrowing Hal’s straightedge over lunch', 'A bridge and an arch both confess to a good straightedge.'),
    shift(graves, 'Pinning a split lintel at the burial ground', 'I mend the stone. Hett reads what is underneath.'),
    shift(gate, 'Recording the day’s mortar batches', 'Rainwater in the third bucket; see the darker join.'),
    sleep(gate, 'Sleeping in the mason’s bunk over the arch', 'I like to hear when a heavy cart comes through.'),
  ]),

  resident('reach-campkeeper', 'Tilda Reed', 'Waystone road cook', shelter, shelter, '#ca9d61', 'lantern', 'Tilda keeps a bowl by the fire for water carrier Olan on his last round.', [
    shift(shelter, 'Lighting the cookfire below the shelter', 'Count the carts coming down the grain road and you will know how much broth to draw.'),
    shift(outside(grain), 'Trading a hot breakfast for fresh rye', 'That millstone sets the pace of my whole morning.'),
    meal(shelter, 'Serving the drivers their noon porridge', 'Set wet cloaks by the door before you take a bowl.'),
    shift(outside(shed), 'Taking a pot to the ferry haulers', 'The loaded wagons go southeast. The steps are for the folk carrying parcels.'),
    shift(shelter, 'Covering a bowl for the water carrier', 'Olan takes the last bowl. I set a lid on it before he leaves the pool.'),
    sleep(shelter, 'Resting on the settle beside the banked fire', 'Fresh water stands in the blue crock.'),
  ]),
  resident('reach-stonekeeper', 'Dena Grey', 'Stonekeeper', shed, shed, '#9daab0', 'tools', 'Dena checks Tilda’s cart markers after every hard frost.', [
    shift(point(4,13), 'Brushing frost from the western waystone', 'The old cut faces the glade. The fresh one marks the ferry.'),
    shift(outside(shed), 'Testing the chocks for the ferry ramp', 'Turn the flat edge to the wheel when you wait.'),
    meal(shelter, 'Sharing a bowl beside the shelter door', 'I can hear a wagon on these stones before I see it.'),
    shift(point(24,18), 'Resetting the ferry road marker', 'Wheels here, boot soles up the stair. The stone remembers both.'),
    shift(shed, 'Recording settled stones in the cart book', 'The next driver gets the warning in writing.'),
    sleep(shed, 'Sleeping over the cart blocks', 'Prop the shaft before you leave it.'),
  ]),
  resident('reach-water-carrier', 'Olan Moss', 'Water carrier', grain, shelter, '#80a8b4', 'basket', 'Olan repays Tilda’s late suppers with the first fresh water from the upland pool.', [
    shift(point(10,8), 'Filling the grain-house water baskets', 'Upstream water for flour. The lower pool is for wheels.'),
    shift(grain, 'Dampening the grain chute against dust', 'A cloth over the chute keeps the meal in the sack.'),
    meal(shelter, 'Eating with the two empty baskets at his feet', 'Set the basket down square or the handle takes a twist.'),
    shift(point(12,8), 'Drawing water at the upland pool', 'Follow the perch ripples away from the path.'),
    shift(outside(grain), 'Delivering the last clean water to the mill', 'Tell Tilda I took the little gate back.'),
    sleep(shelter, 'Sleeping on the bench under the water rack', 'The baskets dry upside down.'),
  ]),
  resident('harbor-lamplighter', 'Ilen Marr', 'Harbor lamplighter', oil, shore, '#d4b679', 'lantern', 'Ilen writes tide marks on the oil slips she sends upriver to Kit Fen.', [
    shift(point(12,14), 'Wiping salt from the shoreward lamp', 'Yesterday’s spray stopped level with the bottom hook.'),
    sleep(shore, 'Sleeping in the back loft after the night round', 'The lamp key hangs beside the inn ledger.'),
    meal(shore, 'Breaking bread above the landing', 'One blue nail for every wick the packet needs.'),
    shift(oil, 'Decanting the evening cans of lamp oil', 'The cleanest tin goes to Kit at Lantern Rest.', 'work', 'decant-oil'),
    shift(point(15,16), 'Lighting the quay from shore to water', 'Hold your hand behind the glass. Now you can see the wick.', 'work', 'light-quay'),
    watch(outside(shore), 'Tending the guide lamp above the docks', 'You can always see this light from the lower planks.'),
  ]),
  resident('harbor-net-mender', 'Tav Knot', 'Net mender', nets, nets, '#8aabbc', 'tools', 'Tav kept a strand of Mara’s sounding line to mend the packet’s lead rope.', [
    shift(nets, 'Sorting floats and sounding cord', 'I put the widow’s float in the top bin where the mice cannot reach.'),
    shift(point(14,16), 'Stretching the packet net above the tide', 'The torn diamonds tell you which way the current ran.'),
    meal(outside(shore), 'Eating on the dry side of the quay', 'Take the bench nearest the wall. The tide is due.'),
    shift(point(16,16), 'Checking the packet’s lead rope', 'Two strands worn through at a knot. Mara sees it the same way.'),
    shift(nets, 'Hanging the spliced sounding cord to dry', 'Never coil a wet splice tight.'),
    sleep(nets, 'Sleeping above the net beams', 'The chandler has my spare mooring line.'),
  ]),
  resident('harbor-gardener', 'Senn Brine', 'Salt gardener', oil, shore, '#9cae88', 'basket', 'Senn trades salve herbs with Linn Alder in jars waxed for the coast.', [
    shift(point(23,6), 'Picking pale roots in the sheltered salt garden', 'The leaves behind that low stone stay sweet.'),
    shift(oil, 'Sealing herb jars for the inland freight', 'Linn sends the jars back with the same wax still on them.'),
    meal(shore, 'Trading a salt herb for broth', 'A single leaf is enough for a whole pot.'),
    shift(point(22,7), 'Clearing the upper timber walk by the garden', 'Stand on the board and you can see where the tide cut a second channel.'),
    shift(oil, 'Packing salve beside the lamp tins', 'The little pots ride upright against the big tins.'),
    sleep(shore, 'Resting in the garden loft of Shorelight Inn', 'The blocks by the western door shelter the first shoots.'),
  ]),
  resident('siltglass-cistern-keeper', 'Neri Silt', 'Cistern keeper', cistern, cistern, '#c59766', 'basket', 'Neri saves chipped salt weights for Rimeback guide Fara.', [
    shift(cistern, 'Drawing the first bucket below the salt crust', 'Clear water leaves no ring on this old brass cup.'),
    shift(point(54,8), 'Reading the salt line on the caravan road', 'Your wheels will cut through here. Keep to the rut with the broken shell.'),
    meal(cistern, 'Sharing a shaded bench with the drovers', 'Let the mule drink once and wait before you offer the second bucket.'),
    shift(point(59,12), 'Marking the road cut beside the glass axle', 'A wheel went into the sand there. It came out glass.'),
    watch(outside(cistern), 'Showing a lantern to the last salt cart', 'Look toward the light and the eastern spur lies on your right.'),
    sleep(cistern, 'Sleeping beside the covered water jars', 'Do not leave the lid in the wind.'),
  ]),
  resident('rimeback-guide', 'Fara Bale', 'Pass guide', lodge, lodge, '#aa9e82', 'tools', 'Fara knots a new guide rope whenever Neri sends up a chipped salt weight.', [
    shift(lodge, 'Drying the pass ropes by the lodge stove', 'Ice breaks a wet rope inside the twist.'),
    shift(point(38,11), 'Checking each knot on the cairn rope', 'Count the three short knots before you leave the safe track.'),
    meal(lodge, 'Sharing barley broth at the stove', 'I tell travelers about the warm ash before I tell them about the cold.'),
    shift(point(44,7), 'Recording a thaw below the ash rift', 'This side of the stake melts even when the snow blows east.'),
    watch(outside(lodge), 'Hanging a guide lamp above the switchback', 'The lower light marks the lodge. Never follow a light under your feet.'),
    sleep(lodge, 'Sleeping in the rope loft', 'The door bar lifts if you push up at the nail.'),
  ]),
  resident('sound-packet-pilot', 'Len Buoy', 'Packet pilot', packet, packet, '#83a2ad', 'lantern', 'Len and Tav marked the same widow’s buoy before the last packet crossing.', [
    shift(packet, 'Counting the morning packet seals', 'The salt lighter carries six of those little marks.'),
    shift(point(11,33), 'Taking soundings from the lashed barges', 'Mud feels soft through the chain. Stone feels like a bell.'),
    meal(packet, 'Eating beside the packet window', 'A blue float for the way out, a white one to find us again.'),
    shift(point(15,36), 'Checking the line to the widow’s buoy', 'That lantern belongs to a woman who never missed a return boat.'),
    watch(outside(packet), 'Guiding the late packet into the reef berth', 'Let the bow settle before you reach for the rope.'),
    sleep(packet, 'Resting under a coil of dry canvas', 'Tap the chain against the rail if the tide turns early.'),
  ]),
  resident('underworld-ferryman', 'Orrel Fare', 'Ferryman of the ash stair', stair, stair, '#9d8876', 'lantern', 'Orrel remembers the keeper at the inverted gate by her left-hand lantern.', [
    shift(stair, 'Counting the fares on the ash sill', 'The penny has no face on it. Hold the bell mark toward the stair.'),
    shift(point(9,31), 'Measuring the flooded step with his oar', 'The last living foot made no print in this ash.'),
    meal(stair, 'Sitting with a cold cup above the waterline', 'I used to know when to pour the second cup.'),
    shift(point(17,34), 'Rubbing soot off an unlit brazier', 'That hollow holds a whole bell mark. Compare it with your penny.'),
    watch(outside(stair), 'Holding the lamp for the uphill procession', 'Listen before you step. More always come up than go down.'),
    sleep(stair, 'Dozing on the ferryman’s dry step', 'The boat knows the stair. Knock on the third stone.'),
  ]),
  resident('maddening-reverse-watch', 'Ena Mire', 'Keeper of the inverted watch', inverted, inverted, '#b4a6c0', 'lantern', 'Ena leaves a backward bell stroke for Orrel beyond the buried gate.', [
    sleep(inverted, 'Going to bed as the dawn watch arrives', 'Good night. Your footprints are already on the way out.'),
    watch(point(38,34), 'Dousing a lamp that has yet to be lit', 'The shadow on the left remembers the road. The other one remembers you.'),
    shift(inverted, 'Washing the bowl before the meal', 'I take the crumbs out first. They return when I lift the cloth.'),
    meal(point(44,37), 'Setting yesterday’s supper beside the rising well', 'Wait until the rain reaches the roof before you drink.'),
    shift(point(41,30), 'Unwinding the cord on the morning bell', 'At this hour the sound goes back into the bronze.'),
    shift(inverted, 'Waking for a dawn that already passed', 'Good morning. Put the lamp in my left hand this time.'),
  ]),
]);
