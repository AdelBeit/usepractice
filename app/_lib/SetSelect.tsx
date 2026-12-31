"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { startNavigation } from "../navigation-state";
import { NavLink } from "../NavLink";
import { getSet, listPath, PROBLEM_SETS, SET_IDS } from "./problem-set";
import type { SetId } from "./problem-set";
import styles from "./SetSelect.module.css";

const tickAngle = 32;

export function SetSelect({ value }: { value: SetId }) {
   const router = useRouter();
   const rotor = useRef<HTMLDivElement>(null);
   const motion = useRef<Animation | null>(null);
   const [spinningTo, setSpinningTo] = useState<SetId | null>(null);
   const index = SET_IDS.indexOf(value);
   const title = PROBLEM_SETS[value].title;

   useEffect(() => () => motion.current?.cancel(), []);

   async function select(id: SetId) {
      if (id === value || motion.current?.playState === "running") return;
      const face = rotor.current;
      if (face?.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
         const startTransform = getComputedStyle(face).transform;
         motion.current?.cancel();
         const animation = face.animate(
            [
               { transform: startTransform },
               { transform: `rotate(${-SET_IDS.indexOf(id) * tickAngle}deg)` },
            ],
            { duration: 260, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "forwards" },
         );
         motion.current = animation;
         setSpinningTo(id);
         try {
            await animation.finished;
         } catch {
            return;
         }
      }

      const href = listPath(getSet(id));
      startNavigation(href);
      router.push(href);
   }

   if (SET_IDS.length < 2) return <h1 className="practice-title text-2xl sm:text-3xl">{title}</h1>;

   return (
      <div className={styles.control}>
         <h1 className="sr-only">{title}</h1>
         <nav
            className={styles.dial}
            aria-label="Practice set"
            onKeyDown={(event) => {
               if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
               const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
               if (step === 0) return;
               const next = SET_IDS[index + step];
               if (!next) return;
               event.preventDefault();
               void select(next);
            }}
         >
            <div className={styles.window}>
               <div ref={rotor} className={styles.rotor} style={{ transform: `rotate(${-index * tickAngle}deg)` }}>
                  <div className={styles.ticks} aria-hidden="true" />
                  {SET_IDS.map((id, position) => (
                     <div className={styles.spoke} key={id} style={{ transform: `rotate(${position * tickAngle}deg)` }}>
                        <NavLink
                           className={styles.label}
                           href={listPath(getSet(id))}
                           aria-current={id === value ? "page" : undefined}
                           data-centered={id === (spinningTo ?? value)}
                           onNavigate={(event) => {
                              event.preventDefault();
                              void select(id);
                           }}
                        >
                           <span>{PROBLEM_SETS[id].title}</span>
                        </NavLink>
                     </div>
                  ))}
               </div>
            </div>
            <div className={styles.mark} aria-hidden="true" />
            {([-1, 1] as const).map((step) => {
               const id = SET_IDS[index + step];
               const Chevron = step === -1 ? ChevronLeft : ChevronRight;
               const position = step === -1 ? styles.previous : styles.next;
               if (!id) return null;
               return (
                  <NavLink
                     key={step}
                     className={`${styles.arrow} ${position}`}
                     href={listPath(getSet(id))}
                     aria-label={`Switch to ${PROBLEM_SETS[id].title}`}
                     onNavigate={(event) => {
                        event.preventDefault();
                        void select(id);
                     }}
                  >
                     <Chevron aria-hidden="true" size={20} />
                  </NavLink>
               );
            })}
         </nav>
      </div>
   );
}
