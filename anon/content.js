// Everything you may want to change on the page lives in this file.
// Edit the text between the quotes. Copy a { ... } block to add an entry, delete one to remove it.
// An empty list [] hides that part of the page.
const CONTENT = {
  // Shows the "sample entries" notes above the work and the CV. Set to false once your real details are in.
  draft: true,

  name: "anon",
  intro: "This is my portfolio and my CV. Everything is here except my name.",

  // image and link are optional. Put pictures in this folder, for example image: "my-project.jpg".
  // Without an image the title is shown large on a block of colour.
  work: [
    { title: "Project title", image: "", link: "", text: "What it is, who it was for and what you did.", made: "Tools you used" },
    { title: "Second project", image: "", link: "", text: "The problem, and how you solved it.", made: "Tools you used" },
    { title: "Third project", image: "", link: "", text: "What you learned by making it.", made: "Tools you used" },
    { title: "Fourth project", image: "", link: "", text: "What came out of it in the end.", made: "Tools you used" },
  ],

  experience: [
    { when: "Year to now", title: "Job title", place: "Type of workplace", text: "What you do there, and one result you are proud of." },
    { when: "Year to year", title: "Earlier job title", place: "Type of workplace", text: "What you were responsible for, in a sentence or two." },
  ],
  education: [
    { when: "Year to year", title: "Course or degree", place: "Type of school", text: "What you focused on." },
  ],
  skills: ["First skill", "Second skill", "Third skill", "Fourth skill"],
  languages: ["Language, level", "Language, level"],

  // An address that does not give your name away. While it is empty the page says contact is coming.
  email: "",
};
