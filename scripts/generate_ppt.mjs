import PptxGenJS from "pptxgenjs";

// Initialize PPTX
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';

// Branding
pptx.defineSlideMaster({
  title: 'MASTER_SLIDE',
  background: { color: 'F4f4f9' },
  objects: [
    { rect: { x: 0, y: 0, w: '100%', h: 0.5, fill: { color: '20232A' } } },
    { rect: { x: 0, y: 5.125, w: '100%', h: 0.5, fill: { color: '20232A' } } },
    { text: { text: 'Smart City Connect - TN Transport Directorate', options: { x: 0.5, y: 5.2, w: 5, h: 0.3, color: 'FFFFFF', fontSize: 10 } } }
  ]
});

// Title Slide
const slide1 = pptx.addSlide();
slide1.background = { color: '1A1A2E' };
slide1.addText('Smart City Connect', { x: 1, y: 2, w: 8, h: 1, fontSize: 44, bold: true, color: '00D2D3', align: 'center' });
slide1.addText('Next-Generation Multi-Modal Transit & Intelligence Network', { x: 1, y: 3, w: 8, h: 0.5, fontSize: 18, color: 'FFFFFF', align: 'center' });
slide1.addNotes('Good morning/afternoon, everyone. Welcome to the presentation of Smart City Connect—our vision for the future of multi-modal automated transit systems and intelligent city analytics.');

// Slide 2
const slide2 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide2.addText('The Challenge with Urban Transit', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide2.addText([
  { text: 'Fragmented Systems: Passengers use scattered applications for different modes of transport (Bus, EV, Airline).', options: { bullet: true } },
  { text: 'Data Silos: City planners lack unified, real-time analytics to improve traffic routing and scheduling.', options: { bullet: true } },
  { text: 'Outdated User Experiences: Existing public sector apps have clunky, non-responsive, and unappealing interfaces.', options: { bullet: true } },
  { text: 'Static Gateways: Payment integration and verification logic are often rigid, lacking seamless digital transitions.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide2.addNotes('Today’s urban environment requires immense synchronization. Unfortunately, current infrastructures operate in silos. Passengers juggle apps, and administrators lack clear dashboards.');

// Slide 3
const slide3 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide3.addText('Our Solution: Smart City Connect', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide3.addText([
  { text: 'Centralized Hub: A singular platform connecting Bus, Auto, and Airline data.', options: { bullet: true } },
  { text: 'Premium VisionOS UI: Built with an advanced glassmorphism design system to provide an immersive, fluid user experience.', options: { bullet: true } },
  { text: 'Real-Time Passenger Tracking: Live seat availability, multi-route mapping, and live traffic volume statistics.', options: { bullet: true } },
  { text: 'Authentic Booking Engine: A full-service matrix with realistic integrated payments.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide3.addNotes('Smart City Connect solves this by bringing every transit layer into one central hub. From booking a ticket to performing high-level data analysis on passenger load.');

// Slide 4
const slide4 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide4.addText('Feature 1: Global Analytics Matrix', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide4.addText([
  { text: 'Passenger Analytics: Track demographic distribution, payment preferences, and top routes.', options: { bullet: true } },
  { text: 'Automotive Analytics: Monitor 24-hour traffic volume, congestion hotspots, and EV adoption rates in real-time.', options: { bullet: true } },
  { text: 'Airline Analytics: Analyze global airspace, terminal passenger volume, and active gate utilization.', options: { bullet: true } },
  { text: 'Interactive Recharts data visualizations over dynamic Bento Grid frames.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide4.addNotes('Data is the backbone of a smart city. We’ve implemented three distinct analytical branches. Our dashboards don’t just show numbers; they visualize real-time trends.');

// Slide 5
const slide5 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide5.addText('Feature 2: Realistic Payment Gateway', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide5.addText([
  { text: 'Interactive Seat Selection: Visual layout to select and lock payload slots for transport.', options: { bullet: true } },
  { text: 'Multiple Payment Streams:', options: { bullet: true } },
  { text: '  - Dynamic QR Code scanning simulation mimicking UPI networks.', options: { bullet: false } },
  { text: '  - Credit/Debit card processor with live validation for numbers, expiry, and CVVs.', options: { bullet: false } },
  { text: 'Smooth End-to-End Flow: From seat locking to processing animation and secure transaction ID generation.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide5.addNotes('To ensure our software mirrors a production-level tool, we built a highly realistic booking engine. Users can secure specific seats on routes, then pay using a simulated QR or card interface.');

// Slide 6
const slide6 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide6.addText('Feature 3: Modern UX Innovations', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide6.addText([
  { text: 'Sun & Night Mode: A beautifully animated ecosystem toggle shifting between light and dark themes.', options: { bullet: true } },
  { text: 'Interactive Authenticator: An innovative OAuth Google Sign-in popup simulation requiring explicit user clicks.', options: { bullet: true } },
  { text: 'Bento Grid Architecture: Clean, modular, widget-like data representation improving cognitive load efficiency.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide6.addNotes('We didn\'t compromise on aesthetics. The UI utilizes a premium glassmorphic Bento Grid design, respects user preferences with Sun/Night modes, and handles authentication cleanly.');

// Slide 7
const slide7 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide7.addText('Technology Stack', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide7.addText([
  { text: 'Frontend Framework: React 18 with TypeScript & Vite.', options: { bullet: true } },
  { text: 'Styling Engine: Tailwind CSS combined with custom Glassmorphism/Aurora variables.', options: { bullet: true } },
  { text: 'Animations: Framer Motion for spring physics and layout-aware transitions.', options: { bullet: true } },
  { text: 'Data Visualization: Recharts for scalable SVG-based charts.', options: { bullet: true } },
  { text: 'Icons & UI Toolkit: Lucide-React and Shadcn UI patterns.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide7.addNotes('Under the hood, we are running a powerful Vite-driven React front-end optimized for speed. Tailwind handles our complex glowing gradients and blur logic.');

// Slide 8
const slide8 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide8.addText('Future Roadmap', { x: 0.5, y: 0.8, w: 8, h: 0.5, fontSize: 24, bold: true, color: '1A1A2E' });
slide8.addText([
  { text: 'Backend API Integration: Connect to live external transit APIs (IRCTC, Live Aviation data).', options: { bullet: true } },
  { text: 'AI Forecasting: Integration with Python/R to dynamically predict traffic congestion.', options: { bullet: true } },
  { text: 'Mobile Native Deployment: Wrapping the PWA into a React Native framework for iOS and Android deployment.', options: { bullet: true } }
], { x: 0.5, y: 1.5, w: 8.5, h: 3, fontSize: 16, color: '333333' });
slide8.addNotes('While currently a highly-functional simulation, our next phase includes directly connecting to real-world APIs and implementing AI to automatically reroute traffic.');

// Slide 9
const slide9 = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
slide9.background = { color: '1A1A2E' };
slide9.addText('Thank You', { x: 1, y: 2, w: 8, h: 1, fontSize: 44, bold: true, color: '00D2D3', align: 'center' });
slide9.addText('Shaping the Future of Intelligent Transport', { x: 1, y: 3, w: 8, h: 0.5, fontSize: 18, color: 'FFFFFF', align: 'center' });
slide9.addNotes('Smart City Connect represents what happens when deep logic meets beautiful design. Thank you very much for listening, and we\'d love to take your questions or jump into a live demo.');

// Save the Presentation
pptx.writeFile({ fileName: 'Smart_City_Connect_Presentation.pptx' })
  .then(fileName => {
      console.log(`Presentation saved successfully: ${fileName}`);
  })
  .catch(err => {
      console.error('Error generating presentation:', err);
  });
