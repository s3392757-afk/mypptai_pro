import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Terms = () => {
  const { settings } = useSiteSettings();
  
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-3xl">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">
            Terms of Service
          </h1>
          <p className="text-muted-foreground mb-8">
            Last updated: December 20, 2024
          </p>

          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using {settings.app_name} ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">2. Description of Service</h2>
              <p className="text-muted-foreground leading-relaxed">
                {settings.app_name} is an AI-powered presentation creation platform that enables users to generate, edit, and export professional presentations. The Service includes web-based tools, AI generation capabilities, and various export options.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">3. User Accounts</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>You must provide accurate information when creating an account</li>
                <li>You are responsible for maintaining the security of your account</li>
                <li>You must be at least 13 years old to use the Service</li>
                <li>One person may not maintain multiple free accounts</li>
                <li>You are responsible for all activity under your account</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">4. Subscription and Payments</h2>
              <h3 className="font-semibold text-lg mb-2">Free Plan</h3>
              <p className="text-muted-foreground mb-4">
                The free plan includes limited monthly credits for presentation generation.
              </p>
              
              <h3 className="font-semibold text-lg mb-2">Paid Plans</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Subscriptions are billed monthly or annually in advance</li>
                <li>Prices are subject to change with 30 days notice</li>
                <li>Refunds are available within 14 days of initial purchase</li>
                <li>Credits do not roll over between billing periods</li>
                <li>Cancellation takes effect at the end of the billing period</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">5. Acceptable Use</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You agree not to use the Service to:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Generate illegal, harmful, or offensive content</li>
                <li>Infringe on intellectual property rights</li>
                <li>Spread misinformation or deceptive content</li>
                <li>Attempt to bypass usage limits or security measures</li>
                <li>Resell or redistribute the Service without authorization</li>
                <li>Interfere with the operation of the Service</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">6. Intellectual Property</h2>
              <h3 className="font-semibold text-lg mb-2">Your Content</h3>
              <p className="text-muted-foreground mb-4">
                You retain ownership of the content you create using {settings.app_name}. By using the Service, you grant us a limited license to process your content for the purpose of providing the Service.
              </p>
              
              <h3 className="font-semibold text-lg mb-2">Our Content</h3>
              <p className="text-muted-foreground">
                The {settings.app_name} platform, including its design, features, and underlying technology, is owned by {settings.app_name} Inc. and protected by intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">7. AI-Generated Content</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>AI-generated content may not always be accurate or complete</li>
                <li>You are responsible for reviewing and verifying generated content</li>
                <li>We do not guarantee the originality of AI-generated text</li>
                <li>You should not rely solely on AI for critical or professional content</li>
              </ul>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                {settings.app_name} is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the Service. Our total liability is limited to the amount you paid for the Service in the past 12 months.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">9. Termination</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may suspend or terminate your account for violation of these terms. You may delete your account at any time. Upon termination, your right to use the Service ceases, and we may delete your data after a reasonable retention period.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">10. Changes to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may modify these Terms at any time. Significant changes will be communicated via email or through the Service. Continued use of the Service after changes constitutes acceptance of the new terms.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">11. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These Terms are governed by the laws of the State of California, USA. Any disputes shall be resolved in the courts of San Francisco County, California.
              </p>
            </section>

            <section>
              <h2 className="font-display text-2xl font-semibold mb-4">12. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                For questions about these Terms, please contact us at:
              </p>
              <p className="text-muted-foreground mt-2">
                Email: {settings.support_email}<br />
                Address: {settings.app_name} Inc., San Francisco, CA
              </p>
            </section>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Terms;
