import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';

// --- ICONS ---
const LinkedinIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>
);
const DownloadIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
);
const ArrowRightIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
);

// --- PURE THREE.JS SCENE MANAGER ---
// This class handles all Three.js logic outside of React to prevent conflicts.
class ThreeSceneManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.scrollProgress = 0;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 10;
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.init();
        this.animate();
    }

    init() {
        // No lighting needed for a basic wireframe material
        
        const geometry = new THREE.IcosahedronGeometry(2.5, 0);
        const material = new THREE.MeshBasicMaterial({ color: 0x333333, wireframe: true });
        this.model = new THREE.Mesh(geometry, material);
        
        this.model.position.set(6, -2.5, 0);

        this.scene.add(this.model);

        window.addEventListener('resize', this.onWindowResize.bind(this));
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    updateScroll(progress) {
        this.scrollProgress = progress;
    }

    animate() {
        this.animationFrameId = requestAnimationFrame(this.animate.bind(this));

        if (this.model) {
            // Animate the model based on scroll progress for an interactive feel
            this.model.rotation.x = THREE.MathUtils.lerp(this.model.rotation.x, this.scrollProgress * Math.PI * 0.5, 0.05);
            this.model.rotation.y = THREE.MathUtils.lerp(this.model.rotation.y, this.scrollProgress * Math.PI, 0.05);
            // Add a slow constant rotation for a dynamic feel even when static
            this.model.rotation.z += 0.002;
        }

        this.renderer.render(this.scene, this.camera);
    }

    destroy() {
        cancelAnimationFrame(this.animationFrameId);
        window.removeEventListener('resize', this.onWindowResize.bind(this));
        // Dispose Three.js objects
        this.scene.traverse(object => {
            if (object.isMesh) {
                object.geometry.dispose();
                object.material.dispose();
            }
        });
        this.renderer.dispose();
    }
}


// --- UI COMPONENTS ---
function Header({ theme, isHeroVisible }) {
  const logoTextColor = theme === 'dark' ? 'text-white' : 'text-gray-500';
  const logoHoverColor = theme === 'dark' ? 'hover:text-gray-300' : 'hover:text-black';

  const navTextColor = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
  const navHoverColor = theme === 'dark' ? 'hover:text-white' : 'hover:text-black';

  const NavLink = ({ href, children }) => (
    <a href={href} className={`group inline-flex items-center justify-start gap-2 font-bold text-sm uppercase tracking-widest ${navTextColor} ${navHoverColor} transition-all duration-300`}>
        <span className="transition-transform duration-300 ease-in-out group-hover:translate-x-1">→</span>
        <span>{children}</span>
    </a>
  );

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 p-8 transition-colors duration-500`}>
      <div className="container mx-auto flex justify-between items-center">
        <a href="#home" className={`relative font-bold text-lg font-syne transition-colors duration-300 ${logoTextColor} ${logoHoverColor}`}>
            <span className={`transition-opacity duration-300 uppercase tracking-wider ${isHeroVisible ? 'opacity-100' : 'opacity-0'}`}>
                Hi there, I'm Yatish
            </span>
            <span className={`absolute top-0 left-0 transition-opacity duration-300 uppercase tracking-wider ${isHeroVisible ? 'opacity-0' : 'opacity-100'}`}>
                Yatish
            </span>
        </a>
        <nav className="flex flex-col items-start space-y-2">
            <NavLink href="#work">Work</NavLink>
            <NavLink href="#about">About</NavLink>
        </nav>
      </div>
    </header>
  );
}

function FullScreenSection({ children, className, id, theme = 'light' }) {
  return (
    <section id={id} data-theme={theme} className={`h-screen w-full flex items-center justify-center snap-start relative p-8 ${className}`}>
      {children}
    </section>
  );
}

function ProjectSection({ id, theme, title, description }) {
    return (
        <FullScreenSection id={id} theme={theme} className="text-black">
            <div className="relative z-10 text-center">
                <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter" style={{ fontFamily: "'Syne', sans-serif" }}>{title}</h2>
                <p className="text-xl mt-4 mb-8" style={{ fontFamily: "'Inter', sans-serif" }}>{description}</p>
                <a href="#" className="inline-flex items-center gap-2 border-2 border-black text-black font-bold py-3 px-8 rounded-full hover:bg-black hover:text-white transition duration-300">
                    VIEW CASE STUDY <ArrowRightIcon className="w-5 h-5" />
                </a>
            </div>
        </FullScreenSection>
    )
}

// --- MAIN APP COMPONENT ---
export default function App() {
  const [headerTheme, setHeaderTheme] = useState('light');
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const scrollContainerRef = useRef(null);
  const canvasRef = useRef(null);
  const threeSceneRef = useRef(null);

  // Initialize and clean up the Three.js scene
  useEffect(() => {
    if (canvasRef.current && !threeSceneRef.current) {
        threeSceneRef.current = new ThreeSceneManager(canvasRef.current);
    }
    return () => {
        if (threeSceneRef.current) {
            threeSceneRef.current.destroy();
            threeSceneRef.current = null;
        }
    };
  }, []);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (container && threeSceneRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const totalScrollableHeight = scrollHeight - clientHeight;
        const progress = totalScrollableHeight > 0 ? scrollTop / totalScrollableHeight : 0;
        threeSceneRef.current.updateScroll(progress);
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setHeaderTheme(entry.target.dataset.theme || 'light');
                if (entry.target.id === 'home') {
                    setIsHeroVisible(true);
                } else {
                    setIsHeroVisible(false);
                }
            }
        });
    }, { root: container, threshold: 0.5 });
    const sections = container.querySelectorAll('section');
    sections.forEach(section => observer.observe(section));
    return () => sections.forEach(section => observer.unobserve(section));
  }, []);

  const paperBackgroundStyle = {
    backgroundImage: `url(https://www.transparenttextures.com/patterns/soft-wallpaper.png)`,
    backgroundColor: '#F8F8F2',
  };

  const fluidHeadingStyle = {
    fontSize: 'clamp(2.5rem, 8vw, 6rem)'
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700&family=Inter:wght@400;500;700&display=swap');
          body {
            font-family: 'Inter', sans-serif;
          }
          h1, h2, h3, h4, .font-syne {
            font-family: 'Syne', sans-serif;
            font-weight: 700;
          }
          .font-inter {
            font-family: 'Inter', sans-serif;
          }
        `}
      </style>

      <Header theme={headerTheme} isHeroVisible={isHeroVisible} />
      
      <div className="fixed top-0 left-0 w-full h-full z-0" style={paperBackgroundStyle}></div>
      
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-10 bg-transparent"></canvas>
      
      <div 
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative z-20 h-screen overflow-y-scroll snap-y snap-mandatory"
      >
        {/* --- HERO SECTION --- */}
        <FullScreenSection id="home" theme="light">
            <div className="container mx-auto flex justify-start w-full">
                <div className="text-left">
                    <h1 style={fluidHeadingStyle} className="font-bold leading-none tracking-tight">
                        Strategic
                    </h1>
                    <h1 style={fluidHeadingStyle} className="font-bold leading-none tracking-tight">
                        Design
                    </h1>
                     <h1 style={fluidHeadingStyle} className="font-bold leading-none tracking-tight">
                        Leader.
                    </h1>
                    <div className="mt-8 text-left max-w-3xl">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                            <div>
                                <h4 className="font-bold text-gray-500 text-sm uppercase tracking-widest">What I Do</h4>
                                <p className="font-medium text-lg text-black mt-2">Strategic Product Design & UX Leadership</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-500 text-sm uppercase tracking-widest">Core Skills</h4>
                                <p className="font-medium text-lg text-black mt-2">Design Systems, UX Research, Enterprise UX</p>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-500 text-sm uppercase tracking-widest">Business Impact</h4>
                                <p className="font-medium text-lg text-black mt-2">Cut costs by 35%, Shaped strategy for 500 Cr revenue goals</p>
                            </div>
                        </div>
                        <div className="mt-8 flex justify-start">
                            <a href="mailto:yatish.designer@gmail.com" 
                               className="group relative inline-block font-bold py-4 px-8 text-black border-2 border-black rounded-full overflow-hidden transition-colors duration-300 font-syne">
                                <span className="absolute top-0 left-0 w-full h-full bg-black transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-in-out"></span>
                                <span className="relative z-10 group-hover:text-white transition-colors duration-300">Get In Touch</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </FullScreenSection>

        {/* --- PROJECT SECTIONS --- */}
        <ProjectSection 
            id="work"
            theme="light"
            title="Tient Ltd."
            description="Redesigning Westside's web and app for a 500 Cr revenue goal."
        />
        <ProjectSection 
            id="luca"
            theme="light"
            title="Luca Faloni"
            description="Slashing operational costs by 35% through strategic UX."
        />
        <ProjectSection 
            id="vara"
            theme="light"
            title="Vara Global"
            description="Architecting a complex and scalable enterprise platform."
        />

        {/* --- ABOUT & CONTACT SECTION --- */}
        <FullScreenSection id="about" theme="light" className="bg-white">
          <div className="flex flex-col md:flex-row items-center justify-center gap-12 max-w-6xl mx-auto">
            <div className="md:w-1/2">
              <img src="https://placehold.co/800x1000/d4d4d8/18181b?text=Yatish" alt="Yatish Shirsath" className="rounded-lg shadow-2xl object-cover w-full h-full"/>
            </div>
            <div className="md:w-1/2 text-left">
              <h2 className="text-5xl font-bold text-black mb-6 font-syne">My Approach</h2>
              <p className="text-xl text-gray-700 mb-6 font-inter">
                I believe great design is a business multiplier, built on a foundation of systems thinking. My approach is to create order from chaos — solving core business problems to deliver durable, scalable solutions that stand the test of time.
              </p>
              <p className="text-xl text-gray-700 mb-8 font-inter">
                With a Master's in CS and 7+ years in design, I bridge the gap between technical feasibility and user-centricity.
              </p>
              <div className="flex items-center space-x-6">
                <a href="mailto:yatish.designer@gmail.com" className="bg-black text-white font-bold py-4 px-8 rounded-full hover:bg-gray-800 transition duration-300 font-syne">
                  Get In Touch
                </a>
                <a href="https://www.linkedin.com/in/yatishshirsath/" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-black transition duration-300">
                    <LinkedinIcon className="w-8 h-8" />
                </a>
                <a href="/Yatish_Shirsath_Resume.pdf" download="Yatish_Shirsath_Resume.pdf" className="text-gray-500 hover:text-black transition duration-300">
                    <DownloadIcon className="w-8 h-8" />
                </a>
              </div>
            </div>
          </div>
        </FullScreenSection>
      </div>
    </>
  );
}
