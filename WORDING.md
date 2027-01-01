# The new words, numbered

So that Skorch can say "change 14". Newest stage last. Words that were already on the site are not here.

## Pull a shot (25 December 2026)

1. Menu and buttons: **Pull a shot**
2. Home page, under the film: **Try it before you build it**
3. "This is the real firmware and the real touchscreen, running in your browser. Only the boiler, the pump and the coffee are pretend. Switch it on and pull a shot."
4. "Then try to break it: let the tank run dry, or cut the power in the middle of a shot."
5. The page's opening: "This is Discreet's real firmware and its real touchscreen, running in your browser. Only the boiler, the pump and the coffee are pretend."
6. On the machine: **Switch it on**, **Brew switch**, **Grinder** (finer, coarser), **In the portafilter** (Coffee, Blind basket, Nothing: it's out), **Clean glass**, **Sound**, **Touchscreen**, **Your phone**, **Close**, **Carry on**, **See the shot**
7. What it tells you as it goes, among others: "It's at 90 °C and ready. Turn the brew switch on." "The soak: 3 bar, so the water spreads through the dry coffee." "First drops, after 6 seconds." "9 bar, and pouring 1.7 grams a second." "36 grams. The machine stopped the shot by itself and let the pressure go. Turn the brew switch off."
8. After a shot, under 20 seconds: "… seconds: that ran away. The water found it too easy to get through. Go four or five notches finer."
9. 20 to 25: "… seconds: a bit quick. Try a notch or two finer. About 25 to 35 seconds is a common place to start."
10. 25 to 35: "… seconds: right where you want it. About 25 to 35 seconds is a common place to start. On a real one, now trust your taste more than the clock."
11. 35 to 45: "… seconds: a bit slow. The coffee is holding the water back. Try a notch or two coarser."
12. Over 45: "… seconds: that took its time. The grind is so fine that the water struggles. Go four or five notches coarser."
13. Stopped early: "You stopped it at … grams. With a scale fitted, the machine stops at your weight by itself. Leave the switch on next time and watch."
14. Sharing: "I pulled a … second shot on a real espresso controller, in my browser." On the picture: "Pull one yourself: discreetcoffee.co.uk/pull-a-shot. A real espresso controller, running in your browser. The coffee is pretend."
15. **Now break it.** "You wouldn't want to find out what your own machine does when something goes wrong. Find out on this one."
16. The accidents: **Let the tank run dry**, **Pull out the temperature sensor**, **Cut the power in the middle of a shot**, **Lift the glass off the scale**, **Break the pressure sensor**, **Overheat the boiler**, **Leave the blind basket in**
17. "Pick an accident. What the machine does about it is not a script: it's the firmware making up its own mind."
18. After each accident, in our words (the code, its name and its advice are the firmware's own). Tank: "It gave up after 4 seconds, so the pump can't run dry for long." Sensor: "The heater went off the moment it couldn't see the temperature." Pressure sensor: "It stopped the shot. It would rather lose a coffee than trust a reading like that." Boiler: "It locks the heater off until the machine has been switched off. A relay that is stuck on won't listen, which is why the machine's own thermostat and thermal fuse must stay in place." Glass: "The shot carries on, but this one won't stop by itself any more: turn the brew switch off by hand." Power: "The pump stays off. It waits for you to turn the brew switch off and on again, so it can never start by itself." Blind basket: "Nothing got through, and after 90 seconds it stopped by itself and let the pressure go."
19. **How real is it?** (three paragraphs on the page: what is his program, what is pretend, and that nothing leaves the browser)
20. **Want one in your kitchen?** "You build it yourself, into a machine you already own. The parts come to about $56 for temperature control only, or about $154 for everything on this page, before postage. The code is free."

## Plan your build, and the live board (25 December 2026)

21. Menu, page and buttons: **Plan your build**. On the home page, under the prices: **Work out yours**
22. "Pick what it should do. You get the parts, the price, the wiring and the steps for exactly that."
23. The five wishes: **Hold the temperature steady** ("For brewing and for steam. Every build starts with this."), **Control the pressure** ("A gentle soak, then 9 bar, or any shape you like in up to 20 steps."), **Stop at your weight** ("The pump stops by itself when the cup is as full as you asked for."), **Let the pressure go at the end** ("Cuts the last drips, and can test your OPV for you."), **A touchscreen next to it** ("7 inches. Your phone shows the same pages for free.")
24. How it weighs: "**A scale built in** under the cup", "**A Bluetooth scale** you have. It has to use the KP2048B protocol", "**No scale.** It works the weight out from the pump, usually to within about 5 g once it has learnt your machine"
25. What it changes for you: "Stopping at a weight needs the pressure control, so that’s on too." "With no scale it needs the pressure release, so that’s on too." "Without the pressure control Discreet leaves the pump alone, so it can’t stop a shot or let the pressure go. Those are off too." "Working the weight out from the pump needs the pressure release, so it’s back to a scale built in."
26. **Which Discreet board?** Version 2, Version 1. **Your machine:** Gaggia Classic Pro, Something else
27. **Try this build first**, **Copy my plan**, **Print it**. "Copy it to a friend, or to the Discord to ask what others think. The link in it opens this same plan."
28. What it copies: "My Discreet plan: steady temperature, pressure control and a scale built in. 31 parts, about $97." and the link
29. **Buy this.** "Tick what you already have. Your ticks stay in this browser." "Still to buy: about $…" "You have everything."
30. "**Measure first.** The sizes below are a Gaggia Classic Pro’s. On another machine, measure the thread for the thermocouple and the hose after the pump before you order."
31. "**A version 1 board has no connections for the load cell or the relay.** You can solder their wires to the back, or ask on the Discord about version 2."
32. **Wire it like this.** "The modules plug into the board, and a few small parts are soldered onto it. These go to the rest of the machine:" and what it says for each of the eight parts (the facts are the wiring page's)
33. "Your build in the wiring diagram. What’s grey is what you left out."
34. **Then do this, in this order.** The steps from "Say hello on the Discord" to "Make coffee", only the ones your build needs
35. Wiring page: "Tap a part of the board to see where its wires go." "This is version 2 of the board. Version 1 has no load cell, pressure release or 5 V out connection. The rest is on the same pins." **Lift the parts off**, **Plugged in or soldered on**, **Connections to the rest of the machine**, "Tap a part to see what it does and where its wires go. Drag to turn the board round.", **The whole machine**
36. What the live board says about each of its 15 parts, one or two sentences each (`src/data/board.ts`), such as "Pump dimmer. Sets how hard the pump works, and tells the ESP32 when the brew switch is on. It plugs in face down."
37. On Pull a shot, with your own build: "Your plan: steady temperature and pressure control." **Change it**, **Fit everything**. "The pump runs flat out, as it does on a standard machine." "This build leaves the pump alone, so it won’t stop by itself." "About … grams in the glass. This build has no scale, so turn the brew switch off yourself." "The machine stopped the pump by itself. Nothing lets the pressure go in this build, so it drips on for a bit." And if somebody is too quick: "The brew switch was already on as the machine started, so it waits. Turn it off, then on."

## Installing from the page (25 December 2026)

38. "No Arduino IDE needed. This page writes the firmware and the SD card for you." Touchscreen: "This page puts the firmware on it for you."
39. Buttons: **Put 2.4.0 on the ESP32**, **Put 1.5.0 on the touchscreen**, **Choose the SD card**, **Listen to the ESP32**, **Try again**, **Show every port**, **Or do it by hand**
40. "You need Chrome or Edge on a computer, and a USB cable that carries data. It takes about two minutes." "Plug the ESP32 in by USB. Your browser then asks which port it is: pick the one with CH340, CP210 or USB in its name."
41. "This is new. If it doesn't work for you, do it by hand as below, and please tell us on the Discord what it said."
42. While it works: **Connect, Make room, Write, Check, Start.** "Writing. Don’t unplug it." "Checking what was written." "Done. Version 2.4.0 is on the ESP32, checked, and it started. The SD card is next."
43. When something is wrong, one plain answer each, such as "It didn’t answer. Unplug the USB. Hold the BOOT button on the ESP32, plug the USB back in, let go of BOOT, and try again." "That’s an ESP32-S3, like the one in the touchscreen. Nothing was written." "It went away: the cable came out, or it lost power. Nothing is broken. Plug it in and start again." (all of them: the top of `src/scripts/install/face.ts`)
44. The SD card: "Put the card in this computer. Press the button, pick the card itself, not a folder on it, and say yes when your browser asks." "This card is in use. Your settings, your profiles and what it has learnt stay. Writing the rest." "The card is ready: 21 files, each one checked. Eject it, then push it into the reader on the board." "That looks like your computer’s own disk, not a card. Nothing was written." "Updating? On a card that's in use, your settings, your profiles and what it has learnt are left alone."
45. Bench test: "In Chrome or Edge this page can listen to it over the same cable, and tell you what it found: the SD card, its Wi-Fi, the load cell, or what's wrong." "This is what it says. Leave it running and try things: touch the wires, press the load cell."
46. What it understands, in words: "It found the SD card." "Its own Wi-Fi is on. Join “Discreet Coffee” (password discreetcoffee) and open http://192.168.4.1." "Its 5 V dipped too low and it restarted. Try another USB cable or port, and check the 5 V and GND joints." and about 15 more (`src/scripts/install/listen.js`)
47. Under the bench test's lists: "3 of 20 ticked. Your ticks stay in this browser." **Clear them**

## Draw a pressure profile (25 December 2026)

48. Menu: **Draw a profile**. Page: **Draw a pressure profile.** "Drag the dots. As you go, the real firmware pulls the shot on a pretend machine, and you see what ends up in the glass."
49. **Start from** the machine's four templates and the three profiles on its SD card
50. What the shot came to: "31 seconds, 39 grams in the glass. First drops after 5 seconds. It poured about 1.5 grams a second." "Step 1 moved on after 5 seconds, at 3 bar." "It hit the 90 second limit with … grams in the glass. Ask for more pressure, less in the glass, or grind coarser." "The machine won’t take it: …" (then the firmware's own reason)
51. Steps: **Jump** ("It goes straight to this pressure and holds it."), **Ramp** ("It gets to this pressure little by little, over the whole step."), **Pump off** ("The pump rests and the water soaks in."), **Pressure**, **Time**, **Move on early at**, **or at**, **Add a step after it**, **Remove it**
52. **The whole shot:** Temperature, Stop at, **Let the pressure go**, **Let it fall by itself**, **Your grinder.** "The grinder isn’t part of the profile. Turn it to see how the same profile copes with finer or coarser coffee."
53. **Keep it:** Name, **Copy a link to it**, **Save the file**, **Put it on the SD card**, **Pull it on the machine.** "On your own machine, put the file in the profiles folder of the SD card. It’s then on the Profiles page. Made one you like? Show us on the Discord."
54. The profile in words, made from its steps: "A soak at 3 bar for 10 seconds. Up to 9 bar over 3 seconds. Down to 5.5 bar over 30 seconds. It stops at 36 grams and lets the pressure fall by itself."
55. When somebody opens your link: "Somebody sent you a profile: …"
56. **What is real, and what isn’t.** "The firmware is: the same code as in the machine checks your profile, drives the pump and stops the shot. The boiler, the pump and the coffee are a small model that follows shots logged on the developer’s machine. It shows you how a profile behaves. It can’t taste it." and "Every coffee and grinder is different, so expect your own graph to differ."
57. Pressure profiles page: **Try it here first.** "Drag a line, and see the shot it makes. The real firmware runs it on a pretend machine in your browser. Then save the file for your own machine, or send somebody the link."
58. On Pull a shot: "The profile is ….", **Back to Classic**

## Today's bag (25 December 2026, taken off on 26 December: Skorch asked)

None of 59 to 66 is on the site any more. The menu **Try it** has Pull a shot, Draw a profile and Dial in your own bag.

59. Menu: **Try it**, with Pull a shot, Draw a profile and Today's bag under it. (It was "Pull a shot".)
60. **Today’s bag.** "A new coffee every day, the same for everybody. Find its grind: 36 grams in 30 seconds, give or take 2. You’ve got five shots. The number in each dot is the grinder setting you used."
61. The bags' names are made from two lists of words, such as Long Compass, Sleepy Garden and Midnight Tram (`src/scripts/bag/bag.js`). They're pretend.
62. How they pour: "It pours steadily, all the way." "It drinks a lot before the first drop." "It drips early." "It gives way as the shot goes on, and speeds up." "It tightens up as the shot goes on, and slows down."
63. As you play: "Set the grinder and pull your first shot." "21.3 seconds at 30: too fast. Go finer. 4 shots left." "29.6 seconds. Spot on, in 3." "31.2 seconds. Dialled in with your first shot." "24.8 seconds, and the bag is empty. Your nearest was 26.0. It wanted the grinder at about 24."
64. At the end: **Share it**, **Compare on the Discord**, Played, Dialled in, In a row, Best, "The next bag comes in 8 hours and 24 minutes." **Practise on another bag** ("No points for this one, only practice.")
65. What it shares: "Today’s bag, no. 1: Long Compass", the squares, "3 of 5, 29.6 seconds" or "the bag won. Nearest: 26.0 seconds"
66. **Why this is worth five minutes.** "Every new bag of beans needs its own grind. Too coarse and the water runs through. Too fine and it struggles. This is that hunt, without wasting any coffee: one thing to change, and the time to tell you which way." and "The bags are pretend too: their names, their pictures and how they pour are made up by the day’s number. On a real machine you’d taste it as well, and trust that more than the clock."

## The guides, tried out (25 December 2026)

67. Beeps and codes: **What does the screen say?** with a button for every code, **Hear it** by the three signals, **See it happen** by seven of the codes. (The words of the codes themselves are as they were.)
68. First boot: "Never seen it run? Practise it first, on a pretend machine in your browser. It’s the same test, in the same firmware, and nothing can go wrong."
69. User guide: "Try the low water warning on a pretend machine in your browser." "Try it …" (steam) "Try a flush …" "Draw one in your browser, see the shot it makes, and save it for your machine."
70. Read your shot: "Want to feel how much one notch does? Pull a few shots on a pretend machine."
71. While you practise the install test: "A new machine: cold, full of water, with a blind basket locked in. Open Settings, then Advanced, then NEW INSTALL, and tap START." (**Start it for me**) "Now turn the brew switch on, within 10 seconds, and leave it on." "Holding 5 bar. At each one the pump rests for 2 seconds, and the pressure has to stay put." "It lets the pressure go. On a real one, listen for the click." "The pressure is done. Turn the brew switch off." "Heating to 60 °C. Speeded up here: on a real machine it takes a few minutes. Stay with it." "All tests passed. On your own machine, take the blind basket out now, then tap SWITCH TO CLASSIC."
72. While you practise a flush, the low water warning and steam: two to four sentences each (`src/scripts/sim/practise.js`). **Start practising**, **Just pull a shot**, "Practising the new install test."

## The front door, and small things (25 December 2026)

73. Home page, under the headline: "Discreet is a free framework for your espresso machine. It holds the temperature steady (PID), shapes the pressure and stops at the weight you want, on a touchscreen or your phone. It was developed on a Gaggia Classic Pro. You buy the parts, choose the pieces you want and build it in yourself." (It was: "Discreet is a free framework for adding PID temperature control, pressure profiling, brew by weight and a touchscreen to an espresso machine. …")
74. Under the machine: "Draw a pressure profile. Drag the line. The real firmware pulls the shot as you go." "Plan your build. Pick what it should do. Get the parts, the price and the wiring."
75. How a build goes: "Order it, wire it, and install it from your browser with one button." "Find mistakes on the table. Practise the first boot before you do it."
76. FAQ: "No. The install page writes the ready-made firmware onto the ESP32 from Chrome or Edge, and fills the SD card. You update it the same way." and "Plan your build lists the parts, the price and the wiring for just the pieces you pick."
77. At the end of Set it up: **You’ve built one.** "Show the others. A photo of the inside helps the next person with the same machine. Then draw a profile of your own." **Show it on the Discord**
78. Page not found: "Or pull a shot while you’re here."
79. For AI assistants, `/llms.txt`: what Discreet is, what it costs, the licence, that there's no list of machines, that it's not a Gaggia product, and a list of the pages.

## Read one of yours (25 December 2026)

80. "Drop a shot log here, or a few to compare. It’s drawn, and you’re told what it shows. The files stay in your browser." **Choose the files**, **Show me one of the developer’s**
81. "They’re on the machine’s SD card: shotlog_1.csv and so on. It saves every shot while Learning is on, under Settings, Advanced, on the Predicted weight tile. No log? Pull a shot here and see its graph."
82. What it can say: "33 seconds: where most people start. From here, trust your taste more than the clock." "First drops after 7 seconds. By the end it poured about 2.1 grams a second." "The first drops took 15 seconds. That’s long. A fine grind, more coffee or a longer soak all do that. …" "The pressure let go after 18 seconds. The water found a crack through the coffee, and it ran faster from there. Break up the clumps, level the coffee and tamp it flat." "The pump was flat out and got no further than 6.6 bar. The water runs through too easily. Grind finer. …" "The weight jumped after 15 seconds. Something touched the cup or the scale. Keep still while it pours." "2.0 grams came after the pump stopped. Weight offset is for these last drips. If your cups come out heavy or light, set it to about 2 (Settings, Advanced)." "Predicted weight was 1.8 grams over. Within about 5 is normal." "There was no scale in this shot. …" and the five by time ("a bit quick", "a bit slow" and so on, as on Pull a shot)
83. **Copy a link to this shot**, **Save the picture**. "Can’t explain it? Paste the link in the Discord. It opens this same graph for everybody."
84. When it isn't a shot: "That’s a pump test, not a shot." "That’s a pressure and OPV test, not a shot." "That’s a new install test, not a shot." "That isn’t a shot log. Look for a file called shotlog_ and a number, on the machine’s SD card."
85. **Draw a profile for this coffee** (opens the drawing page with the coffee read off that shot). There: "This is the coffee from that 33 second shot. On a very different profile, take the time as a guide." **Use the usual one**. The grinder says "as it was", "2 finer", "3 coarser".
86. On Draw a profile, at the end: "Got a shot log from your own machine? Drop it on Read your shot, and draw with your own coffee."
87. On Pull a shot, how real is it: "Give it the coffee from any of the developer’s sixteen logged shots, and it pulls that shot again to within about a second. It can take the coffee from your own logs too." and in the note at the top "The coffee is the one from that 33 second shot: the grinder at 14 is how it was."
88. Under the machine: "The last drips are falling." "FLUSH MODE is on: the brew switch simply runs the pump. Tap STOP FLUSH MODE when you’re done." "The machine is testing itself. Follow it on the screen."

## Links that show what they are (25 December 2026)

89. Pasted in a chat, a link to a profile, a shot or a plan now shows its own name, words and picture. A profile: "Slow Lever: a pressure profile. 90 °C. A soak at 3 bar for 8 seconds, or until it reaches 3 bar. Up to 9 bar over 6 seconds. … Open it to see the shot it makes, change it, or put it on your own machine."
90. A shot from a log: "A shot of 33 seconds, 36.4 grams. 33 seconds: where most people start. First drops after 7 seconds. … Open it to see the graph and what it shows."
91. A shot from the pretend machine: "27 seconds, 36.4 grams, on the pretend machine. The grinder at 14. Pulled by Discreet’s real firmware, running in a web browser. The coffee is pretend. Open it and pull your own." Whoever opens it sees: "Somebody sent you their shot: 27 seconds, 36.4 grams, with the grinder at 14. Now pull yours. Theirs stays on your graph, in grey."
92. A plan: "A plan for a Discreet build. Steady temperature, pressure control and a scale built in. Open it for the parts, the price, the wiring and the steps, or change it into your own." On its picture: Steady temperature, Pressure control and profiles, Stops at your weight, with a scale built in (or: with a Bluetooth scale, or: worked out from the pump), Lets the pressure go when the shot is done, The touchscreen.

## Pictures that come alive (25 December 2026)

93. User guide, at the top: "**The pictures of the touchscreen work.** Tap one and it’s the real program, on that very page, with a pretend machine behind it. The guide is for version 2.4.0. Something looks different on yours? Update it." (69's "Try the low water warning" and "Try a flush" went: the pictures do that now.)
94. On every picture: **Touch it**. When it's alive: **Brew switch** ON or OFF, **Put the picture back** (on a phone: **Close**), and a line about it: "A shot is running. It stops by itself at 36 grams." "The screen can’t hear the machine, and the shot carries on. Wait a moment, and it’s back." "Tap another profile to see its graph." "Tap a step to change it, and watch the graph." "Change something, then tap DONE." "The brew switch is on, and it asks first." "Now turn the brew switch on. The pump simply runs." "It stopped the shot by itself. Tap OK, then turn the brew switch off." "Tap START, then turn the brew switch on within 10 seconds." "The test is running. Leave the brew switch on until it says so." "The heater’s turn. On a real machine this takes a few minutes, so it does here." For the rest: "It’s the real program, with a pretend machine behind it. Try anything."
95. Touchscreen page: "This is the real touchscreen program. Touch it, or pick a page and it goes there. On your machine it runs on a Waveshare ESP32-S3 Touch LCD 7B and talks over Wi-Fi. You don't need one: the machine's own web page has the same pages." (It was a grid of eleven cards with a small picture each. The words of the eleven are as they were.)

## The features page (25 December 2026)

It was six phone screens of bullets. The bullets are still there, word for word, folded up at the end (one change: 101).

96. "You say how much pressure, how many grams and how hot. One ESP32 inside the machine runs the heater, the pump and the scale to match. Use all of it, or only the parts you want." (It was: "One ESP32 inside the machine runs the heater, the pump, the scale and the web page. Here's everything it handles. Use all of it, or only the parts you want.")
97. **Ask for a shot.** "The real firmware pulls it, here in your browser, on a pretend machine." "How should the pressure go?" Simple, "A soak, then 9 bar". Lever, "Up to 9, then easing off". Blooming, "A long pause in the middle". Turbo, "6 bar, short and fast". "How much in the cup?" "27 seconds, 36.4 grams. It stopped by itself." "It stopped by itself, and lets the pressure fall slowly, so a little more drips through." **Change the line yourself**, **Pull it on the machine**
98. **Watch it pour.** "Pressure, weight and temperature, each with its target, on a 7 inch touchscreen or on your phone. On the graph the light lines are what you asked for, and the strong ones what you’re getting." **Every page of the touchscreen**
99. **And when something goes wrong.** "The tank runs dry: the pump stops after 4 seconds." "The temperature sensor comes loose: the heater goes off at once." "The heater sticks on: above 170 °C it’s locked off until you switch the machine off." "The cup gets knocked off the scale: the shot carries on, and you’re told that it won’t stop by itself." "The power goes off in the middle of a shot: when it’s back, the pump waits until you’ve turned the brew switch off." "The blind basket is still in: after 90 seconds it stops and lets the pressure go." **See it happen**
100. "It beeps, and the screen says what it is. Your machine’s own thermostat and thermal fuse must stay in place: a relay that sticks on won’t listen to any program."
101. **Everything it does**, and in Weight: "so a knock doesn't end it early" (it was "so a knocked cup can't end it early").
102. Why Discreet: "Discreet is a parts list, a circuit board design and free code." (It was "open code", which sounds like open source.)

## Search (25 December 2026)

103. A magnifying glass in the header, "Search the guides". In the box: "A code, a part, a word…" "Try" E1, Wi-Fi, Load cell, OPV, Update, Weight offset, Steam, Blind basket. "8 answers", "The best 14 answers". "Nothing for “calibarte”. This is “calibrate”:" "Nothing has all of those words. The nearest:" "Nothing found. Try one word, or ask on the Discord."
104. Page not found: "Search for “calibrate the scale”" (the words that were in the address).
105. Among the answers: "Join the Discord. Build questions, the circuit board files, spare boards, new ideas and people who have done it before." and "The code on GitHub. The machine firmware and the touchscreen, every version and every release."

## On paper, and new versions (25 December 2026)

106. On a printed plan: "Steady temperature, pressure control, a scale built in and pressure release. 32 things to buy, about $99 before postage. This plan is at discreetcoffee.co.uk/b/pressure+scale+release". The wiring page now prints every part with its pins.
107. What's new, **Hear about the next one**: "On GitHub, open the page of the machine and of the touchscreen, press Watch, then Custom, and tick Releases. It emails you when there’s a new version. The Discord hears first. Or put this feed in your feed reader." Install, Updates: "(How to hear about a new version.)"
108. The feed's only entry so far: "Machine 2.4.0 and touchscreen 1.5.0. Safer than 2.2.1, so please update. New: a test for a newly built machine, predicted weight, a low water warning, and a touchscreen with four times the graphics memory. Update the machine, the files on its SD card and the touchscreen together, by USB."

## Developers, guides and small things (25 December 2026)

109. Developers, **Try it**: "The machine here is a pretend one. The firmware that answers is the real one, so ask it anything." **Ask it**, **Send with it**, **Send**, **Brew switch: off**, "Keep asking, 4 times a second", "200 OK from the real firmware, in 0.9 ms", "The same on your own machine:" "New versions may add fields to an answer, so ignore any you don't know."
110. Guides page: a list instead of 24 cards. New lines: Features, "Ask for a shot, see what it does when something goes wrong, and the whole list." Touchscreen, "The real program of the optional 7 inch screen, to touch." User guide, "Every page and every feature. The pictures work: tap one." Read your shot, "What the graph tells you. Drop a shot of your own, and it’s explained." For developers, "The web API, with the real firmware to try it on, and how the code is laid out."
111. Predicted weight: "Pull a shot with no scale on the pretend machine. The firmware works the weight out from the pump, and stops by itself." and under Stuck?: "Drop a shotlog_N.csv on Read your shot first: it says what it shows, and gives you a link to paste there."

## Dial in your own bag (25 December 2026)

112. Menu, under Try it: **Dial in your own bag**. "Tell it how your shots went. From the second one on, it works out the setting your grinder needs. Any machine, any grinder." "I want 36 grams in 30 seconds." "On my grinder, bigger is coarser / finer" **Grinder at**, **Grams out**, **Seconds**, **What next?**
113. What it says: "**Go finer.** 20 seconds: too fast. Take a decent step, so there’s a difference to see. After that shot it can work out the rest." "**Try 12.** 42 seconds for 40 grams is about the same as 40 seconds for 36. Coarser than that one, and between your shots at 10 and 14." "**Try 9.** … Finer again. It’s further than you’ve been, so see it as a good guess. The next one will be closer." "**Finer still.** That step made hardly any difference. Take one twice as big, the same way." "**Stay on 12.** Your grinder has nothing in between. A little more coffee in the basket slows it down." "**Pull that one again.** Of your shots at 11 and 12, the finer one ran faster. That doesn’t add up: the water probably found a crack. Break up the clumps, tamp it flat, and leave the grinder where it is." "**That’s it: 11.5.** 30 seconds. From here, trust your taste more than the clock. Sharp and sour? A touch finer, or a degree hotter. Harsh and bitter? A touch coarser, or a degree cooler."
114. "What’s the coffee? so you know it next time", **Copy my shots**, **Start a new bag**, **Your other bags**: "Sunday beans was right at 11.5, 36 grams in 30 seconds."
115. **How it works it out.** "Equal steps on a grinder change the time by about equal parts. Two shots are enough to see how much a step does on yours, and a third usually lands. If a cup came out heavier or lighter than you wanted, it allows for that first." "We let it dial in 200 pretend coffees by itself. With a decent first step, about three in four were right by the third shot, and all of them got there. Your coffee is real, so taste it as well." "Change one thing at a time: the same dose in the basket, the same tamp, and only the grinder in between. It’s easier when every shot stops at the same weight. A machine with Discreet in it does that by itself." "What you type here stays in your browser."
116. Sharing pictures: "Dial in your own bag. Two shots in, and it works out your next grinder setting." "Read your shot. Drop a shot log, and see what the graph is telling you." "Touch it. The real touchscreen program for an espresso machine, in your browser." "The board, in your hands. Turn it round, lift its parts off, see where every wire goes."

## Profiles, shown (25 December 2026)

117. Pressure profiles, **Seven to start from** (it was "Templates", a list of four, and a line about the three on the card): "Four are templates in the machine's editor, and three come on its SD card. The light line is what the profile asks for. The strong one is the shot the real firmware made of it, on a pretend machine with an ordinary grind. Where it runs ahead, a step ended early, because it had reached its pressure." Your four descriptions are as they were. New: Blooming Espresso, "A 30 second bloom, then 9 bar declining to 6." Spring Lever, "A 10 second soak, then 9 bar declining to 5.5." Turbo Shot, "6 bar all the way, to 50 grams." and "Template. Here: 27 seconds, 36 grams." **Open Simple**

## Brew by weight (25 December 2026)

118. Menu, under Features: **Brew by weight**. "Stop at the weight you want. Set the grams, turn the brew switch on, and watch. When the cup has what you asked for, Discreet stops the pump. There are three ways to weigh it, and one needs no scale."
119. **The clock can’t tell you.** "The same settings can take 25 seconds or 41, depending on the grind and the beans. By weight, what ends up in the cup is the same."
120. **Three ways to weigh it.** "A load cell, built in under the cup, with a small HX711 board. About $2. It’s always there. Calibrate it once, with exactly 400 g. A version 1 board needs a few extra wires. The mount for the drip tray is still being tested." "A Bluetooth scale on the drip tray. Nothing, if you have one that uses the KP2048B protocol. Switch it on and it connects by itself, with 1 short beep. While it’s connected, it’s the one that counts." "No scale: predicted weight works it out from the pump. Nothing, but it needs the pressure release relay (about $2). Usually within about 5 g, once it has learnt from your first 5 shots."
121. **The last drips.** "The pump stops, and a little more falls into the cup. Weight offset (Settings, Advanced) stops the pump that much sooner. Slide it, and watch the last seconds of the shot. It’s the real firmware, on a pretend machine." "36.4 grams in the cup. The pump stopped at 34.2 grams, and 2.2 more fell after that." "On your own machine: if your cups come out 2 grams heavy, add 2. A shot log tells you how much came after the pump stopped."
122. **Knock the cup, and it says so.** "If the weight does something coffee can’t do, the machine doesn’t trust it for the rest of that shot. You hear 2 short beeps, the weight dial says NO WEIGHT STOP, and you turn the brew switch off yourself. If predicted weight is on, it takes over instead. The next shot is back to normal. See it happen."
123. **What you need for it.** "To stop the pump, Discreet has to control it, so it goes with the pressure control. Add the pressure release relay and it lets the pressure go as well. Get the parts, the price and the wiring for: A load cell, A Bluetooth scale, No scale."
124. Home page, a fourth picture: "Dial in your own bag. Two shots in, and it works out your next grinder setting."
125. Beeps and codes, at the end: **Print the codes**, "Two sheets of A4, for next to the machine." (It said "A printable A4 version is in the firmware repository", but that link shows the page's code, not a sheet.)

## Privacy (25 December 2026)

126. Privacy, under Cookies and tracking (asked, and Skorch said yes): "Cloudflare also counts the visits, without cookies: which pages are opened, from which country and which site, with what kind of browser and device, and how fast they load. We see totals, not who you are." From Cloudflare's own pages: https://www.cloudflare.com/web-analytics/ ("does not use any client-side state, such as cookies or localStorage") and https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/ (what it counts).

## Wire it into the machine (26 December 2026)

From Skorch's own words and photos of that day. Where things are inside, and which thermostat is which, from Gaggia's service manual.

127. Menu, under Build, and the page: **Wire it in** / **Wire it into the machine**. "Which plugs come off inside the machine, and what each one goes on. Go through it step by step, or drag to look round."
128. **Before you touch anything.** "Pull the plug out of the wall and let the machine cool. Then take its top off. The sides are only see-through here, so you can look in. On the mat are the three parts that get mains: the SSR for the heater, the dimmer (a triac) for the pump, which sits on the board, and the LED driver, which makes 12 V for the board." In the box: "Nothing gets cut. Every plug comes off one place and goes on another, so it can all go back. Take a photo before you pull anything."
129. **The heater's two plugs go to the SSR.** "Pull the two plugs off the brew thermostat, on the side of the boiler. Push them onto the SSR's two leads. It doesn't matter which goes on which. From now on the SSR switches the heater." In the box: "Leave the steam thermostat, on top of the boiler, and the thermal fuse connected. They are what stops the boiler if the SSR ever fails."
130. **The pump's live goes into the dimmer.** "Pull the live plug off the pump. Push it onto the dimmer's L lead, the yellow one here." Under it, in his words: "Which one is the live? This can go in any machine, so the live could be either one. If you're unsure, please ask on the Discord or do your own research."
131. **The dimmer's output goes to the pump.** "Push the dimmer's OUT lead, the white one, onto the pump where the live was. The pump now only gets what the dimmer lets through."
132. **The neutral goes straight through.** "Pull the neutral plug off the pump and push it onto the dimmer's N lead, the blue one. A second blue lead is joined to it. That one goes back onto the pump. So the pump keeps its neutral, and the dimmer gets one too."
133. **The board's power comes from the on/off switch.** "From the front, the on/off switch is the left one. Pull the two plugs off its top two prongs, and slide the LED driver's two jumper plugs on instead. It doesn't matter which goes where. A jumper plug has a prong of its own on its back. The two plugs you took off go on those. The machine works as before, and the board now starts when you switch it on."
134. **Two plugs into the board.** "The SSR's plug goes into the heater relay connection, the LED driver's plug into 12 V in. Red is +, black is −." Under it: "+ and − have to be the right way round, even though this side is low voltage."
135. **Switch it on.** "That's all of it. Try the switches here, and see where the power goes." On/off switch: "the LED driver makes 12 V, and the board starts." Heater: "the board tells the SSR over the red and black pair, and the SSR switches the heater. The steam thermostat and the thermal fuse still guard it." Brew switch: "the dimmer gets its mains, and that's how the board knows you've started a shot. It then gives the pump as much as it needs."
136. **Before you pull a plug off.** "This is a Gaggia Classic, the machine Discreet was made on. Yours may have its parts in other places and wires in other colours. Take photos first. Unsure about a wire? Ask on the Discord or do your own research before you touch it. Leave nothing bare that could touch the machine or another wire. The colours of our leads don't matter. L, N and OUT are printed on the dimmer. Follow those."
137. **The leads you make,** with three stills from his build video: "The SSR. Two prongs for the thermostat's plugs, and a green plug for the board." "The dimmer. Yellow is L, white is OUT. The blue prong and the blue spade are joined: that's N." "The LED driver. Two jumper plugs for the on/off switch. You can see the prong on the back of each." And a table of every lead.
138. **When it's all in.** "Leave the machine's own steam switch off. It goes round the SSR and heats the boiler without Discreet. For steam, tap STEAM on the touchscreen or the web page. Go through the list before you plug the machine in, the earth connection first. If something doesn't look like this in your machine, ask on the Discord before you switch it on. A photo helps."
139. What it says when you tap something: src/data/wire.ts, `things` (17 short ones, such as "The SSR. A switch with nothing in it that moves: a small signal on its red and black side switches the mains on the other.").
140. Wiring page, after the board: **Into the machine.** "The heater, the pump and the board's own power connect to plugs that are already in your machine. See in 3D which ones come off, and what each one goes on. Wire it in, step by step." Bench test: "All of that right? Then wire it into the machine." The plan's step "Fit it into the machine": "See in 3D which plugs come off, and what each one goes on."
141. Wiring page, before the relay: **The brew switch.** "The dimmer takes the two plugs that were on the pump, so it gets its mains through the machine's brew switch. That's how Discreet knows the switch is on: no mains at the dimmer means it's off. Never feed the dimmer from mains that's always on. Discreet would think the brew switch is on all the time." The brew switch is also in the wiring drawing.

## Notes instead of boxes (26 December 2026)

The words in the old boxes are the same, except where the first ones now have to stand on their own:

142. Parts list and its PCB part: "A version 2 PCB is on the way. It's ready in a few weeks." (Was: "A version 2 PCB is on the way, ready in a few weeks.")
143. First boot: "Bench test first. Do the bench test and first start checklists before this. The guide assumes the boiler is full, nothing leaks and there are no errors."
144. Install: "Is the ESP32 already on its board? With the modules plugged in, do the checks before power first."
145. Bench test: "Switch off at the wall at once if… you smell burning, the RCD trips, water reaches the electronics, or the temperature sails past the target and keeps climbing."

## Wire it in: the temperature sensor (26 December 2026)

146. **The sensor goes where the thermostat was.** "The brew thermostat has nothing left to do. Unscrew it from the side of the boiler. Put a bit of thermal paste in the hole, and screw the K-type sensor in. From now on it tells the board how hot the boiler is. Keep the thermostat. It goes back in if you ever want the machine as it was." Under it: "The paste has to be rated for 200 °C or more. The boiler gets much hotter than a computer does."
147. **Its two wires go on the thermocouple board.** "The thermocouple board (MAX6675) plugs in face down, so take it out first. Put the two forks under its screws, red to + and blue to −, and plug it back in." Under it: "Does the reading fall when it should rise? Then swap the two wires." (The last was on the site already, in the planner.)
148. The first step now ends: "The braided wire is the temperature sensor." The Heater switch at the end: "the sensor tells the board how hot the boiler is, the board tells the SSR over the red and black pair, and the SSR switches the heater." Two lines in the table of leads.

## Wire it in: the pressure sensor, the relay, the scale and the touchscreen (26 December 2026)

149. The first step: "Pull the plug out of the wall, let the machine cool, and take its top off. The sides are only see-through here. On the mat is what you add. The SSR (for the heater), the dimmer (a triac, on the board) and the LED driver get mains. Not fitting all of it? Then skip those steps." Under it: "No wire gets cut. Every plug comes off one place and goes on another. Only a hose gets cut, for the pressure sensor. Take a photo before you pull anything."
150. **A tee goes in the hose to the boiler,** for the pressure control. "Cut the hose that runs from the pump to the boiler. Push both ends onto the tee, and put a clamp on each. On the Gaggia Classic Pro it's 6 mm hose, so a 6 mm tee." Under it: "Only cut it when the machine is cold and has no pressure left in it."
151. **The pressure sensor goes on the tee,** for the pressure control. "Another piece of hose goes on the third end of the tee, and the pressure sensor on the end of that. A clamp on both. From now on Discreet knows the pressure, all through the shot." Under it: "Its output has to be 0 to 3.3 V. More than that can damage the ESP32."
152. **The relay goes in the valve's wire,** for the pressure release. "Pull one plug off the 3-way valve and push it onto the lead from the relay's COM. The lead from NC goes onto the valve, where the plug was. NO stays empty. NC means normally closed: while the relay rests, the valve works as it always did. At the end of a shot the relay opens, the valve loses its power, and the pressure goes." Under it: "Then tell Discreet it's there. Switch on 3-way valve relay fitted, under Settings, Advanced."
153. **The plugs go into the board** (it was "Two plugs into the board"). "Red is +, black is −. 1 Pressure sensor: −, + and SIG. 2 Relay: GND, VCC and SIG. 3 SSR: into the heater relay connection. 4 LED driver: into 12 V in."
154. **The scale plugs in,** for brewing by weight. "The load cell's four wires go to its own little board, the HX711. From there four go to the load cell connection: GND, DT, SCK and VCC. It belongs under your cup. The mount for the drip tray is still being tested." Under it: "Version 1 of the board has no connection for the scale or the relay. You can add them."
155. **The touchscreen gets its 5 V.** "Turn the touchscreen over. The white 2-pin plug goes into the socket marked POWER: red to 5V, black to GND. The other end goes into 5 V out on the board: red to +, black to −. That's all it needs. It talks to the machine over Wi-Fi. No 5 V out on your board (version 1)? Then give it a 5 V supply of its own." Under it: "Not the socket with only − and +. That one is for a battery, and 5 V doesn't belong in it."
156. The switches at the end: "the board and the touchscreen start", and for the brew switch: "It then gives the pump as much as it needs, and the pressure sensor tells it how much that is. The 3-way valve gets its power through the relay."
157. Under "When it's all in": "Look for leaks at the tee and the clamps the first time the pump runs." Eight more lines in the table of leads, and what the new parts say when you tap them (src/data/wire.ts).
158. The row of chapters: Start, Heater, Temperature, Pump, Pressure, Relay, Power, Plugs, Scale, Touchscreen, Switch it on.
159. The planner, at the touchscreen: "It only needs 5 V, in the socket marked POWER on its back (not the one with just − and +, that's for a battery)." The board, at 5 V out: "Spare 5 V for other parts, such as the touchscreen."
160. When you tap the syringe: "Thermal paste. It carries the heat of the boiler to the sensor. It has to be rated for 200 °C or more."

## The install film (26 December 2026)

161. Home page, under "How a build goes": "Here’s a whole one in 2 minutes 10. The circuit board goes together, everything goes into the machine, and the touchscreen comes on." Then the film, and: "You can also go through it step by step, at your own speed."
162. Wire it in, under the warning about mains: **Or watch it in one go.** "2 minutes 10, from the bare machine to the touchscreen coming on. The circuit board goes together first. After that it’s the same steps as above." Under the film: "With music, no voice. The warm-up at the end is sped up."
163. Build videos, at the top: **Fitting Discreet, from start to finish.** "The whole job, drawn in 3D. The modules go into the circuit board, everything goes into a Gaggia Classic step by step, and the touchscreen comes on. This is Discreet 2.4.0 with touchscreen 1.5.0. The warm-up at the end is sped up."
164. Wiring, at the old build video: "For version 2, there’s the whole job in two minutes, drawn in 3D."
165. FAQ, "Is there a step-by-step build guide?" It said "Not for a particular machine", which wasn't true any more. Now: "For a Gaggia Classic you can go through the wiring step by step in 3D, or watch the whole job in two minutes. Every machine is different, so in another one use it for ideas. There are also guides for the parts, firmware, bench test and first boot."

## Machine 2.4.6 and touchscreen 1.5.4 (27 December 2026)

166. What's new, all of the top half: **Steaming that ends by itself**, **An easier question about the tank**, **Also**, **Updating**. What came with 2.4.0 is still there, under its own heading.
167. User guide, **Steam**: written again, with a picture that steams when you tap it. "Open the steam valve straight away. If you wait, your machine's own steam thermostat can switch the heater off for a minute or so."
168. User guide, **Water tank**: the new answers, NOT EMPTY YET (NEXT SHOT, IN 3 SHOTS, IN 5 SHOTS), IT'S EMPTY and I'VE REFILLED IT. "IT'S EMPTY means as low as you want it to go."
169. The codes, under "Waiting for you": **Steaming finished** and **Steam is on**.
170. The pretend machine has a steam valve: "Ready for steam. Open the steam valve." with **Open it**, then **Shut it**. Practising steam goes all the way through, to a boiler that is cool enough again.
171. Touchscreen, a new place to go: **Steaming**. Features: "Steaming that ends by itself: it notices when you shut the steam valve, and goes back to brew."
172. Install: the banner names 2.4.6, and "Coming from 2.2.1 or older? Use USB this time".

## Machine 2.4.9 and touchscreen 1.5.5 (29 December 2026)

173. What's new, the top: **Current and default**, **A weight that stands still**, **The relay's jumper: L or H**, **Updating**. What came with 2.4.6 is under it.
174. Wiring, the pressure release relay: the jumper can be on L or H, when to use H, and "The jumper and that switch must match."
175. User guide and touchscreen page: CURRENT on Controls ("Current means for now: nothing on this page is saved"), DEFAULT on Settings.

## Machine 2.4.15 and touchscreen 1.5.7 (live 31 December 2026)

176. What's new, the top: **Choose what weighs your shots**, **More memory free**, **A scale that answers faster**, **If the controller crashes in the middle of a coffee**, **Wi-Fi in words**.
177. Brew by weight, a new part, **Tell it which one you have**. The same in Set it up, User guide, Predicted weight, Features, the FAQ, the planner and Troubleshooting: CHANGE on the weight dial. Predicted weight no longer takes over in the middle of a shot.
178. Beep codes: **E11, The machine crashed**.
179. FAQ, Features, User guide: they said the pump never starts by itself after a restart. Now: after a crash in the middle of a coffee it comes back on, and the brew switch stops it. If the controller only freezes, the heater goes off and the pump carries on (also in What's new).

## Leaks, the load cell and the phone menu (30 December 2026)

180. Wire it in: "Look for leaks, but never with the top off and the plug in." Bench test: "To look inside, pull the plug out of the wall first, every time." First boot: "Unplug the machine before you open it to look."
181. Wiring, board version 2: **Give the load cell 3.3 V.** Also in the planner, Wire it in and Troubleshooting. (176 to 179 come with machine 2.4.15.)

## Make the cables (31 December 2026)

182. A new page, **Make the cables** (Build, between Bench test and Wire it in): which cables you make yourself, step by step in 3D. All its words are in `src/data/cables.ts` and `src/pages/make-the-cables.astro`.
183. From Skorch: the SSR's two cables, a fork on one end and a prong on the other, **18 AWG**; the dimmer's; the LED driver's jumper plugs.
184. Not from him, for him to check: 18 AWG on the dimmer and the relay as well, 7 mm of bare wire, a blue prong for the two neutral wires, and what is on the relay's two ends.
185. Wire it in and Bench test point to it.
186. The tool is now **crimping pliers**, like the ones in Skorch's photo (31 December 2026): they cut, strip and crimp, so there is no separate wire stripper. Not from him, for him to check: strip in the hole marked 1.0, a red sleeve in the rounded slot marked 1.5, a blue one in 2.5, and the jumper plugs, which have no sleeve, in the jagged slots in the nose.
187. The SSR's thin red and black pair is now screwed onto the SSR, and its step comes straight after the mains cables: "The thin pair on its other side" (Skorch, 31 December 2026: "so you can see it all as one").
188. A warning at the top of the page, above the animation: **Don’t copy the lengths.** "The cables in the animation are not drawn to length. Measure the run in your own machine before you cut, and make sure every cable is long enough to reach." (Skorch, 1 January 2027.)
189. Make the cables: **22 AWG** on the dimmer and the relay, because they are a low load (Skorch, 2 January 2027); 18 AWG only on the SSR’s two mains cables. The two neutral wires stay in a blue prong, with their bare ends **folded over** first (Skorch). Not from him: "both sizes have to be rated for mains. Some thin silicone wire isn’t: check before you buy", and 14 mm of bare wire for the fold.
190. New page, **PID only build** (`/pid-only`), asked for by Skorch on 1 January 2027: "the only thing you don't need is the triac and the pressure sensor". In six parts: get the parts, solder the board, firmware and the PID only switch, the cables, wiring it in, switching it on. The steps of the cables and the wiring are the full build's words. New: the four steps for soldering the board, and everything in `src/data/pid.ts`.
191. Parts list: a choice at the top, **Full Discreet** or **PID only**, each with its own list and price. A link to `/hardware#pid-only` opens the second.
192. Not from Skorch, for him to check: "Solder one pin first"; "Version 1 and version 2 of the board both work for this"; and "if yours is marked + and −, the − leg goes to GND" for the capacitor.
193. The 3-pin screw terminals are only for the pressure sensor and the relay, so they no longer count for temperature control: **$53** and 21 things (it was $56 and 22). The full price is the same.
194. Release 2.4.16 (2 January 2027): H9 is not given in PID only mode (Skorch), so the note about it is off the PID only page. A paragraph at the top of What’s new, the banner on the Install page, the feed, and "Not given in PID only mode" at H9.
