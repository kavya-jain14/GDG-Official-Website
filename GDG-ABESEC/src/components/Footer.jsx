"use client";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Instagram,
} from "lucide-react";

import { FooterBackgroundGradient } from "./ui/hover-footer";
import { TextHoverEffect } from "./ui/hover-footer";
import { Link } from "react-router-dom";

function Footer({ showBackToTop = true }) {
  // Footer link data
  const footerLinks = [
    {
      title: "Quick links",
      links: [
        { label: "Home", href: "/" },
        { label: "Events", href: "/events" },
        { label: "Team", href: "/team" },
        { label: "Showcase", href: "/achievements" },
        { label: "Legacy", href: "/legacy" },
        { label: "Contact", href: "/contact" },
        ...(showBackToTop ? [{ label: "Back to top", action: "scrollTop" }] : []),
      ],
    },
  ];

  // Contact info data
  const contactInfo = [
    {
      icon: <Mail size={18} className="text-[#3ca2fa]" />,
      text: "dsc@abes.ac.in",
      href: "mailto:dsc@abes.ac.in",
    },
    {
      icon: <Phone size={18} className="text-[#3ca2fa]" />,
      text: "+91 9870190631",
      href: "tel:+919870190631",
    },
    {
      icon: <Phone size={18} className="text-[#3ca2fa]" />,
      text: "+91 8115779988",
      href: "tel:+918115779988",
    },
    {
      icon: <MapPin size={18} className="text-[#3ca2fa]" />,
      text: "ABES Engineering College, Ghaziabad, India",
    },
  ];

  // Social media icons
  const socialLinks = [
    { icon: <Linkedin size={20} />, label: "LinkedIn", href: "https://www.linkedin.com/company/gdg-abesec/", hoverColor: "hover:text-[#0A66C2]", },
    { icon: <Instagram size={20} />, label: "Instagram", href: "https://www.instagram.com/gdg.abesec/", hoverColor: "hover:text-[#E4405F]", },
    {
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      label: "X",
      href: "https://x.com/gdgabesec",
      hoverColor: "hover:text-white",
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-[#0F0F11]/10 text-sm text-gray-300">
      <div className="gdg-container relative z-10 flex flex-col gap-(--gdg-heading-gap) pt-(--gdg-section-space) pb-4">
        <div className="grid grid-cols-1 gap-(--gdg-content-gap) sm:grid-cols-2 lg:grid-cols-3">
          {/* Brand section */}
          <div className="flex min-w-0 flex-col items-center gap-2 text-center sm:col-span-2 lg:col-span-1 lg:items-start lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2">
              <img src="/logo.webp" alt="GDG Logo" className="h-7 w-7 sm:h-8 sm:w-8 lg:h-10 lg:w-10 object-contain"/>
              {/* ONE LINE — Mobile & Tablet */}
              <span className="text-lg sm:text-xl font-semibold text-white break-words max-w-[98%] text-center lg:hidden">
                Google Developer Groups
                </span>
                
                {/* TWO LINES — Desktop */}
                <div className="hidden lg:block leading-tight">
                  <div className="text-2xl font-bold text-white">
                    Google
                    </div>
                    <div className="text-lg font-medium text-gray-300">
                      Developer Groups
                      </div>
                      </div>
                      </div>


            <p className="text-sm leading-snug md:leading-relaxed md:text-center lg:text-left">
              A community of developers passionate about Google technologies and building innovative solutions.
            </p>
          </div>

          {/* Footer link sections */}
          {footerLinks.map((section) => (
            <div key={section.title} className="mx-auto w-fit md:order-2 lg:order-none">
              <h4 className="mb-3 text-center text-base font-semibold text-white sm:text-left">
                {section.title}
              </h4>
              <ul className="grid grid-cols-2 gap-x-8 gap-y-3">
                {section.links.map((link) => (
                  <li key={link.label} className="relative">
                    {link.action === "scrollTop" ? (
                      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                      className="hover:text-[#3ca2fa] transition-colors">
                        {link.label}
                        </button>
                        ) : (
                    <Link
                      to={link.href}
                      className="text-gray-300 hover:text-[#3ca2fa] transition-colors whitespace-nowrap"
                    >
                      {link.label}
                    </Link>
                  )}
                    {link.pulse && (
                      <span className="absolute top-0 right-[-10px] w-2 h-2 rounded-full bg-[#3ca2fa] animate-pulse"></span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact section */}
          <div className="md:order-3 lg:order-none">
            <h4 className="mb-3 text-center text-base font-semibold text-white sm:text-left">
              Contact us
            </h4>
            <ul className="flex min-w-0 flex-col items-center gap-2 sm:items-start">
              {contactInfo.map((item, i) => (
                <li key={i} className="flex min-w-0 items-center gap-3 [&>svg]:shrink-0">
                  {item.icon}
                  {item.href ? (
                    <a
                      href={item.href}
                      className="hover:text-[#3ca2fa] transition-colors"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span className="min-w-0 text-left">
                      {item.text}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="gdg-footer-meta flex flex-wrap items-center justify-center gap-x-6 gap-y-2 sm:justify-between">
          <div className="flex items-center gap-1">
            {socialLinks.map(({ icon, label, href, hoverColor }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`grid size-11 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 ${hoverColor}`}
              >
                {icon}
              </a>
            ))}
          </div>

          <p className="text-center text-gray-400 sm:text-left">
            &copy; {new Date().getFullYear()} GDG ABESEC. All rights reserved.
          </p>
        </div>

        <hr className="gdg-footer-divider border-t border-gray-700/80" />

        <div className="gdg-footer-wordmark mx-auto w-full max-w-6xl aspect-[300/66]" aria-hidden="true">
          <TextHoverEffect text="GDG ABESEC" />
        </div>
      </div>

      <FooterBackgroundGradient />
    </footer>
  );
}

export default Footer;
