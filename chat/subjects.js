/* Drawing sheets for common animals and flowers. The matching ones are added to picture and video prompts. */
(()=>{
const ANIMAL=" Layout: side body with the head turned to the viewer; feet on the ground line; head, neck, legs and tail overlap the body so nothing floats; two eyes with a white highlight.";
const S=[
["cat|kitten|گربه|قطة","Cat: round head, two triangle ears with pink inside, big almond eyes with vertical pupils, small pink triangle nose, 'w' mouth, 3 whiskers each side, sitting pear-shaped body, two front paws, long curved tail, tabby stripes. Orange, grey or brown."+ANIMAL],
["dog|puppy|سگ|کلب","Dog: head with a long muzzle, black oval nose, floppy ears hanging at the sides, round eyes, pink tongue, sturdy body, four legs with paws, raised tail. Golden or brown with a lighter chest."+ANIMAL],
["cow|cattle|calf|گاو|بقرة","Cow: large rectangular body, broad head, wide pink muzzle with two nostrils, two short curved horns, two side ears, four straight legs with dark hooves, pink udder with teats between the back legs, thin tail with a tuft. White with irregular black patches inside the body."+ANIMAL],
["horse|pony|اسب|حصان","Horse: long head, pointed ears, long curved neck with flowing mane, muscular body, four long slender legs with knees and hooves, long flowing tail. Brown with dark mane."+ANIMAL],
["sheep|lamb|گوسفند","Sheep: fluffy body made of many overlapping white circles, dark face and ears, four short dark legs, small tail."+ANIMAL],
["pig|خوک","Pig: round pink body, round snout with two nostrils, triangle ears, four short legs, curly tail."+ANIMAL],
["lion|شیر|أسد","Lion: huge ragged brown mane ringing the golden face, round ears, broad nose, whiskers, strong body and paws, tail with a dark tuft."+ANIMAL],
["tiger|ببر|نمر","Tiger: orange body, black stripes, white muzzle, chest and belly, round ears, long striped tail."+ANIMAL],
["elephant|فیل|فيل","Elephant: huge grey body, very large fan ears, long curved trunk, two white tusks, four thick pillar legs with toenails, thin tail."+ANIMAL],
["giraffe|زرافه","Giraffe: very long neck, small head with two knobbed ossicones, long thin legs, yellow coat with brown polygon patches."+ANIMAL],
["rabbit|bunny|خرگوش|أرنب","Rabbit: two very long upright ears with pink inside, round head, pink nose, big back feet, fluffy round tail."+ANIMAL],
["bear|panda|خرس","Bear: big round body, round ears, short muzzle, thick legs; brown, or for a panda white with black ears, eye patches and legs."+ANIMAL],
["fox|روباه","Fox: orange, pointed black-tipped ears, narrow white muzzle and chest, dark legs, big bushy tail with white tip."+ANIMAL],
["monkey|میمون","Monkey: brown body, tan face and round side ears, long arms, long curling tail."+ANIMAL],
["chicken|hen|rooster|مرغ|خروس","Chicken: plump oval body, small head, red comb and wattle, short orange beak, folded wing, two thin orange legs with three toes, fan tail."],
["bird|parrot|پرنده","Bird: oval body, round head, pointed beak, one eye, layered wing, tail feathers, two thin legs standing on a branch."],
["duck|اردک","Duck: rounded body floating on water, long curved neck, flat orange bill, folded wing, small upturned tail."],
["owl|جغد","Owl: upright round body, two very large forward eyes in pale discs, small hooked beak, ear tufts, folded wings, talons on a branch."],
["fish|ماهی|سمكة","Fish: tapered oval body, forked tail, top and bottom fins, side fin, gill curve, scale arcs, one eye, bubbles in blue water."],
["butterfly|پروانه|فراشة","Butterfly: symmetric upper and lower wings with patterns, slim segmented body, two curled antennae."],
["rose|گل رز|وردة","Rose: 4 rings of overlapping curved petals spiralling to a tight centre, darker inside, green sepals, stem with thorns, serrated leaves."],
["tulip|لاله","Tulip: cup of 3 overlapping pointed petals, straight stem, two long blade leaves."],
["sunflower|آفتابگردان","Sunflower: two rings of 16+ pointed yellow petals rotated around a large brown disc with seed dots, thick stem, big heart-shaped leaves."],
["daisy|بابونه","Daisy: 18+ thin white petals rotated evenly around a domed yellow centre, thin stem."],
["lotus|water lily|نیلوفر","Lotus: layered pointed pink petals opening upward, yellow centre, flat round lily pad on water."],
["orchid|ارکیده","Orchid: five broad petals with a distinct lower lip, several blooms on one arching stem, thick leaves at the base."],
["lily|سوسن","Lily: six long pointed petals curving back, long stamens with brown tips, speckled centre."],
["flower|flowers|bouquet|گل|زهرة","Flowers: each bloom is evenly rotated petals (use transform='rotate(a cx cy)') around a centre, on its own stem with leaves; vary sizes and colours."],
["tree|درخت","Tree: tapered brown trunk with branches, crown of many overlapping green shapes in 3 shades, shadow on the ground."]];
/* English words match whole words (with a plural s); other scripts match whole words too */
const RE=S.map(([k,v])=>[new RegExp("(^|[^\\p{L}])(?:"+k+")(?:s|es)?(?![\\p{L}])","iu"),v]);
window.XMM_SUBJECTS=text=>{const t=String(text||"");return RE.filter(([r])=>r.test(t)).slice(0,4).map(x=>x[1]).join("\n")};
})();
