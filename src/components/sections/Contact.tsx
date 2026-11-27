"use client";

import { useState } from "react";
import { ArrowUpRight, Briefcase, Mail, MessageCircle } from "lucide-react";
import Reveal from "./Reveal";
import TextReveal from "./TextReveal";

const WHATSAPP = "923192586620";
const EMAIL = "iftikharshakoor40@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/izza-iftikhar-a7400a373";

// Edit this freely.
const STATUS = "Open to internships & freelance projects";

export default function Contact() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const intro = name.trim() ? `Hi Izza, I'm ${name.trim()}. ` : "Hi Izza, ";
  const body = message.trim()
    ? `${intro}${message.trim()}`
    : `${intro}I found your portfolio and would like to talk.`;

  const whatsappHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`;
  const emailHref = `mailto:${EMAIL}?subject=${encodeURIComponent(
    "Portfolio enquiry"
  )}&body=${encodeURIComponent(body)}`;

  const channels = [
    {
      label: "Chat on WhatsApp",
      href: `https://wa.me/${WHATSAPP}`,
      icon: MessageCircle,
      external: true,
    },
    {
      label: "Connect on LinkedIn",
      href: LINKEDIN,
      icon: Briefcase,
      external: true,
    },
    {
      label: "Email me",
      href: `mailto:${EMAIL}`,
      icon: Mail,
      external: false,
    },
  ];

  const field =
    "w-full rounded-xl border border-[#C6C7BD] bg-[#F7F9F9] px-4 py-3 text-[#1C2B3C] outline-none transition placeholder:text-[#676A70] focus:border-[#4B5C6C]";

  return (
    <section
      id="contact"
      className="bg-[#EBEFF0] px-5 py-24 sm:px-8 lg:py-32"
    >
      <div className="mx-auto max-w-2xl text-center">
        <Reveal y={24}>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#4B5C6C]">
            Contact
          </p>

          <h2 className="mt-4 font-serif text-5xl leading-[1.05] text-[#1C2B3C] sm:text-6xl">
            <TextReveal>Let&apos;s build something</TextReveal>
          </h2>
        </Reveal>

        <Reveal delay={0.1} y={20}>
          <p className="mx-auto mt-6 max-w-md text-lg leading-8 text-[#676A70]">
            Have a project, an internship or an idea? Write a message and send
            it straight to me.
          </p>

          <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#C6C7BD] px-4 py-2 text-sm text-[#1C2B3C]">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                style={{ background: "var(--t-accent, #1C2B3C)" }}
              />
              <span
                className="relative inline-flex h-2.5 w-2.5 rounded-full"
                style={{ background: "var(--t-accent, #1C2B3C)" }}
              />
            </span>
            {STATUS}
          </div>
        </Reveal>

        <Reveal delay={0.2} y={30}>
          <div className="mt-10 rounded-3xl border border-[#C6C7BD] bg-white p-6 text-left shadow-xl sm:p-8">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm text-[#4B5C6C]"
                >
                  Your name
                </label>
                <input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className={field}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm text-[#4B5C6C]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={6}
                  placeholder="Tell me about your project or idea..."
                  className={`${field} resize-none`}
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1C2B3C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4B5C6C]"
              >
                <MessageCircle className="h-4 w-4" />
                Send via WhatsApp
              </a>

              <a
                href={emailHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C6C7BD] px-6 py-3 text-sm font-medium text-[#1C2B3C] transition hover:bg-[#EBEFF0]"
              >
                <Mail className="h-4 w-4" />
                Send via email
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.3} y={16}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {channels.map((c) => {
              const Icon = c.icon;
              return (
                <a
                  key={c.label}
                  href={c.href}
                  {...(c.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#C6C7BD] px-5 py-2.5 text-sm font-medium text-[#1C2B3C] transition hover:bg-white"
                >
                  <Icon className="h-4 w-4" />
                  {c.label}
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#676A70] transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}