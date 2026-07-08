import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import AICooSection from "@/components/AICooSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation Header */}
      <Navbar />
      
      {/* Main Sections */}
      <main className="flex-grow">
        {/* Hero Section */}
        <Hero />
        
        {/* Features Section */}
        <Features />
        
        {/* Real-time AI COO coordination dashboard section */}
        <AICooSection />
      </main>
      
      {/* Footer Section */}
      <Footer />
    </div>
  );
}
