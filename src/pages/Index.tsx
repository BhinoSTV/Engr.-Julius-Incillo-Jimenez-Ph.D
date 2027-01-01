
import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import CVViewer from '../components/CVViewer';
import ResearchLaboratorySection from '../components/ResearchLaboratorySection';
import PublicationsSection from '../components/PublicationsSection';
import AwardsSection from '../components/AwardsSection';
import ContactSection from '../components/ContactSection';
import SiteBackground from '../components/SiteBackground';
import VisitorCount from '../components/VisitorCount';

const Index = () => {
  return (
    <div className="min-h-screen">
      <SiteBackground />
      <Header />
      <HeroSection />
      
      {/* About Section */}
      <section id="about" className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6 sm:mb-8 text-white">About Me</h2>
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div className="text-left space-y-4 order-2 md:order-1 bg-slate-950/55 backdrop-blur-sm rounded-lg p-5 sm:p-6 border border-white/10">
                <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
                  I am Julius Incillo Jimenez, PhD, a Professional Agricultural and Biosystems Engineer 
                  (Lic.#8633) and Faculty Researcher specializing in Remote Sensing and Geographic 
                  Information Systems. Holds doctorate degrees from the Asian 
                  Institute of Technology, Thailand, and the Indian Institute of Technology, Roorkee, India.
                </p>
                <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
                  As Center Head of the Geospatial Data Science and Technology Center (GeoSpaDa Hub) 
                  and RS&GIS Specialist at AIT-RRC.AP, I focus on developing innovative solutions 
                  for water resources management, climate change adaptation, and sustainable 
                  agricultural practices through cutting-edge geospatial technologies.
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-800 to-green-700 rounded-lg p-6 sm:p-8 text-white order-1 md:order-2">
                <h3 className="text-xl sm:text-2xl font-bold mb-4">Research Focus</h3>
                <ul className="space-y-2 text-sm sm:text-base">
                  <li>• Integrated Water Resources Management (IWRM)</li>
                  <li>• Groundwater recharge modeling and sustainability</li>
                  <li>• Climate change impact assessment</li>
                  <li>• Remote sensing applications for agriculture</li>
                  <li>• Geospatial data science and web-based tools</li>
                  <li>• Flood risk assessment and disaster resilience</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <ResearchLaboratorySection />
      <CVViewer />
      <PublicationsSection />
      <AwardsSection />
      <ContactSection />
      
      {/* Footer */}
      <footer className="bg-muted py-6 sm:py-8 border-t">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm sm:text-base text-muted-foreground">
            © 2024 Julius Incillo Jimenez, PhD. All rights reserved. | Professional Agricultural and Biosystems Engineer | Faculty Researcher
          </p>
          <VisitorCount />
          <Link to="/games" className="mt-2 inline-block text-sm sm:text-base text-foreground underline">
            Games
          </Link>
          <VisitorCount />
        </div>
      </footer>
    </div>
  );
};

export default Index;
