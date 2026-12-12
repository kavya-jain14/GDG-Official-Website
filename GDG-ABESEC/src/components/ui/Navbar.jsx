"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  IconHome,
  IconInfoCircle,
  IconCalendarEvent,
  IconUsers,
  IconHelpCircle,
  IconMenu2,
  IconX,
  IconAward,
} from "@tabler/icons-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const MotionLink = motion(Link);

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/* ============================================================
   Floating Dock Wrapper
============================================================ */

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
  className,
}) => {
  return (
    <>
      <FloatingDockDesktop
        items={items}
        className={cn(desktopClassName, className)}
      />
      <FloatingDockMobile
        items={items}
        className={cn(mobileClassName, className)}
      />
    </>
  );
};

/* ============================================================
   MOBILE FULLSCREEN HAMBURGER NAVBAR
============================================================ */

const FloatingDockMobile = ({ items, className }) => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  return (
    <>
      <div
        className={cn("fixed top-4 right-4 z-[120] block lg:hidden", className)}
      >
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 dark:bg-neutral-900 shadow-lg"
        >
          <AnimatePresence mode="wait">
            {open ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <IconX className="h-6 w-6 text-neutral-700 dark:text-neutral-200" />
              </motion.div>
            ) : (
              <motion.div
                key="menu"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <IconMenu2 className="h-6 w-6 text-neutral-700 dark:text-neutral-200" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-xl flex flex-col"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-1 flex-col max-w-xs mx-auto px-8 justify-center gap-7"
            >
              {items.map((item, idx) => (
                <MotionLink
                  key={item.title}
                  to={item.href}
                  aria-current={isActiveHref(item.href, pathname, hash) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="flex items-center gap-4 text-white text-2xl font-semibold tracking-wide w-full justify-start"
                >
                  <span className="h-7 w-7">{item.icon}</span>
                  {item.title}
                </MotionLink>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ============================================================
   DESKTOP FLOATING DOCK
============================================================ */

const FloatingDockDesktop = ({ items, className }) => {
  let mouseX = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "fixed mx-auto top-[48px] left-1/2 z-[100] -translate-x-1/2 transform h-16 items-end gap-3.5 rounded-2xl px-4 pb-3 hidden lg:flex shadow-2xl backdrop-blur-md bg-white/5 border border-white/10",
        className,
      )}
    >
      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.div>
  );
};

/* ============================================================
   DOCK ITEM
   - Softer magnification (peak 72 instead of 88, icon 30 instead of 36)
   - Better-damped spring (one small overshoot, no wobble)
   - The label stays open when the item is hovered OR is the
     current page. Circle size and label space are separate
     springs so they can move independently.
============================================================ */

const BASE_MAX = 72;
const SPRING = { stiffness: 220, damping: 20, mass: 0.6 };

// "/#about" lives on the home route, so it needs the hash to tell it apart from Home
function isActiveHref(href, pathname, hash) {
  if (href === "/achievements" && pathname.replace(/\/$/, "") === "/legacy") return true;
  if (href === "/#about") return pathname === "/" && hash === "#about";
  if (href === "/") return pathname === "/" && hash !== "#about";
  return pathname.startsWith(href);
}

function IconContainer({ mouseX, title, icon, href, colorClass }) {
  let ref = useRef(null);
  const labelRef = useRef(null);
  const [labelW, setLabelW] = useState(0);
  const [hovered, setHovered] = useState(false);

  const { pathname, hash } = useLocation();
  const active = isActiveHref(href, pathname, hash);
  const showLabel = hovered || active;

  // Measure the label's natural width (span is `w-max`)
  useLayoutEffect(() => {
    if (labelRef.current) setLabelW(labelRef.current.offsetWidth);
  }, [title]);

  let distance = useTransform(mouseX, (val) => {
    let bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  // magnification targets
  let baseW = useTransform(distance, [-150, 0, 150], [42, BASE_MAX, 42]);
  let baseH = useTransform(distance, [-150, 0, 150], [42, BASE_MAX, 42]);
  let baseIcon = useTransform(distance, [-150, 0, 150], [20, 30, 20]);

  // plain (non-spring) values that only change spring targets
  const hover = useMotionValue(0);
  const extra = useMotionValue(0);

  useEffect(() => {
    hover.set(hovered ? 1 : 0); // only hover pushes the circle to full size
    extra.set(showLabel ? labelW : 0); // hover OR active opens the label
  }, [hovered, showLabel, labelW, hover, extra]);

  // circle part and label part each get one spring
  const circleW = useSpring(
    useTransform([baseW, hover], ([b, h]) => b + (BASE_MAX - b) * h),
    SPRING,
  );
  const labelSpace = useSpring(extra, SPRING);
  const width = useTransform([circleW, labelSpace], ([c, l]) => c + Math.max(0, l));
  const height = useSpring(baseH, SPRING);
  const iconSize = useSpring(baseIcon, SPRING);
  const reveal = useTransform(labelSpace, (l) =>
    Math.min(labelW, Math.max(0, l)),
  );

  return (
    <Link to={href} className={cn("relative", hovered && "z-20")}>
      <motion.div
        ref={ref}
        data-cursor-lock
        style={{ width, height }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-full backdrop-blur-md border transition-colors duration-300 shadow-lg cursor-pointer",
          active
            ? "bg-white/20 border-white/50"
            : "bg-white/10 border-white/20 hover:border-white/40",
        )}
      >
        <motion.div
          style={{ width: iconSize, height: iconSize }}
          className="flex shrink-0 items-center justify-center"
        >
          {icon}
        </motion.div>

        <motion.div
          style={{ width: reveal }}
          className="shrink-0 overflow-hidden"
        >
          <motion.span
            ref={labelRef}
            initial={false}
            animate={{ opacity: showLabel ? 1 : 0 }}
            transition={{ duration: showLabel ? 0.2 : 0.1 }}
            style={{ paddingLeft: 8 }}
            className={cn(
              "block w-max select-none whitespace-nowrap text-[15px] font-semibold leading-none",
              colorClass,
            )}
          >
            {title}
          </motion.span>
        </motion.div>
      </motion.div>
    </Link>
  );
}

/* ============================================================
   NAVBAR EXPORT
============================================================ */

export default function Navbar({ className }) {
  const items = [
    {
      title: "Home",
      icon: <IconHome className="w-full h-full text-blue-400" />,
      colorClass: "text-blue-400",
      href: "/",
    },
    {
      title: "About",
      icon: <IconInfoCircle className="w-full h-full text-green-400" />,
      colorClass: "text-green-400",
      href: "/#about",
    },
    {
      title: "Events",
      icon: <IconCalendarEvent className="w-full h-full text-pink-400" />,
      colorClass: "text-pink-400",
      href: "/events",
    },
    {
      title: "Team",
      icon: <IconUsers className="w-full h-full text-orange-400" />,
      colorClass: "text-orange-400",
      href: "/team",
    },
    {
      title: "Showcase",
      icon: <IconAward className="w-full h-full text-purple-400" />,
      colorClass: "text-purple-400",
      href: "/achievements",
    },
    {
      title: "Contact",
      icon: <IconHelpCircle className="w-full h-full text-yellow-400" />,
      colorClass: "text-yellow-400",
      href: "/contact",
    },
  ];

  return <FloatingDock items={items} className={className} />;
}