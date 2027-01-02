"""Alle Prompts der Vorlage „Uhrenmarke“ an einer Stelle. `python seite.py ziel.html` baut daraus die Seite mit Kopier-Knöpfen."""

MANN = ("a fictional man of about 40 who resembles no real or famous person: short dark hair greying at the temples, short trimmed beard, "
        "charcoal grey suit, open white shirt, no tie")
UHR = ("The wristwatch must match the attached reference images exactly: brushed steel case with polished edges, deep petrol-blue sunray dial, "
       "slim white baton markers with a double marker at 12, white hour and minute hands showing 10:09, one thin orange seconds hand, "
       "ribbed crown on the 3 o'clock side, three-row steel bracelet, a small white mountain-peak logo with the words BERGMANN AI below 12 o'clock. "
       "No date window, no second watch.")
STADT = ("a fictional modern waterfront city at dusk, thousands of warm window lights, generic slim towers of different heights, "
         "no real or recognisable landmark buildings")
LOOK = ("Look: real photograph from a high-end watch campaign, 35mm cinema camera, natural skin with pores and fine lines, true-to-life colours, "
        "soft contrast, subtle film grain. No plastic skin, no HDR look, no glow effects, no lens flare, no text except the dial, no watermark, no border.")

BILDER = [
 dict(id='b1', datei='1-start', titel='Bild 1: Halb unter Wasser', ziel='Das Erste, was Besucher sehen. Die linke Seite bleibt leer für die Überschrift.',
  anhang='Beide Uhr-Bilder (vorne und schräg)', text=f"""Create a photorealistic image in landscape format 16:9, highest resolution.

Split shot exactly at the waterline of a dark pool. The upper fifth of the frame is above water: {STADT}, orange to violet sky, small and far away. The lower four fifths are under water: deep, clear petrol-green water that gets darker towards the bottom.

Under water in the right third of the frame: {MANN}. Only the top of his hair touches the surface. He is completely calm, eyes open, looking straight into the camera. He holds his left forearm across his chest so that the watch on his left wrist faces the camera, large and perfectly sharp. Hair and jacket float slightly. A few fine air bubbles rise.

The left half of the frame is empty dark water, with nothing in it.

{UHR}

{LOOK}"""),
 dict(id='b2', datei='2-beckenrand', titel='Bild 2: Am Beckenrand', ziel='Daraus entstehen gleich zwei Clips: der Sturz und der Blick zur Uhr.',
  anhang='Nichts Neues, im selben Chat weitermachen', text=f"""Create the next image of the same series, photorealistic, landscape format 16:9, highest resolution. Same man, same face, same suit, same watch as in the image before. He is completely dry now.

Wide shot at eye level, camera perfectly straight. A rooftop infinity pool with still, dark water fills the lower half of the frame and mirrors the city lights. Behind it: {STADT}, orange to violet evening sky.

The man stands at the right side of the frame on a dark stone edge, seen from the side in full length, shoes included. He faces right, away from the water. His heels are at the very edge, the pool is directly behind his back. Upright, arms relaxed at his sides, eyes closed, face raised slightly to the sky.

The space to the left of him, above the water, is completely empty for more than one body length. The stone edge and the pool are clearly visible.

{LOOK}"""),
 dict(id='b3', datei='3-handgelenk-abend', titel='Bild 3: Handgelenk am Abend', ziel='Die große Nahaufnahme der Uhr.',
  anhang='Das Uhr-Bild von vorne noch einmal anhängen', text=f"""Create the next image of the same series, photorealistic, landscape format 16:9, highest resolution.

Close-up of the same man's left forearm and wrist, coming into the frame from the lower right corner. Relaxed closed hand, back of the hand towards the camera, five natural fingers. Charcoal jacket sleeve and a narrow white shirt cuff. The watch sits on the wrist, faces the camera almost straight on, and is the largest and sharpest thing in the picture. It sits in the right half of the frame, and the whole dial, crown and bracelet are visible.

The left half shows only the background, strongly out of focus: {STADT}, reflected in the dark pool, orange to violet evening sky.

{UHR}

{LOOK}"""),
 dict(id='b4', datei='4-handgelenk-nacht', titel='Bild 4: Dasselbe bei Nacht', ziel='Auf der Website dreht man an der Krone, und aus Abend wird Nacht.',
  anhang='Nichts Neues, direkt nach Bild 3', text="""Edit the image you just made. Keep everything identical: same hand, same watch, same position, same size, same crop, same city, same blur.

Change only the light. It is now deep night: dark blue-black sky, the city lights are brighter and warmer, cool dim light on skin and steel, the white markers and hands of the watch glow very faintly pale green.

Do not move, add or remove anything. Same format 16:9, highest resolution."""),
 dict(id='b5', datei='5-kulisse', titel='Bild 5: Kulisse ohne Menschen', ziel='Hintergrund für die drehbare 3D-Uhr und die Schatulle.',
  anhang='Nichts Neues, im selben Chat weitermachen', text=f"""Create the next image of the same series, photorealistic, landscape format 16:9, highest resolution.

The same rooftop pool and the same city as before, now at night, without any people and without any watch. Lower third: dark, still pool water with long warm light reflections. Above it: {STADT.replace(' at dusk', ' at night')}, dark blue sky with a last violet strip at the horizon.

The whole picture is evenly and strongly out of focus, like the background of a product photo taken with a wide-open lens. Calm, dark and evenly lit, no bright spot in the centre. No objects in the foreground.

{LOOK.replace('no text except the dial', 'no text')}"""),
 dict(id='b6', datei='6-arm-leer', titel='Bild 6: Arm ohne Uhr', ziel='Für den Größen-Check mit 38 und 42 mm. Die Uhr setze ich passend darauf.',
  anhang='Nichts Neues, im selben Chat weitermachen', text="""Create a photorealistic image in landscape format 16:9, highest resolution.

View straight down from above. A man's bare left forearm and relaxed hand lie flat on dark matte stone, back of the hand up, exactly horizontal across the frame. The forearm enters from the left edge, the fingers point to the right. The wrist is exactly in the centre of the frame. No watch, no jewellery, no sleeve, no tattoo, no tan line. Natural skin with pores, fine hair and veins, five natural fingers.

Soft, even daylight from the upper left, gentle shadow, neutral colours. Everything sharp. No text, no watermark, no other objects."""),
]

HOCH = [
 dict(id='h1', datei='1-start-hoch', titel='Bild 1 im Hochformat', ziel='', anhang='Dein fertiges Bild 1', text="""Recreate the attached image as a portrait image in 9:16 format, highest resolution, for a phone screen. Same man, same face, same suit, same watch, same city, same light.

The waterline is at about one fifth from the top, with the city and evening sky above it. The man is under water, centred, from the head down to the waist, and fills the middle of the frame. His left forearm is held across his chest, the watch faces the camera and is perfectly sharp. The lowest quarter of the frame is only dark water, with nothing in it.

Do not stretch the image. No text except the dial, no watermark."""),
 dict(id='h2', datei='2-beckenrand-hoch', titel='Bild 2 im Hochformat', ziel='', anhang='Dein fertiges Bild 2', text="""Recreate the attached image as a portrait image in 9:16 format, highest resolution, for a phone screen. Same man, same suit, same pool, same city, same light.

The man stands near the right edge of the frame, seen from the side in full length, shoes included, facing right, the pool directly behind his back. He is small, only about one third of the image height, so that there is empty space over the water to the left of him for more than his body length. The upper third of the frame is only evening sky.

Do not stretch the image. No text, no watermark."""),
 dict(id='h3', datei='3-handgelenk-abend-hoch', titel='Bild 3 im Hochformat', ziel='', anhang='Dein fertiges Bild 3 und das Uhr-Bild von vorne', text="""Recreate the first attached image as a portrait image in 9:16 format, highest resolution, for a phone screen. Same arm, same sleeve, same city, same evening light. The watch must match the second attached image exactly.

The forearm comes in from the lower right corner. The watch is in the lower half of the frame, horizontally centred, faces the camera almost straight on, and is about two thirds as wide as the frame. The upper third shows only the blurred city and sky.

Do not stretch the image. No text except the dial, no watermark."""),
 dict(id='h4', datei='4-handgelenk-nacht-hoch', titel='Bild 4 im Hochformat', ziel='', anhang='Nichts Neues, direkt nach Bild 3 im Hochformat', text="""Edit the image you just made. Keep everything identical: same hand, same watch, same position, same size, same crop, same city, same blur.

Change only the light. It is now deep night: dark blue-black sky, the city lights are brighter and warmer, cool dim light on skin and steel, the white markers and hands of the watch glow very faintly pale green.

Do not move, add or remove anything. Same format 9:16, highest resolution."""),
 dict(id='h5', datei='5-kulisse-hoch', titel='Bild 5 im Hochformat', ziel='', anhang='Dein fertiges Bild 5', text="""Recreate the attached image as a portrait image in 9:16 format, highest resolution, for a phone screen. Same pool, same city, same night light, same strong and even blur. Water in the lower third, city lights in the middle, dark sky above. No people, no objects, no text, no watermark. Do not stretch the image."""),
]

ENDE = "One continuous shot. No cuts, no camera shake, no zoom effects, no on-screen text, no new people or objects. Realistic physics, natural film look."
CLIPS = [
 dict(id='c1', datei='clip-1-untertauchen', titel='Clip 1: Untertauchen', start='Bild 1', sek='8', ziel='Beginnt genau mit dem Startbild und endet in Luftblasen.', text=f"""Slow motion under water. The man stays calm and keeps looking at the camera for the first second. Then he slowly lowers his arm and drifts backwards and down into the dark water, jacket and hair floating. The waterline rises and leaves the top of the frame. A dense cloud of fine white air bubbles comes up from below and slowly fills the picture, until at the end the whole frame is only white bubbles and foam.

The camera is locked off and does not move. His face, suit and watch stay exactly as in the source image.

{ENDE}"""),
 dict(id='c2', datei='clip-2-sturz', titel='Clip 2: Der Sturz', start='Bild 2', sek='8', ziel='Diesen Clip spiele ich rückwärts ab: Der Mann steigt trocken aus dem Wasser.', text=f"""Slow motion. The man stands still for one second. Then he lets himself fall backwards to the left, his body straight like a board, his feet staying at the stone edge until he tips over. He falls into the pool behind him with his back first. A big, realistic splash of white water rises and at the end fills most of the frame.

The camera is locked off on a tripod and does not move at all. City, sky, pool and stone edge stay exactly as in the source image.

{ENDE}"""),
 dict(id='c3', datei='clip-3-blick-zur-uhr', titel='Clip 3: Der Blick zur Uhr', start='Bild 2', sek='8', ziel='Wichtig: dasselbe Startbild wie beim Sturz. So passt beides ohne Sprung aneinander.', text=f"""The man opens his eyes, turns calmly towards the camera, raises his left forearm in front of his chest and looks down at the watch on his left wrist. At the same time the camera moves slowly and evenly towards the watch, with a soft start and a soft stop. At the end the wrist with the watch is large in the frame and the city behind it is out of focus.

His face and suit stay exactly as in the source image. The watch has a petrol-blue dial, white markers, an orange seconds hand and a steel bracelet.

{ENDE}"""),
 dict(id='c4', datei='clip-4-handgelenk', titel='Clip 4: Nah an die Uhr', start='Bild 4', sek='6', ziel='Startet bei Nacht, weil es im Film vorher dunkel wird. Danach übernimmt die echte 3D-Uhr.', text=f"""Very slow, smooth dolly-in towards the watch, constant gentle speed, soft start and soft stop. The hand stays almost still, with only a tiny natural movement. The city lights in the background shimmer softly and the light moves slowly across the steel.

Keep the watch exactly as in the source image: same dial, same logo and text, same markers, same hands at the same position, same bracelet.

{ENDE}"""),
 dict(id='c5', datei='clip-5-kulisse', titel='Clip 5: Lebendige Kulisse', start='Bild 5', sek='6', ziel='Läuft leise hinter der 3D-Uhr. Kann auch später kommen.', text=f"""The camera is locked off and does not move. Only the pool water moves very gently and the warm light reflections shimmer on it. The city lights twinkle slightly. The picture stays strongly out of focus the whole time. The last frame looks almost the same as the first frame.

{ENDE}"""),
]
