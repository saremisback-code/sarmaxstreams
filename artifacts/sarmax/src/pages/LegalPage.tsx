import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import sarmaxLogo from '@/assets/sarmax-logo.png';

interface LegalPageProps {
  type: 'terms' | 'privacy' | 'dmca';
}

const content = {
  terms: {
    title: 'Terms of Service',
    sections: [
      { heading: 'Acceptance of Terms', body: 'By using SARMAX, you agree to these Terms of Service. If you do not agree, please do not use the service.' },
      { heading: 'Service Description', body: 'SARMAX is a search engine that indexes publicly available media links from third-party websites. We do not host, store, upload, or transmit any video or audio content.' },
      { heading: 'User Responsibilities', body: 'Users are solely responsible for their use of the service. You agree not to use SARMAX for any unlawful purposes or to access content you are not authorized to view.' },
      { heading: 'Disclaimer of Warranties', body: 'SARMAX is provided "as is" without warranty of any kind. We do not guarantee the availability, accuracy, or legality of any third-party content accessible through our service.' },
      { heading: 'Limitation of Liability', body: 'SARMAX shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service or inability to access any content.' },
      { heading: 'Third-Party Content', body: 'All media content is provided by third-party sources. SARMAX has no control over such content and bears no responsibility for it.' },
      { heading: 'Changes to Terms', body: 'We reserve the right to modify these terms at any time. Continued use of SARMAX after changes constitutes acceptance of the new terms.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      { heading: 'Information We Collect', body: 'SARMAX does not require account registration and does not collect personal information. We may collect anonymous usage statistics to improve the service.' },
      { heading: 'Cookies', body: 'We may use minimal cookies for functional purposes such as remembering your preferences. No personal data is stored in these cookies.' },
      { heading: 'Third-Party Services', body: 'Our service uses third-party APIs including TMDB and YouTube. Their respective privacy policies apply when you interact with their content.' },
      { heading: 'Data Security', body: 'We implement appropriate technical measures to protect any data we handle, though no internet transmission is 100% secure.' },
      { heading: 'Children\'s Privacy', body: 'SARMAX is not intended for children under 13. We do not knowingly collect information from children.' },
      { heading: 'Changes', body: 'We may update this privacy policy from time to time. We will notify users of significant changes by updating the date at the top of this page.' },
    ],
  },
  dmca: {
    title: 'DMCA Policy',
    sections: [
      { heading: 'Notice of Copyright Infringement', body: 'SARMAX respects intellectual property rights. If you believe any content accessible through our service infringes your copyright, please submit a DMCA notice.' },
      { heading: 'How We Operate', body: 'SARMAX is a search engine that indexes publicly available links to media content hosted on third-party servers. We do not host, upload, or store any copyrighted content.' },
      { heading: 'Submitting a DMCA Notice', body: 'To submit a valid DMCA takedown notice, please include: (1) identification of the copyrighted work, (2) identification of the infringing material and its location, (3) your contact information, (4) a statement of good faith belief, (5) a statement of accuracy, and (6) your signature.' },
      { heading: 'Response to Notices', body: 'Upon receipt of a valid DMCA notice, we will promptly remove or disable access to the allegedly infringing content. We will also notify the alleged infringer.' },
      { heading: 'Counter-Notices', body: 'If you believe your content was removed in error, you may submit a counter-notice with the required information under 17 U.S.C. § 512(g).' },
      { heading: 'Repeat Infringers', body: 'SARMAX will terminate access for users who are determined to be repeat infringers of copyright.' },
    ],
  },
};

export default function LegalPage({ type }: LegalPageProps) {
  const page = content[type];
  return (
    <div className="min-h-screen bg-background">
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50 px-6 py-3 border-b border-border/30">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={sarmaxLogo} alt="Sarmax" className="h-7 w-7" />
            <span className="font-display font-bold text-foreground">SARMAX</span>
          </Link>
        </div>
      </nav>
      <div className="pt-24 pb-16 px-6 max-w-4xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h1 className="font-display font-black text-4xl md:text-5xl text-foreground mb-10">{page.title}</h1>
        <div className="prose prose-invert max-w-none">
          {page.sections.map(section => (
            <div key={section.heading} className="mb-8">
              <h2 className="font-display font-bold text-xl text-foreground mb-3">{section.heading}</h2>
              <p className="text-muted-foreground leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
