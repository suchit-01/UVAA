import { Link } from 'react-router-dom'
import { Heart, Users, Leaf, Award } from 'lucide-react'

const values = [
  {
    icon: Heart,
    title: 'Comfort First',
    description: 'We prioritize your comfort in every design, using only the softest fabrics that feel like a second skin.',
  },
  {
    icon: Users,
    title: 'Inclusive Design',
    description: 'Our range of sizes and styles ensures every woman can find something that makes her feel confident.',
  },
  {
    icon: Leaf,
    title: 'Sustainability',
    description: 'We are committed to sustainable practices and ethically sourced materials.',
  },
  {
    icon: Award,
    title: 'Quality Assured',
    description: 'Each product undergoes rigorous quality checks to ensure it meets our high standards.',
  },
]

const timeline = [
  {
    year: '2020',
    title: 'The Beginning',
    description: 'UVAA was founded with a vision to revolutionize women\'s innerwear and loungewear in India.',
  },
  {
    year: '2021',
    title: 'Expanding Horizons',
    description: 'Launched our sleepwear collection and expanded to major cities across India.',
  },
  {
    year: '2022',
    title: 'Sustainable Focus',
    description: 'Transitioned to sustainable packaging and introduced organic cotton collections.',
  },
  {
    year: '2023',
    title: 'Pan India Presence',
    description: 'Reached customers in every state of India with free shipping nationwide.',
  },
  {
    year: '2024',
    title: 'Growing Together',
    description: 'Expanded our essentials line and partnered with local artisans for exclusive designs.',
  },
]

function AboutPage() {
  return (
    <div className="min-h-screen">
      <section className="relative py-24 bg-primary-200">
        <div className="container-custom text-center">
          <h1 className="text-4xl sm:text-5xl font-display font-semibold text-secondary-900 mb-6">
            Our Story
          </h1>
          <p className="text-secondary-600 max-w-2xl mx-auto text-lg">
            UVAA was born from a simple belief: every woman deserves innerwear and
            loungewear that makes her feel as beautiful as she looks.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-6">
                Why UVAA Exists
              </h2>
              <p className="text-secondary-600 leading-relaxed mb-6">
                We started UVAA because we were tired of compromising. Tired of comfortable
                but ugly. Tired of beautiful but uncomfortable. Tired of cheap that fell apart
                after a few washes.
              </p>
              <p className="text-secondary-600 leading-relaxed mb-6">
                We believed that every woman deserves innerwear that is both comfortable
                and beautiful. Loungewear that she does not want to hide. Sleepwear that
                makes her feel special.
              </p>
              <p className="text-secondary-600 leading-relaxed">
                That is why we created UVAA - a brand that puts your comfort first, without
                compromising on style or quality. Every piece is designed with you in mind,
                crafted from premium fabrics that will make you wonder how you ever lived
                without them.
              </p>
            </div>
            <div className="aspect-[4/3] rounded-sm overflow-hidden">
              <img
                src="https://images.pexels.com/photos/6311395/pexels-photo-6311395.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="UVAA team at work"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-secondary-900">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-semibold text-white mb-4">
              Our Values
            </h2>
            <p className="text-secondary-300 max-w-2xl mx-auto">
              These core values guide everything we do at UVAA
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div key={value.title} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary-800 rounded-full mb-4">
                  <value.icon className="h-8 w-8 text-accent-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {value.title}
                </h3>
                <p className="text-secondary-300 text-sm">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-4">
              Our Journey
            </h2>
            <p className="text-secondary-600 max-w-2xl mx-auto">
              From a small startup to a brand loved by women across India
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {timeline.map((item) => (
              <div key={item.year} className="relative pl-8 pb-12 last:pb-0">
                <div className="absolute left-0 top-0 bottom-0 w-px bg-secondary-200" />
                <div className="absolute left-0 top-0 w-8 h-8 -ml-4 bg-accent-500 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full" />
                </div>
                <div className="pl-4">
                  <span className="text-sm font-medium text-accent-500">
                    {item.year}
                  </span>
                  <h3 className="text-xl font-semibold text-secondary-900 mt-1 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-secondary-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary-100">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 grid grid-cols-2 gap-4">
              <div className="aspect-[3/4] rounded-sm overflow-hidden">
                <img
                  src="https://images.pexels.com/photos/6934728/pexels-photo-6934728.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="UVAA products"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] rounded-sm overflow-hidden">
                <img
                  src="https://images.pexels.com/photos/6945702/pexels-photo-6945702.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="UVAA products"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-6">
                Join the UVAA Family
              </h2>
              <p className="text-secondary-600 leading-relaxed mb-6">
                We are more than just a brand - we are a community of women who
                believe that comfort and style should go hand in hand. When you
                choose UVAA, you are choosing quality, sustainability, and
                designs that celebrate you.
              </p>
              <p className="text-secondary-600 leading-relaxed mb-8">
                Whether you are lounging at home, getting ready for bed, or
                looking for everyday essentials, UVAA has got you covered.
                Literally.
              </p>
              <Link to="/shop" className="btn-primary">
                Explore Our Collection
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
