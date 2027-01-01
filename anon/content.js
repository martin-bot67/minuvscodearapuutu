// Everything you may want to change on the page lives in this file.
// Edit the text between the quotes. Copy a { ... } block to add an entry, delete one to remove it.
// An empty list [] hides that part of the page.
const CONTENT = {
  // Shows the "sample entries" note above the CV. Set to false once your real details are in.
  draft: true,

  name: "anon",
  intro: "I make moving pictures out of typed characters. The work is here, the CV is below it, and the name stays out of it.",

  work: [
    { title: "Snow leopard", image: "img/leopard.webp", link: "../Snow%20Leopard%20%E2%80%94%20Animated%20ASCII.html",
      text: "A portrait in 11,480 characters that shifts in depth as the pointer moves.", made: "JavaScript, canvas" },
    { title: "Iron mask", image: "img/mask.webp", link: "../Doctor%20Doom%20%E2%80%94%20Animated%20ASCII.html",
      text: "An armoured face that turns to follow you.", made: "JavaScript, canvas" },
    { title: "Walking figure", image: "img/walker.webp", link: "../Doctor%20Doom%20%E2%80%94%20Full%20Body%203D%20ASCII%20(1).html",
      text: "A full 3D body, walking, with a ray cast for every character.", made: "JavaScript, ray casting" },
    { title: "Solar system", image: "img/solar.webp", link: "../pure_animated_character_mosaic_solar_system.html",
      text: "Planets in orbit, set entirely in coloured type.", made: "JavaScript, CSS" },
    { title: "Two hands", image: "img/hands.webp", link: "../hands.html",
      text: "Two figures reach across the dark until a spark jumps.", made: "HTML, CSS animation" },
  ],

  experience: [
    { when: "Year to now", title: "Job title", place: "Type of workplace", text: "What you do there, and one result you are proud of." },
    { when: "Year to year", title: "Earlier job title", place: "Type of workplace", text: "What you were responsible for, in a sentence or two." },
  ],
  education: [
    { when: "Year to year", title: "Course or degree", place: "Type of school", text: "What you focused on." },
  ],
  skills: ["JavaScript", "HTML canvas", "CSS animation", "ASCII art", "Another skill"],
  languages: ["Language, level", "Language, level"],

  // An address that does not give your name away. While it is empty the page says contact is coming.
  email: "",
};
