import { Space_Grotesk, Space_Mono } from "next/font/google";

const titleFont = Space_Grotesk({ subsets: ["latin"], variable: "--font-practice-title" });
const numberFont = Space_Mono({ subsets: ["latin"], weight: "400", variable: "--font-practice-number" });

export const practiceFonts = `${titleFont.variable} ${numberFont.variable}`;
