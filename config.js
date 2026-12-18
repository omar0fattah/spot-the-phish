// Club settings. Edit this file to change names, links and reward text everywhere.
window.SECURIANS = {
  clubName: "Securians",

  // The club's join link (here: the WhatsApp community).
  // While this is empty, the pages tell people to ask a member at the booth.
  joinUrl: "https://chat.whatsapp.com/GwCNrgABveO8S54UbGTOve",
  joinLabel: "Join our WhatsApp community",

  // Social media buttons shown under the join button
  socials: [
    { name: "Instagram", url: "https://www.instagram.com/securianscybersecurityclub" },
    { name: "TikTok",    url: "https://www.tiktok.com/@securianscybersecuritycb" },
    { name: "LinkedIn",  url: "https://www.linkedin.com/company/securians-cybersecurity-club/" }
  ],

  // How long a reward code stays valid after winning
  rewardMinutes: 20,

  // What each activity gives. Shown on the hub and on the reward screens.
  // These are placeholders. Replace each with the real prize once it is decided.
  // "grand" is the bigger prize for anyone who wins all four activities.
  rewards: {
    phish: "a small prize",
    links: "a small prize",
    checkup: "a small prize",
    role: "a small prize",
    grand: "the grand prize"
  }
};
