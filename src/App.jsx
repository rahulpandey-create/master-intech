import { useEffect, useState, useRef } from "react";
import Lenis from "lenis";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import logo from "./assets/logomaster.svg";
import Home from "./pages/Home";
import Services from "./pages/Services";
import StartupOffer from "./pages/StartupOffer";
import ThankYou from "./pages/Thankyou";
import ContactUs from "./pages/ContactUs";
import PageTransition from "./components/home/PageTransition";
import DesignNav from "./components/home/designNav.jsx";
import Footer from "./components/home/Footer.jsx";
import ScrollToTop from "./components/ScrollToTop";
import ContactUsFigma from "./pages/LandingPage/LandingPage.jsx";
import NotFound from "./pages/NotFound";
import arrowtopp from "./assets/arrowtopp.svg";
import support from "./assets/support.svg";
import AIIntelligentAutomation from "./pages/services/AIIntelligentAutomation";
import CustomPortalDevelopment from "./pages/services/CustomPortalDevelopment";
import WebApplicationDevelopment from "./pages/services/WebApplicationDevelopment";
import UIUXProductDesign from "./pages/services/UIUXProductDesign";
import DigitalMarketing from "./pages/services/DigitalMarketing";
import CyberSecurity from "./pages/services/CyberSecurity.jsx";
import Portfolio from "./pages/Portfolio";
import SEO from "./components/SEO";
import AdminLogin from "./admin/AdminLogin";
import AdminGuard from "./admin/AdminGuard";
import AdminLayout from "./admin/AdminLayout";
import BlogList from "./admin/BlogList";
import BlogEditor from "./admin/BlogEditor";
import MediaLibrary from "./admin/MediaLibrary";
import BlogIndex from "./pages/Blogs/BlogIndex";
import BlogArticle from "./pages/Blogs/BlogArticle";

const MASTER_INTECH_WHATSAPP_MESSAGE =
  "Hi Master Intech Solutions, I’d like to get in touch with your team I have a question regarding your services and would like to discuss it further. Can we connect on WhatsApp?";

const WHATSAPP_LINK = `https://wa.me/919878263393?text=${encodeURIComponent(
  MASTER_INTECH_WHATSAPP_MESSAGE
)}`;

const LANDING_PAGE_ROUTE = "/explore";
const THANK_YOU_PAGE_ROUTE = "/thank-you";

function RouteChrome({
  children,
  showBackToTop,
  onScrollToTop,
  showPopup,
  setShowPopup,
  onPopupWhatsAppClick,
  logo,
  support,
  isAdminPath,
}) {
  const location = useLocation();

  const isLandingPage =
    location.pathname === LANDING_PAGE_ROUTE;

  const isThankYouPage =
    location.pathname.replace(/\/+$/, "") === THANK_YOU_PAGE_ROUTE;

  // Close the popup if the visitor is on the landing page, thank-you page, or admin panel
  useEffect(() => {
    if ((isLandingPage || isThankYouPage || isAdminPath) && showPopup) {
      setShowPopup(false);
    }
  }, [
    isLandingPage,
    isThankYouPage,
    isAdminPath,
    showPopup,
    setShowPopup,
  ]);

  // Open the popup 12 seconds after the visitor is on any public page
  // other than the landing page. Opens only once per visit.
  const popupSeen = useRef(false);

  useEffect(() => {
    if (isLandingPage || isThankYouPage || isAdminPath || popupSeen.current) return;

    const timer = setTimeout(() => {
      popupSeen.current = true;
      setShowPopup(true);
    }, 12000);

    return () => clearTimeout(timer);
  }, [isLandingPage, isThankYouPage, isAdminPath, setShowPopup]);

  return (
    <>
      {!isLandingPage && !isAdminPath && <DesignNav />}

      {isAdminPath ? (
        children
      ) : (
        <PageTransition>
          {children}
        </PageTransition>
      )}

      {!isLandingPage && !isAdminPath && <Footer />}

      {!isLandingPage && !isAdminPath && (
        <button
          onClick={onScrollToTop}
          className={`back-to-top-btn ${showBackToTop ? "visible" : ""
            }`}
          aria-label="Back to top"
        >
          <img
            src={arrowtopp}
            alt=""
          />
        </button>
      )}

      {!isLandingPage && !isAdminPath && showPopup && (
        <div className="contact-popup-overlay active">
          <div className="contact-popup-box">

            <button
              className="popup-close-btn"
              onClick={() => setShowPopup(false)}
              aria-label="Close"
            >
              ×
            </button>

            <img
              src={logo}
              alt=""
            />

            <h3>
              Let&apos;s Build Something Great
            </h3>

            <p>
              Tell us about your project, and our team
              will help you find the right solution.
            </p>

            <button
              className="popup-cta-btn"
              onClick={onPopupWhatsAppClick}
            >
              Chat With Our Experts

              <span className="support-img">
                <img
                  src={support}
                  alt=""
                />
              </span>
            </button>

          </div>
        </div>
      )}
    </>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");

  const [showBackToTop, setShowBackToTop] = useState(false);
  const lenisRef = useRef(null);

  useEffect(() => {
    if (isAdminPath) {
      setShowBackToTop(false);
      return undefined;
    }

    // ==========================================
    // 1. LENIS SMOOTH SCROLL
    // ==========================================

   const lenis = new Lenis({
      duration: 1.4,
      smoothWheel: true,
      syncTouch: true,
      prevent: (node) => Boolean(node.closest?.(".ti-widget-lightbox")),
    });

    lenisRef.current = lenis;
    window.lenis = lenis;

    let animationFrame;

    function raf(time) {
      lenis.raf(time);
      animationFrame = requestAnimationFrame(raf);
    }

    animationFrame = requestAnimationFrame(raf);

    // ==========================================
    // 2. SCROLL LISTENER (UPDATED FOR LENIS)
    // ==========================================

    const handleScroll = (e) => {
      setShowBackToTop(e.scroll > 400);
    };

    lenis.on("scroll", handleScroll);

    // ==========================================
    // 3. CONTENT PROTECTION
    // ==========================================

    const isFormField = (target) => {
      if (!target) return false;

      const tagName = target.tagName?.toLowerCase();

      return (
        tagName === "input" ||
        tagName === "textarea" ||
        target.isContentEditable
      );
    };

    const handleContextMenu = (e) => {
      if (!isFormField(e.target)) {
        e.preventDefault();
      }
    };

    const handleClipboard = (e) => {
      if (!isFormField(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleClipboard);
    document.addEventListener("paste", handleClipboard);
    document.addEventListener("cut", handleClipboard);

    // ==========================================
    // 4. CLEANUP
    // ==========================================

    return () => {
      lenis.off("scroll", handleScroll);

      document.removeEventListener(
        "contextmenu",
        handleContextMenu
      );

      document.removeEventListener(
        "copy",
        handleClipboard
      );

      document.removeEventListener(
        "paste",
        handleClipboard
      );

      document.removeEventListener(
        "cut",
        handleClipboard
      );

      cancelAnimationFrame(animationFrame);
      if (window.lenis === lenis) {
        delete window.lenis;
      }
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdminPath]);

  // ==========================================
  // SCROLL TO TOP HANDLER
  // ==========================================

  const handleScrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, {
        // 1. CONTROL SCROLL SPEED.
        duration: 3.5,

        // 2. CONTROL TOP ANIMATION (SLOW EASE-OUT):
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    }
  };

  // ==========================================
  // WHATSAPP CONTACT US POPUP
  // (the 12-second open timer now lives in RouteChrome)
  // ==========================================

  const [showPopup, setShowPopup] = useState(false);

  const handlePopupWhatsAppClick = () => {
    setShowPopup(false);

    // Directly open WhatsApp instead of searching
    // for another WhatsApp button in the DOM.
    window.open(
      WHATSAPP_LINK,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <>
      <ScrollToTop />
      <SEO />

      <RouteChrome
        showBackToTop={showBackToTop}
        onScrollToTop={handleScrollToTop}
        showPopup={showPopup}
        setShowPopup={setShowPopup}
        onPopupWhatsAppClick={handlePopupWhatsAppClick}
        logo={logo}
        support={support}
        isAdminPath={isAdminPath}
      >
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminGuard />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/blogs" replace />} />
              <Route path="blogs" element={<BlogList />} />
              <Route path="blogs/new" element={<BlogEditor />} />
              <Route path="blogs/:id" element={<BlogEditor />} />
              <Route path="media" element={<MediaLibrary />} />
            </Route>
          </Route>

          <Route
            path="/"
            element={<Home />}
          />
          <Route path="/journal" element={<BlogIndex />} />
          <Route path="/journal/:slug" element={<BlogArticle />} />

          <Route
            path="/portfolio"
            element={<Portfolio />}
          />

          <Route
            path="/services"
            element={<Services />}
          />

          <Route
            path="/contact-us"
            element={<ContactUs />}
          />

          <Route
            path="/explore"
            element={<ContactUsFigma />}
          />

          <Route
            path="/services/ai-intelligent-automation"
            element={<AIIntelligentAutomation />}
          />

          <Route
            path="/services/custom-portal-development"
            element={<CustomPortalDevelopment />}
          />

          <Route
            path="/services/web-application-development"
            element={<WebApplicationDevelopment />}
          />

          <Route
            path="/services/ui-ux-product-design"
            element={<UIUXProductDesign />}
          />

          <Route
            path="/services/digital-marketing"
            element={<DigitalMarketing />}
          />

          <Route
            path="/services/cyber-security"
            element={<CyberSecurity />}
          />

          <Route
            path="/startup-offer"
            element={<StartupOffer />}
          />

          <Route
            path="/thank-you"
            element={<ThankYou />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </RouteChrome>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
