/* Simple on-site search. To add a page, add one line to INDEX. */
(function () {
  var INDEX = [
    ["Getting to Bend", "/getting-to-bend", "Road trip and flight guide to Bend, Oregon from Portland, Seattle, Boise and Northern California.", "travel directions drive driving road trip flight fly airport redmond rdm portland seattle tacoma boise idaho washington california bus getting here"],
    ["2027 PNW Festival Guide", "/pnw-festival-guide", "Oregon and Pacific Northwest music and reggae festivals for 2027.", "festival guide oregon music festivals 2027 pnw reggae washington idaho california summer"],
    ["Meet the bands", "/road-to-everwest#bands", "Bios for Dubb Central, RollWest and Strive Roots.", "bios bands dubb central rollwest roll west strive roots"],
    ["The 2027 lineup", "/everwest-2027#lineup", "June 19, 2027 artists will be announced here first.", "lineup headliners headliner artists 2027 announced"],
    ["Where to Eat", "/where-to-eat", "Local food and drink picks for EverWest weekend in Bend, Oregon. Coming soon.", "food eat restaurants dining drink breweries where to eat bend"],
    ["Things to Do", "/things-to-do", "Ideas for making a weekend of it in Bend, Oregon. Coming soon.", "things to do activities hikes attractions weekend bend"],
    ["Where to Stay", "/where-to-stay", "Lodging and places to stay for EverWest weekend in Bend, Oregon. Coming soon.", "hotel lodging stay hotels airbnb camping accommodation where to stay bend"],
    ["Home", "/", "EverWest Reggae Fest in Bend, Oregon. June 2027, The Road to EverWest and how to join the fam.", "home festival bend oregon reggae"],
    ["EverWest Reggae Fest 2027", "/everwest-2027", "The June 2027 festival in Bend, Oregon. Details coming soon.", "june 2027 festival main event lineup headliners dates"],
    ["EverWest 2027: questions answered", "/everwest-2027#faq", "When and where it is, tickets, music, vendors, volunteers and sponsors.", "faq questions tickets when where location venue camping"],
    ["The Road to EverWest", "/road-to-everwest", "Free live reggae on Saturday, January 2, 2027 at 7:00 PM at The Commonwealth Pub in Bend.", "road january jan 2 free show commonwealth pub rsvp facebook event"],
    ["Directions to The Commonwealth Pub", "/road-to-everwest", "30 SW Century Dr #100, Bend, OR.", "directions address map parking commonwealth"],
    ["The lineup: Dubb Central, RollWest, Strive Roots", "/road-to-everwest", "Three Central Oregon bands open the road. Tap a logo to visit their Instagram.", "bands lineup dubb central rollwest roll west strive roots music"],
    ["Performer submissions", "/performers", "Bands, DJs, fire performers and dancers. Submit your act to perform at EverWest.", "perform performers performer artist artists band bands musician musicians music dj djs selector submit submission submissions play booking book agent epk fire flow dancer dancers live painter painters live art artist lineup apply"],
    ["Vendor application", "/vendors", "Makers, food, art and local craft. Apply to be part of EverWest.", "vendor vendors apply booth market craft food art makers"],
    ["Official art competition", "/art-competition", "Get your art featured on the official EverWest festival posters and merch.", "art competition contest artist poster merch design illustrator submit"],
    ["Volunteer sign up", "/volunteers", "Help make the magic happen. Join the crew.", "volunteer volunteers crew help staff"],
    ["Lodging partner inquiry", "/where-to-stay#partner", "Hotels, lodges and vacation rentals: partner with EverWest weekend.", "partner lodging hotel sponsor business inquiry"],
    ["Food and drink partner inquiry", "/where-to-eat#partner", "Restaurants, breweries, cafes and food trucks: partner with EverWest weekend.", "partner restaurant brewery food drink sponsor business inquiry"],
    ["Activity partner inquiry", "/things-to-do#partner", "Outfitters, tours, rentals and attractions: partner with EverWest weekend.", "partner activity outfitter tour rental sponsor business inquiry"],
    ["Sponsors and partners", "/sponsors", "Partner with an independent, community driven festival.", "sponsor sponsors partner partnership brand"],
    ["Contact", "/contact", "General questions, artist inquiries and sponsorship contact.", "contact email inquiry artist booking press media question"],
    ["Join the email list", "/#signup", "Get lineup drops and early ticket info first.", "email list newsletter signup subscribe updates"],
    ["Follow and share", "/#spread", "Follow @everwestreggaefest on Instagram and Facebook, or share the site.", "follow instagram facebook social share"],
    ["Privacy Policy", "/privacy", "How we handle information from signups, applications and forms.", "privacy policy data information terms"]
  ];
  var q = document.getElementById("q"), list = document.getElementById("results"), note = document.getElementById("snote");
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function run() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), rows = [];
    INDEX.forEach(function (it) {
      if (!terms.length) { rows.push([1, it]); return; }
      var hay = (it[0] + " " + it[2] + " " + it[3]).toLowerCase(), sc = 0;
      terms.forEach(function (t) { if (it[0].toLowerCase().indexOf(t) > -1) { sc += 3; } else if (hay.indexOf(t) > -1) { sc += 1; } });
      if (sc > 0) { rows.push([sc, it]); }
    });
    rows.sort(function (a, b) { return b[0] - a[0]; });
    list.innerHTML = rows.map(function (r) { var it = r[1]; return '<li><a href="' + it[1] + '"><b>' + esc(it[0]) + '</b><span>' + esc(it[2]) + '</span><em>' + esc(it[1] === "/" ? "everwestreggaefest.com" : it[1]) + '</em></a></li>'; }).join("");
    note.textContent = terms.length && !rows.length ? "No matches yet. Try a simpler word, or use the Contact page and we will help." : "";
  }
  var m = /[?&]q=([^&]*)/.exec(location.search);
  if (m) { q.value = decodeURIComponent(m[1].replace(/\+/g, " ")); }
  q.addEventListener("input", run); run();
  if (!m) { q.focus(); }
})();
