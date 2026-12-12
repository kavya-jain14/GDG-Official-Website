import { motion, AnimatePresence } from "framer-motion";
import Tilt from "react-parallax-tilt";
import {
  MapPin,
  Mail,
  Phone,
  Send,
  User,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import PageHero from "./PageHero";

export default function Contact() {
  /* ================= EXISTING LOGIC (UNCHANGED) ================= */
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "email" && errors.email) {
      if (!value.trim() || !validateEmail(value)) {
        setErrors({ ...errors, email: "Please enter a valid email" });
      } else {
        setErrors({ ...errors, email: "" });
      }
    } else if (name !== "email") {
      if (errors[name] && value.trim()) {
        setErrors({ ...errors, [name]: "" });
      }
    }
  };

  const handleSubmit = async () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!formData.email.trim() || !validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }
    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setIsLoading(true);

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {
          setSubmitted(true);
          setFormData({ name: "", email: "", subject: "", message: "" });
          setTimeout(() => setSubmitted(false), 5000);
        } else {
          setErrors({
            submit: data.error || "Failed to send message. Please try again.",
          });
        }
      } catch (error) {
        console.error("Error sending message:", error);
        setErrors({ submit: "Failed to send message. Please try again." });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: "Location",
      content: "ABES Engineering College",
      subContent: "Ghaziabad, India",
      themeHex: "#4285F4",
    },
    {
      icon: Mail,
      title: "Email",
      content: "dsc@abes.ac.in",
      subContent: "We reply within 24 hours",
      themeHex: "#EA4335",
    },
    {
      icon: Phone,
      title: "Phone",
      content: "+91 9870190631",
      subContent: "+91 8115779988",
      themeHex: "#34A853",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
  };

  return (
    <>
      <PageHero
        eyebrow="Contact GDG ABESEC"
        title="Get in touch"
        summary="Have a question or feedback? We’d love to hear from you."
      />

      {/* REDESIGNED CONTACT SECTION (UNCHANGED) */}
      <section className="gdg-section w-full bg-[#0a0a0a] text-white">
        <div className="gdg-container">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="mb-(--gdg-content-gap) text-center"
          >
            <h2
              className="gdg-section-title mb-4 font-bold"
            >
              Let's <span className="text-[#4285F4]">Connect</span>
            </h2>
            <p className="text-[#737373] max-w-2xl mx-auto">
              Have a question, idea, or just want to say hello? We're always
              excited to hear from fellow developers and tech enthusiasts.
            </p>
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid items-center gap-(--gdg-content-gap) lg:grid-cols-5">
            {/* Left Side - Contact Info Cards */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="lg:col-span-2 space-y-6"
            >
              {contactInfo.map((info, index) => {
                const Icon = info.icon;
                return (
                  <motion.div key={index} variants={itemVariants}>
                    <Tilt
                      glareEnable={false}
                      tiltMaxAngleX={8}
                      tiltMaxAngleY={8}
                      scale={1.02}
                      transitionSpeed={2500}
                    >
                      <div
                        className="group relative p-6 rounded-2xl bg-[#151515] border transition-all duration-700 hover:scale-[1.03] hover:-translate-y-1 overflow-hidden"
                        style={{
                          borderColor: info.themeHex,
                          boxShadow: `0 4px 24px ${info.themeHex}15`,
                        }}
                      >
                        {/* Hover Glow Effect */}
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none rounded-2xl"
                          style={{
                            background: `radial-gradient(circle at center, ${info.themeHex}18, transparent 70%)`,
                          }}
                        />

                        <div className="relative z-10 flex items-start gap-4">
                          <div
                            className="p-3 rounded-xl transition-all duration-500 group-hover:scale-110"
                            style={{
                              backgroundColor: `${info.themeHex}15`,
                              border: `2px solid ${info.themeHex}60`,
                              color: info.themeHex,
                            }}
                          >
                            <Icon size={24} />
                          </div>

                          <div className="flex-1">
                            <h3
                              className="text-lg font-semibold text-[#e5e5e5] mb-1"
                              style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                              }}
                            >
                              {info.title}
                            </h3>
                            <p className="text-[#a3a3a3] font-medium">
                              {info.content}
                            </p>
                            <p className="text-[#737373] text-sm mt-1">
                              {info.subContent}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Tilt>
                  </motion.div>
                );
              })}

              {/* Response Time Info */}
              <motion.div variants={itemVariants}>
                <Tilt
                  glareEnable={false}
                  tiltMaxAngleX={8}
                  tiltMaxAngleY={8}
                  scale={1.02}
                  transitionSpeed={2500}
                >
                  <div
                    className="group relative p-6 rounded-2xl bg-[#151515] border transition-all duration-700 hover:scale-[1.03] hover:-translate-y-1 overflow-hidden"
                    style={{
                      borderColor: "#FBBC05",
                      boxShadow: "0 4px 24px #FBBC0515",
                    }}
                  >
                    {/* Hover Glow Effect */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none rounded-2xl"
                      style={{
                        background:
                          "radial-gradient(circle at center, #FBBC0518, transparent 70%)",
                      }}
                    />

                    <div className="relative z-10 flex items-start gap-4">
                      <div
                        className="p-3 rounded-xl transition-all duration-500 group-hover:scale-110"
                        style={{
                          backgroundColor: "#FBBC0515",
                          border: "2px solid #FBBC0560",
                          color: "#FBBC05",
                        }}
                      >
                        <Phone size={24} />
                      </div>

                      <div className="flex-1">
                        <h3
                          className="text-lg font-semibold text-[#e5e5e5] mb-1"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          Response Time
                        </h3>
                        <p className="text-[#a3a3a3] font-medium">
                          Within 24-48 hours
                        </p>
                        <p className="text-[#737373] text-sm mt-1">
                          For urgent queries, DM us on socials
                        </p>
                      </div>
                    </div>
                  </div>
                </Tilt>
              </motion.div>
            </motion.div>

            {/* Right Side - Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-3"
            >
              <div className="relative p-8 md:p-10 rounded-2xl bg-[#151515] border border-[#4285F4]/30 overflow-hidden">
                {/* Subtle corner accent */}
                <div
                  className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-20"
                  style={{
                    background: "linear-gradient(135deg, #4285F4, #34A853)",
                  }}
                />

                <h2
                  className="text-2xl md:text-3xl font-bold text-[#e5e5e5] mb-2"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  Send Us a Message
                </h2>
                <p className="text-[#737373] mb-8">
                  Fill out the form below and we'll get back to you soon.
                </p>

                <div className="space-y-6">
                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name Field */}
                    <div className="relative">
                      <label className="block text-[#a3a3a3] text-sm font-medium mb-2">
                        Your Name
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373]">
                          <User size={18} />
                        </div>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("name")}
                          onBlur={() => setFocusedField(null)}
                          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#0a0a0a] border-2 text-[#e5e5e5] placeholder-[#525252] focus:outline-none transition-all duration-300"
                          style={{
                            borderColor: errors.name
                              ? "#EA4335"
                              : focusedField === "name"
                                ? "#4285F4"
                                : "#262626",
                            boxShadow: errors.name
                              ? "0 0 20px #EA433520"
                              : focusedField === "name"
                                ? "0 0 20px #4285F420"
                                : "none",
                          }}
                          placeholder="Your Name"
                        />
                      </div>
                      {errors.name && (
                        <p className="text-[#EA4335] text-sm mt-2">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="relative">
                      <label className="block text-[#a3a3a3] text-sm font-medium mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373]">
                          <Mail size={18} />
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#0a0a0a] border-2 text-[#e5e5e5] placeholder-[#525252] focus:outline-none transition-all duration-300"
                          style={{
                            borderColor: errors.email
                              ? "#EA4335"
                              : focusedField === "email"
                                ? "#4285F4"
                                : "#262626",
                            boxShadow: errors.email
                              ? "0 0 20px #EA433520"
                              : focusedField === "email"
                                ? "0 0 20px #4285F420"
                                : "none",
                          }}
                          placeholder="Your Email"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-[#EA4335] text-sm mt-2">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subject Field */}
                  <div className="relative">
                    <label className="block text-[#a3a3a3] text-sm font-medium mb-2">
                      Subject
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373]">
                        <MessageSquare size={18} />
                      </div>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("subject")}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#0a0a0a] border-2 text-[#e5e5e5] placeholder-[#525252] focus:outline-none transition-all duration-300"
                        style={{
                          borderColor: errors.subject
                            ? "#EA4335"
                            : focusedField === "subject"
                              ? "#4285F4"
                              : "#262626",
                          boxShadow: errors.subject
                            ? "0 0 20px #EA433520"
                            : focusedField === "subject"
                              ? "0 0 20px #4285F420"
                              : "none",
                        }}
                        placeholder="How can we help you?"
                      />
                    </div>
                    {errors.subject && (
                      <p className="text-[#EA4335] text-sm mt-2">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  {/* Message Field */}
                  <div className="relative">
                    <label className="block text-[#a3a3a3] text-sm font-medium mb-2">
                      Your Message
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("message")}
                      onBlur={() => setFocusedField(null)}
                      rows="5"
                      className="w-full px-4 py-4 rounded-xl bg-[#0a0a0a] border-2 text-[#e5e5e5] placeholder-[#525252] focus:outline-none transition-all duration-300 resize-none"
                      style={{
                        borderColor: errors.message
                          ? "#EA4335"
                          : focusedField === "message"
                            ? "#4285F4"
                            : "#262626",
                        boxShadow: errors.message
                          ? "0 0 20px #EA433520"
                          : focusedField === "message"
                            ? "0 0 20px #4285F420"
                            : "none",
                      }}
                      placeholder="Tell us about your project, idea, or question..."
                    />
                    {errors.message && (
                      <p className="text-[#EA4335] text-sm mt-2">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button - Matching "Meet Our Team" style */}
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className={`group relative w-full md:w-auto px-10 py-4 bg-transparent border-2 border-[#4285F4] text-[#4285F4] font-semibold rounded-lg overflow-hidden transition-all duration-500 ease-out hover:text-white ${isLoading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      {isLoading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Send Message
                        </>
                      )}
                    </span>
                    <div className="absolute bottom-0 left-0 w-full h-0 bg-[#1a73e8] group-hover:h-full transition-all duration-500 ease-out"></div>
                  </button>

                  {/* Submit Error Message */}
                  {errors.submit && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#EA4335]/15 border border-[#EA4335]/40 text-[#EA4335] px-5 py-4 rounded-xl mt-3 flex items-center gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#EA4335]/20 flex items-center justify-center">
                        ✕
                      </div>
                      <span>{errors.submit}</span>
                    </motion.div>
                  )}

                  {/* Success Message */}
                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#34A853]/15 border border-[#34A853]/40 text-[#34A853] px-5 py-4 rounded-xl mt-3 flex items-center gap-3"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#34A853]/20 flex items-center justify-center">
                        ✓
                      </div>
                      <span>
                        Thank you! Your message has been sent successfully.
                      </span>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
