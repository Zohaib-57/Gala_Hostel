"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { SiteFooter } from "@/components/home/site-footer";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    // Simulate inquiry submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      toast.success("Your message has been sent successfully!");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {/* Hero Header */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-[#1a1a1a] to-[#121212] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 border border-emerald-500/20 mb-4">
            Get In Touch
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-white">
            Contact Gala Hotel
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-gray-400 sm:text-lg">
            Have questions about room availability, reservations, or special corporate bookings?
            Our hospitality team is at your service 24/7.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Left Column: Contact Cards */}
          <div className="space-y-6 lg:col-span-1">
            <h2 className="text-2xl font-bold text-white mb-6">Contact Information</h2>

            <Card className="bg-[#1a1a1a] border-white/10 text-white">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400 border border-emerald-500/20">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Our Location</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Saddar Road & Mall Road,
                  </p>
                  <p className="text-sm text-gray-400">
                    Peshawar, Khyber Pakhtunkhwa, 25000
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#1a1a1a] border-white/10 text-white">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400 border border-emerald-500/20">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Phone Support</h3>
                  <p className="mt-1 text-sm text-gray-400">+92 (340) 095-8353</p>
                  <p className="text-sm text-gray-400">+92 (91) 527-0100</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#1a1a1a] border-white/10 text-white">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400 border border-emerald-500/20">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Email Inquiries</h3>
                  <p className="mt-1 text-sm text-gray-400">reservations@galahotel.com</p>
                  <p className="text-sm text-gray-400">info@galahotel.com</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#1a1a1a] border-white/10 text-white">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400 border border-emerald-500/20">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Front Desk Hours</h3>
                  <p className="mt-1 text-sm text-gray-400">Open 24 Hours / 7 Days a Week</p>
                  <p className="text-sm text-gray-400">Check-in: 2:00 PM | Check-out: 11:00 AM</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-2">
            <Card className="bg-[#1a1a1a] border-white/10 text-white p-8">
              {submitted ? (
                <div className="py-16 text-center">
                  <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400 mb-4" />
                  <h3 className="text-2xl font-bold text-white">Thank You For Your Message!</h3>
                  <p className="mt-2 text-gray-400 max-w-md mx-auto">
                    We have received your inquiry. Our front desk manager will get back to you within 24 hours.
                  </p>
                  <Button
                    className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: "",
                        email: "",
                        phone: "",
                        subject: "General Inquiry",
                        message: "",
                      });
                    }}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Send Us a Message</h2>
                    <p className="text-sm text-gray-400 mt-1">
                      Fill out the form below and we will get back to you promptly.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Your Name <span className="text-red-400">*</span>
                      </label>
                      <Input
                        type="text"
                        placeholder="e.g. Ali Khan"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="bg-[#242424] border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Email Address <span className="text-red-400">*</span>
                      </label>
                      <Input
                        type="email"
                        placeholder="ali@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="bg-[#242424] border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Phone Number
                      </label>
                      <Input
                        type="tel"
                        placeholder="+92 300 1234567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="bg-[#242424] border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Inquiry Subject
                      </label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full h-10 px-3 rounded-md bg-[#242424] border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Room Reservation">Room Reservation Support</option>
                        <option value="Corporate / Event">Corporate Event / Hall Booking</option>
                        <option value="Airport Shuttle">Airport Pickup & Transport</option>
                        <option value="Feedback">Guest Feedback</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Your Message <span className="text-red-400">*</span>
                    </label>
                    <Textarea
                      rows={5}
                      placeholder="Please let us know how we can assist you..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      className="bg-[#242424] border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-emerald-500"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      "Sending Message..."
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Send Message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </Card>

            {/* Embedded Map Section */}
            <div className="mt-8 rounded-xl overflow-hidden border border-white/10 h-72">
              <iframe
                title="Gala Hotel Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d105943.51864147775!2d71.4589254!3d34.0049457!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38d917290f19661f%3A0x6b97db0e2a3962b8!2sSaddar%2C%20Peshawar%2C%20Khyber%20Pakhtunkhwa%2C%20Pakistan!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
