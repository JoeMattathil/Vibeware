/**
 * Vibeware Educational Portal - Workspace Layout Controller
 * Resets and keeps the headers & footers visible so navigation works perfectly
 * and the entire window is used comfortably without any floating buttons.
 */

(function () {
  // Clear any persistent collapsed layout preferences immediately
  localStorage.setItem("ai_panels_collapsed", "false");

  function ensureFullLayout() {
    const header = document.querySelector("header");
    const bottomNav = document.querySelector(".bottom-nav-bar") || document.querySelector("nav");

    if (header) {
      header.classList.remove("panels-collapsed");
      header.style.transform = "translateY(0)";
      header.style.opacity = "1";
      header.style.pointerEvents = "auto";
    }
    if (bottomNav) {
      bottomNav.classList.remove("panels-collapsed");
      bottomNav.style.transform = "translateY(0)";
      bottomNav.style.opacity = "1";
      bottomNav.style.pointerEvents = "auto";
    }

    // Remove any leftover floating analyst buttons/panels from older states if they exist
    document.getElementById("ai-panel-toggle-fab")?.remove();
    document.getElementById("ai-analyst-fab")?.remove();
    document.getElementById("ai-analyst-container")?.remove();
  }

  function initAutoHideTabs() {
    const header = document.querySelector("header");
    const bottomNav = document.querySelector(".bottom-nav-bar") || document.querySelector("nav");

    if (!header && !bottomNav) return;

    // Apply base transitions and styling
    if (header) {
      header.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s, max-height 0.4s, padding 0.4s, border-width 0.4s";
    }
    if (bottomNav) {
      bottomNav.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s, max-height 0.4s, padding 0.4s, border-width 0.4s";
    }

    let headerVisible = true;
    let bottomVisible = true;
    let headerHideTimer = null;
    let bottomHideTimer = null;
    let isHoveringHeader = false;
    let isHoveringBottom = false;

    function showHeader() {
      if (headerHideTimer) {
        clearTimeout(headerHideTimer);
        headerHideTimer = null;
      }
      if (header) {
        header.classList.remove("panels-collapsed");
        header.style.transform = "translateY(0)";
        header.style.opacity = "1";
        header.style.pointerEvents = "auto";
      }
      headerVisible = true;
    }

    // Never hide when active input fields are focused
    function isKeyboardActive() {
      return document.activeElement && 
        (document.activeElement.tagName === "INPUT" || 
         document.activeElement.tagName === "TEXTAREA" || 
         document.activeElement.contentEditable === "true");
    }

    function hideHeader() {
      if (isHoveringHeader || isKeyboardActive()) return;
      if (header) {
        header.classList.add("panels-collapsed");
        header.style.transform = "translateY(-100%)";
        header.style.opacity = "0";
        header.style.pointerEvents = "none";
      }
      headerVisible = false;
    }

    function showBottom() {
      if (bottomHideTimer) {
        clearTimeout(bottomHideTimer);
        bottomHideTimer = null;
      }
      if (bottomNav) {
        bottomNav.classList.remove("panels-collapsed");
        bottomNav.style.transform = "translateY(0)";
        bottomNav.style.opacity = "1";
        bottomNav.style.pointerEvents = "auto";
      }
      bottomVisible = true;
    }

    // Never hide when active input fields are focused
    function hideBottom() {
      if (isHoveringBottom || isKeyboardActive()) return;
      if (bottomNav) {
        bottomNav.classList.add("panels-collapsed");
        bottomNav.style.transform = "translateY(100%)";
        bottomNav.style.opacity = "0";
        bottomNav.style.pointerEvents = "none";
      }
      bottomVisible = false;
    }

    // Retain initial visibility for 5 seconds to provide visual context
    headerHideTimer = setTimeout(hideHeader, 5000);
    bottomHideTimer = setTimeout(hideBottom, 5000);

    // Track element hovered states to prevent unwanted disappears
    if (header) {
      header.addEventListener("mouseenter", () => {
        isHoveringHeader = true;
        showHeader();
      });
      header.addEventListener("mouseleave", () => {
        isHoveringHeader = false;
        if (headerVisible && !headerHideTimer) {
          headerHideTimer = setTimeout(hideHeader, 2000);
        }
      });
    }

    if (bottomNav) {
      bottomNav.addEventListener("mouseenter", () => {
        isHoveringBottom = true;
        showBottom();
      });
      bottomNav.addEventListener("mouseleave", () => {
        isHoveringBottom = false;
        if (bottomVisible && !bottomHideTimer) {
          bottomHideTimer = setTimeout(hideBottom, 2000);
        }
      });
    }

    // Keep active on mouse movement close to viewport edges
    window.addEventListener("mousemove", (e) => {
      const y = e.clientY;
      const viewHeight = window.innerHeight;
      const threshold = 60; // Sleek activation threshold

      // Header handling
      if (y <= threshold) {
        showHeader();
      } else {
        if (headerVisible && !headerHideTimer && !isHoveringHeader) {
          headerHideTimer = setTimeout(hideHeader, 3000);
        }
      }

      // Bottom nav handling
      if (y >= viewHeight - threshold) {
        showBottom();
      } else {
        if (bottomVisible && !bottomHideTimer && !isHoveringBottom) {
          bottomHideTimer = setTimeout(hideBottom, 3000);
        }
      }
    });

    // Detect scroll direction and adjust layout visibility natively
    let lastScrollY = 0;
    
    window.addEventListener("scroll", (e) => {
      const target = e.target;
      if (!target) return;
      
      const currentScrollY = target.scrollTop !== undefined ? target.scrollTop : window.scrollY;
      const diff = currentScrollY - lastScrollY;
      
      if (Math.abs(diff) > 5) {
        if (diff > 0) {
          // Scrolling down - clean viewport
          if (headerVisible && !isHoveringHeader) hideHeader();
          if (bottomVisible && !isHoveringBottom) hideBottom();
        } else {
          // Scrolling up - reveal navigation immediately
          showHeader();
          showBottom();
        }
      }
      lastScrollY = currentScrollY;
    }, { capture: true, passive: true });
  }

  function initKeyboardNavigation() {
    window.addEventListener("keydown", (e) => {
      // Ignore if user is writing in text inputs/forms
      if (document.activeElement && 
          (document.activeElement.tagName === "INPUT" || 
           document.activeElement.tagName === "TEXTAREA" || 
           document.activeElement.contentEditable === "true")) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const navContainer = document.querySelector(".bottom-nav-bar") || document.querySelector("nav");
        if (!navContainer) return;

        const links = Array.from(navContainer.querySelectorAll("a"));
        if (links.length === 0) return;

        // Locate current absolute URL
        const currentURL = window.location.href.split("#")[0].split("?")[0];

        // Find corresponding index in DOM links
        let activeIndex = links.findIndex(link => {
          const linkURL = link.href.split("#")[0].split("?")[0];
          return linkURL === currentURL;
        });

        // Fallback to active class
        if (activeIndex === -1) {
          activeIndex = links.findIndex(link => link.classList.contains("active"));
        }

        if (activeIndex === -1) return;

        if (e.key === "ArrowRight") {
          const nextIndex = activeIndex + 1;
          if (nextIndex < links.length) {
            e.preventDefault();
            window.location.href = links[nextIndex].getAttribute("href");
          }
        } else if (e.key === "ArrowLeft") {
          const prevIndex = activeIndex - 1;
          if (prevIndex >= 0) {
            e.preventDefault();
            window.location.href = links[prevIndex].getAttribute("href");
          }
        }
      }
    });
  }

  function initEasterEgg() {
    const header = document.querySelector("header");
    if (!header) return;

    let clickTimes = [];
    header.addEventListener("click", () => {
      const now = Date.now();
      clickTimes.push(now);
      
      // Keep only clicks within the last 3 seconds
      clickTimes = clickTimes.filter(t => now - t <= 3000);

      if (clickTimes.length >= 7) {
        clickTimes = [];
        triggerEasterEgg();
      }
    });

    function triggerEasterEgg() {
      let toast = document.getElementById("easter-egg-toast");
      if (toast) {
        toast.remove();
      }

      toast = document.createElement("div");
      toast.id = "easter-egg-toast";

      Object.assign(toast.style, {
        position: "fixed",
        bottom: "85px",
        left: "50%",
        transform: "translateX(-50%) translateY(20px)",
        background: "#161B22ee",
        border: "2px solid #4ec9b0",
        borderRadius: "6px",
        boxShadow: "0 0 25px rgba(78, 201, 176, 0.45), inset 0 0 10px rgba(78, 201, 176, 0.2)",
        color: "#4ec9b0",
        padding: "16px 32px",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: "15px",
        fontWeight: "bold",
        zIndex: "10000",
        opacity: "0",
        transition: "opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        pointerEvents: "none",
        textAlign: "center",
        letterSpacing: "0.05em",
        backdropFilter: "blur(8px)",
        webkitBackdropFilter: "blur(8px)"
      });

      document.body.appendChild(toast);

      // Force layout reflow
      toast.offsetHeight;
      toast.style.opacity = "1";
      toast.style.transform = "translateX(-50%) translateY(0)";

      // Base64 for "Developed by 84088X JOE MATT"
      const obfuscated = "RGV2ZWxvcGVkIGJ5IDg0MDg4WCBKT0UgTUFUVA==";
      const targetText = atob(obfuscated);
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-=";
      
      let frame = 0;
      const totalFrames = 25;
      const interval = 60; // Total duration ~1.5s

      const scrambleInterval = setInterval(() => {
        let output = "";
        const progress = frame / totalFrames;
        const resolvedCount = Math.floor(targetText.length * progress);

        for (let i = 0; i < targetText.length; i++) {
          if (i < resolvedCount) {
            output += targetText[i];
          } else if (targetText[i] === " ") {
            output += " ";
          } else {
            output += chars[Math.floor(Math.random() * chars.length)];
          }
        }

        toast.innerText = output;
        frame++;

        if (frame > totalFrames) {
          clearInterval(scrambleInterval);
          toast.innerText = targetText;
          
          toast.style.boxShadow = "0 0 35px rgba(78, 201, 176, 0.7)";
          
          setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(-50%) translateY(-10px)";
            setTimeout(() => {
              toast.remove();
            }, 400);
          }, 3000);
        }
      }, interval);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      ensureFullLayout();
      initAutoHideTabs();
      initKeyboardNavigation();
      initEasterEgg();
    });
  } else {
    ensureFullLayout();
    initAutoHideTabs();
    initKeyboardNavigation();
    initEasterEgg();
  }
})();
