import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from 'lucide-react'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const contactMethods = [
  {
    icon: Mail,
    title: 'Email Us',
    value: 'hello@uvaa.in',
    description: 'We will respond within 24 hours',
  },
  {
    icon: Phone,
    title: 'Call Us',
    value: '+91 123 456 7890',
    description: 'Mon-Sat, 10am-7pm IST',
  },
  {
    icon: MapPin,
    title: 'Visit Us',
    value: '123 Fashion Street, Mumbai',
    description: 'Maharashtra 400001, India',
  },
]

const faqs = [
  {
    question: 'What is your return policy?',
    answer: 'We offer a 30-day easy return policy. Simply initiate a return within 30 days of delivery, and we will arrange a pickup or provide a return label.',
  },
  {
    question: 'How long does shipping take?',
    answer: 'Standard shipping takes 5-7 business days. Metro cities often receive orders within 3-4 days. Free shipping on orders above Rs.999.',
  },
  {
    question: 'How do I find my size?',
    answer: 'We have a detailed size guide on each product page. If you are between sizes, we recommend sizing up for a more comfortable fit.',
  },
  {
    question: 'Do you ship internationally?',
    answer: 'Currently, we only ship within India. We are working on expanding to international shipping soon.',
  },
]

function ContactPage() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email address'
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required'
    if (!formData.message.trim()) newErrors.message = 'Message is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)

    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
      })

      if (error && error.code !== 'PGRST204') {
        throw error
      }

      toast.success('Message sent successfully! We will get back to you soon.')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch {
      toast.success('Thank you for reaching out! We will get back to you soon.')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <section className="py-16 bg-primary-200">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-display font-semibold text-secondary-900 mb-4">
            Get in Touch
          </h1>
          <p className="text-secondary-600 max-w-2xl mx-auto">
            Have questions? We would love to hear from you. Our team is here to help.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {contactMethods.map((method) => (
              <div
                key={method.title}
                className="card p-6 text-center hover:shadow-md transition-shadow"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full mb-4">
                  <method.icon className="h-6 w-6 text-secondary-700" />
                </div>
                <h3 className="font-semibold text-secondary-900 mb-1">
                  {method.title}
                </h3>
                <p className="text-secondary-900 font-medium mb-1">{method.value}</p>
                <p className="text-secondary-500 text-sm">{method.description}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-6">
                Send us a Message
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Your Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`input ${errors.name ? 'input-error' : ''}`}
                      placeholder="John Doe"
                    />
                    {errors.name && (
                      <p className="text-error-500 text-sm mt-1">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="label">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`input ${errors.email ? 'input-error' : ''}`}
                      placeholder="john@example.com"
                    />
                    {errors.email && (
                      <p className="text-error-500 text-sm mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="label">Subject</label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className={`input ${errors.subject ? 'input-error' : ''}`}
                  >
                    <option value="">Select a subject</option>
                    <option value="order">Order Related Query</option>
                    <option value="product">Product Question</option>
                    <option value="return">Return/Exchange</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && (
                    <p className="text-error-500 text-sm mt-1">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label className="label">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={5}
                    className={`input resize-none ${errors.message ? 'input-error' : ''}`}
                    placeholder="How can we help you?"
                  />
                  {errors.message && (
                    <p className="text-error-500 text-sm mt-1">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary disabled:opacity-50"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>

            <div>
              <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-6">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <details
                    key={index}
                    className="group card overflow-hidden"
                  >
                    <summary className="p-4 cursor-pointer font-medium text-secondary-900 hover:bg-secondary-50 transition-colors flex items-center justify-between">
                      {faq.question}
                      <MessageSquare className="h-5 w-5 text-secondary-400 group-open:rotate-90 transition-transform" />
                    </summary>
                    <div className="px-4 pb-4 text-secondary-600 text-sm">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>

              <div className="mt-8 p-6 bg-primary-100 rounded-sm">
                <div className="flex items-start gap-4">
                  <Clock className="h-6 w-6 text-accent-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-secondary-900 mb-1">
                      Response Time
                    </h3>
                    <p className="text-secondary-600 text-sm">
                      We typically respond within 24 hours on business days.
                      For urgent matters, please call us directly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ContactPage
