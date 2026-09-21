import { v1Media } from "./media";
import type { AboutIntroRowV1Data } from "./types";

export const aboutIntroRowV1Data: AboutIntroRowV1Data = {
  imageSrc: v1Media.aboutCollegeImage,
  imageAlt: "Students collaborating on campus at SP Verma College",
  about: {
    titleLead: "About",
    titleRest: "SP Verma College",
    body:
      "SP Verma College is committed to excellence in education, research and innovation, and to contributing towards the development of a technologically advanced and socially responsible society through quality teaching, learning and community engagement.",
    ctaLabel: "More About Us",
    ctaHref: "#about-iit-patna",
  },
  visionMission: {
    items: [
      {
        id: "vision",
        title: "Our Vision",
        description: "A more inclusive, innovative and sustainable future.",
        icon: "vision",
      },
      {
        id: "mission",
        title: "Our Mission",
        description:
          "To empower learners through quality education and real-world exposure.",
        icon: "mission",
      },
      {
        id: "values",
        title: "Our Values",
        description: "Integrity, curiosity, respect and service.",
        icon: "values",
      },
    ],
  },
};
