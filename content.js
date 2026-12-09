/*
 * ✏️  EDIT THIS FILE to make the portfolio yours.
 * All the text below is sample content: replace it with your own.
 * (Built step by step: hero, side menu + chat, then the work section.)
 */
window.SITE = {
  name: "Shravya BR",
  role: "Senior product designer",
  email: "brshravya170@gmail.com", // used by the side menu, the chat and the "Leave a note" letter

  hero: {
    lead: "Turning",
    words: ["empathy", "curiosity", "psychology"], // the word that types and deletes itself
    tail: "into",
    // The full-width landscape under the intro: your pictures, redrawn as mosaic cells
    // (see landscapes/README.md). Every one is the same size. They move, react to the pointer,
    // and switch on a click or every sceneSeconds. `title` shows under the strip.
    // butterflies / fish: how many extra to add; petals: blossom drifts down from the trees.
    scenes: [
      { art: "girl", title: "Hello from the lake", butterflies: 1 },
      { art: "balloons", title: "Balloon valley" },
      { art: "lake", title: "Blossom lake", fish: 4 },
      { art: "meadow", title: "Mountain meadow", butterflies: 1 },
      { art: "cherry", title: "Cherry blossom village", fish: 2, petals: true },
      { art: "twilight", title: "Twilight pond" },
    ],
    sceneSeconds: 1.8, // how long each picture stays before the next one fades in
    muted: "experiences.",
    // <b> = company names (dark), <em> = key phrases (medium weight)
    intro:
      "<em>Senior product designer</em> based in <b>Bengaluru</b>, with <em>4 years</em> at <b>Aditya Birla Fashion &amp; Retail Ltd.</b> " +
      "and an <em>MSc in Psychology</em>, bringing together design, curiosity, and an understanding of people.",
    tldr:
      "At <b>TMRW</b> I design <em>conversion-focused experiences</em> for fashion e-commerce brands. " +
      "<b>Urbano</b>: 15.1K+ installs, 5.2K+ orders, ₹1.03 Cr+ gross sales.",
  },

  // The strip under the hero: logos of the brands you have worked with, drifting past. Hover pauses it.
  // ✏️ Put a logo in v2/brands/ and add a line. `h` is its height in px at desktop (the width follows).
  brands: {
    show: true,
    label: "Brands I've worked with",
    items: [
      { name: "Wrogn", src: "brands/wrogn.svg", h: 34 },
      { name: "Urbano", src: "brands/urbano.jpg", h: 46 },
      { name: "TMRW", src: "brands/tmrw.png", h: 30 },
      { name: "Freehand", src: "brands/freehand.svg", h: 34 },
      { name: "Bewakoof", src: "brands/bewakoof.svg", h: 17 },
      { name: "Nautinati", src: "brands/nautinati.png", h: 34 },
      { name: "The Indian Garage Co", src: "brands/tigc.png", h: 40 },
    ],
  },

  // Step 2 (next): the project cards. For now the section's header shows under the landscape.
  work: {
    eyebrow: "Index of work",
    range: "2024 — 2026",
    title: "Selected work",
    sub: "A few things I've designed, shipped, and learned from.",
    // layout: "index" = a short list of projects, with the one you point at shown beside it (on touch screens it opens like an accordion)
    //         "stack" = every project as a full card, one under the other (the first version)
    //         "rails" = big media cards with corner marks; on wide screens an Index (left) and a Spec panel (right) follow the project in view
    layout: "rails",
    // Each project is a card under Selected work. href = its case study page.
    projects: [
      {
        title: "Urban Escape", client: "Urbano Fashion", year: "2026", kind: "Halloween game · Shipped",
        summary: "A pixel-art Halloween game on Urbano’s store: outrun the monster, pick your fit, unlock 20% off. Designed and built in three days, it brought in 31 orders and ₹57,650 in gross sales.",
        tags: ["Game design", "Characters", "Pixel art", "Front-end"],
        image: "work/urban-escape/hero.webp", alt: "Urban Escape landing page: the Urbano Man and a purple monster at a cemetery gate under a full moon",
        href: "work/urban-escape.html",
        // the home page shows this project as a compact card: the video in a small phone, a line of
        // story, and four numbers that light up when the video reaches their moment (at, in seconds)
        subtitle: "The Halloween sale you had to outrun a monster to get.",
        teaser: "A banner would have done the job. Instead, the 20% off sat at the end of a chase. The case study follows one run, step by step.",
        video: "work/urban-escape/run.mp4", poster: "work/urban-escape/run-poster.webp",
        glance: [
          { value: "2,341", label: "Sessions", at: 0 },
          { value: "9.9%", label: "Copied the code", at: 43 },
          { value: "31", label: "Orders", at: 47 },
          { value: "₹57,650", label: "Gross sales", at: 47 },
        ],
      },
      {
        title: "NautiNati", client: "TMRW", year: "2024", kind: "End-to-end redesign · Shipped",
        summary: "An end-to-end redesign of a kids’ fashion store, built for the parents who shop it.",
        href: "work/nautinati.html",
        subtitle: "A kids’ store, made easy for parents.",
        teaser: "Shop by age, a friendly filter popup and a product page that answers a parent’s doubts before they’re asked.",
        video: "work/nautinati/preview.mp4", poster: "work/nautinati/home-poster.webp",
        ratio: "360 / 800", accent: "#8a4a93",
        glance: [
          { value: "1.11%", label: "Conversion, was 0.64%", at: 0 },
          { value: "+42.3%", label: "Revenue per user", at: 0 },
          { value: "+45%", label: "Rev. per session", at: 0 },
          { value: "30+", label: "Features", at: 0 },
        ],
      },
      {
        title: "TIGC", client: "The Indian Garage Co", year: "2026", kind: "AI search UX · In beta",
        summary: "Increasing AI search adoption across the TIGC shopping journey.",
        href: "work/tigc.html",
        subtitle: "AI search, found at the right moment.",
        teaser: "The search worked. Shoppers just weren’t finding it. So AI search now shows up on the home page, on the listing page and in the product feed.",
        video: "work/tigc/preview.mp4", poster: "work/tigc/home-poster.webp",
        ratio: "9 / 20", accent: "#c01c2e",
        glance: [
          { value: "+8.31%", label: "Overall conversion", at: 0 },
          { value: "+12.43%", label: "Cart CVR", at: 0 },
          { value: "19.37%", label: "Variant, vs 17.23%", at: 0 },
          { value: "8", label: "Journey steps", at: 0 },
        ],
      },
      {
        title: "CMS Collections", client: "TMRW", kind: "Internal CMS · 0 to 1",
        summary: "Designing the collections experience from 0 to 1 for an internal CMS used across multiple brands.",
        href: "work/cms.html",
        subtitle: "Collections, built from 0 to 1.",
        teaser: "Merchandising teams juggled disconnected tools. The goal: one CMS to build, publish and track collections across brands.",
        video: "work/cms/preview.mp4", poster: "work/cms/preview-poster.webp",
        wide: true, ratio: "1200 / 760", accent: "#6a3ed7",   // wide: a desktop product, shown in a landscape frame
        glance: [
          { value: "0→1", label: "Built from scratch", at: 0 },
          { value: "2", label: "Collection types", at: 0 },
          { value: "4", label: "User teams", at: 0 },
          { value: "7", label: "Core flows", at: 0 },
        ],
      },
      {
        title: "Bewakoof Flash Delivery", client: "Bewakoof", kind: "Location access + 2-hour delivery",
        summary: "Designing location access and 2-hour Flash Delivery for Bewakoof, from the home page to checkout.",
        href: "work/bewakoof.html",
        subtitle: "2-hour delivery, easy to find and easy to trust.",
        teaser: "Shoppers want it fast, but only if they can tell it will really arrive. So location and delivery time follow them from the home page to checkout.",
        video: "work/bewakoof/card.mp4", poster: "work/bewakoof/card-poster.jpg",
        ratio: "360 / 800", accent: "#7b6845",
        glance: [
          { value: "47.35%", label: "Orders from fast delivery", at: 0 },
          { value: "~20%", label: "Higher conversion", at: 0 },
          { value: "3", label: "Core flows", at: 0 },
          { value: "2 hrs", label: "Delivery promise", at: 0 },
        ],
      },
    ],
  },

  // The side menu (left on wide screens, a drawer from "Menu" on smaller ones).
  // soon: true shows "Coming in the next step" instead of following the link.
  side: {
    blurb: "Senior product designer in Bengaluru, turning empathy into experiences.",
    sections: [
      { label: "Work", href: "#projects" },
      { label: "Arcade", href: "#arcade" },
      { label: "Polaroids", href: "#polaroids" },
      { label: "Leave a note", href: "#note" },
      { label: "About me", href: "about.html" },
    ],
    links: [
      { label: "Email", href: "mailto:brshravya170@gmail.com" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/shravya-b-r-6a71111b8/" },
      { label: "GitHub", href: "#", soon: true },
      { label: "Resume", href: "https://drive.google.com/file/d/1ZKq3P_CyOAfsxQD7jiPj6kjBXzTaLkD3/view" },
    ],
  },

  // Click the ant: a chat panel opens. It answers from the replies below, picking the one whose
  // keywords best match the question (no server needed). Links: [label](url).
  // To answer with AI instead, set `endpoint` to a URL that takes { message, history } as JSON
  // and returns { reply }, e.g. a small serverless function that calls an AI model with a key
  // kept on the server (never put an API key in this file). If it fails, the replies below are used.
  chat: {
    title: "Chat with Shravya",
    sub: "A little ant who knows Shravya's work",
    hello: "Hi, I'm Shravya's ant. Ask me anything about Shravya's work, or pick a question.",
    chips: ["What does Shravya do?", "What should I look at first?", "How can I reach Shravya?"],
    replies: [
      { keys: ["hi", "hello", "hey", "yo"], a: "Hello! What would you like to know about Shravya?" },
      { keys: ["do", "does", "who", "role", "job", "designer", "about", "background"], a: "Shravya is a senior product designer based in Bengaluru, with 4 years at Aditya Birla Fashion & Retail Ltd. (TMRW) and an MSc in Psychology. The work: conversion-focused experiences for fashion e-commerce brands." },
      { keys: ["first", "look", "start", "best", "show", "favourite", "favorite"], a: "Start with [Urban Escape](#projects), a Halloween game that sold clothes. Then NautiNati, a store redesign for kids' fashion, TIGC, where AI search got much easier to find, CMS Collections, a 0 to 1 internal tool, and Bewakoof, where 2-hour delivery had to be easy to trust." },
      { keys: ["work", "project", "projects", "case", "portfolio"], a: "There are five case studies in [Selected work](#projects): Urban Escape (a game for Urbano), the NautiNati store redesign, AI search for TIGC, CMS Collections and Bewakoof Flash Delivery." },
      { keys: ["reach", "contact", "email", "mail", "talk", "connect", "message"], a: "Email is quickest: [brshravya170@gmail.com](mailto:brshravya170@gmail.com). Shravya usually replies within a day." },
      { keys: ["looking", "open", "available", "hire", "hiring", "opportunity", "job"], a: "Shravya is open to product design roles where the details matter. Say hello by [email](mailto:brshravya170@gmail.com)." },
      { keys: ["tool", "tools", "figma", "code", "skills", "stack"], a: "Figma for design, a bit of code for prototypes (like this site), and lots of sticky notes." },
      { keys: ["thanks", "thank", "bye", "cool", "nice"], a: "Anytime! I'll be walking around in the menu if you need me." },
    ],
    fallback: "I'm only a small ant, so I don't know that one yet. You can ask Shravya directly: [brshravya170@gmail.com](mailto:brshravya170@gmail.com).",
    endpoint: "",
  },

  // The arcade: little games in cabinets, played right in the page. Best scores stay on the visitor's device.
  arcade: {
    show: false, // ✏️ true = show the arcade section (and its menu links)
    eyebrow: "Arcade",
    meta: "Best scores saved on this device",
    title: "Arcade",
    sub: "Little games made from the same pixels as the landscape. Click a screen to play.",
    games: [
      { id: "ant", title: "Ant Run", color: "#9fd6cf", how: "Space or tap to jump" },
      { id: "petals", title: "Petal Catch", color: "#f7c5ba", how: "Arrows or drag to move" },
      { id: "pairs", title: "Pixel Pairs", color: "#9db4ea", how: "Click two cards to match" },
    ],
  },

  // A few polaroids: small photos along a timeline. Visitors drag the marker (or click a label) to flip through the eras.
  // ✏️ Add your photos to a folder (say v2/photos) and set each `src` (e.g. "photos/scooter.jpg") and `caption`.
  // Until a `src` is set, a little pixel picture fills the frame. `year` is optional. Four photos per era look best.
  polaroids: {
    show: false, // ✏️ false = hide the section and its menu link (hidden on request, 2026-12-10)
    eyebrow: "Polaroids",
    meta: "Drag along the line",
    title: "A few polaroids",
    sub: "Slide along the line below to flip through the years.",
    eras: [
      { label: "Childhood", year: "", palette: "peach", photos: [
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
      ] },
      { label: "College", year: "", palette: "mint", photos: [
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
      ] },
      { label: "Now", year: "", palette: "blue", photos: [
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
        { src: "", caption: "Add a photo and one line about it." },
      ] },
    ],
  },

  // Leave a note: a letter on a windowsill. There is no server, so "Let it fly" opens the visitor's mail app with the
  // note filled in, addressed to `email` at the top of this file. A drawn signature is only for show; a typed name goes in the mail.
  note: {
    show: true, // ✏️ false = hide the section (and the Contact link)
    eyebrow: "Say hi",
    meta: "Opens your mail app",
    title: "Leave a note",
    sub: "Say hi, ask something, or tell me what to fix. Sign it by hand if you like.",
    placeholder: "Loved something? Spotted something odd? Write it here…",
    max: 240,
    subject: "A note from your portfolio",
    button: "Let it fly",
  },
};
