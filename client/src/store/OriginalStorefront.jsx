
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Dresses from "./pages/Dresses";
import Toys from "./pages/Toys";
import "./OriginalStorefront.css";
import Accessories from "./pages/Accessories";
import Essentials from "./pages/Essentials";
import { useCart } from "./CartContext";
import { useAuth } from "../shared/AuthContext";
import { Heart, ShoppingBag } from "lucide-react";
import ProductSearch from "./ProductSearch";

// ==========================================
// LOOKBOOK CATEGORIES
// ==========================================

const lookbookItems = [
    {
        number: "01",
        title: "Little Dreamers",
        subtitle: "Charming outfits for every occasion",
        image:
            "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
        link: "#age-groups",
    },
    {
        number: "02",
        title: "Tiny Treasures",
        subtitle: "Accessories made with love",
        image:
            "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=85",
        link: "#age-groups",
    },
    {
        number: "03",
        title: "Playful Wonders",
        subtitle: "Discover their world of imagination",
        image:
            "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=85",
        link: "#age-groups",
    },
];

// ==========================================
// AGE CATEGORIES - ORIGINAL CARD IMAGES
// ==========================================

const ageGroups = [
    {
        age: "0–1 Years",
        slug: "newborn",
        name: "Newborn",
        images: [
            "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=650&q=85",
        ],
    },
    {
        age: "1–3 Years",
        slug: "toddler",
        name: "Toddler",
        images: [
            "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=650&q=85",
        ],
    },
    {
        age: "3–5 Years",
        slug: "preschool",
        name: "Preschool",
        images: [
            "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=650&q=85",
        ],
    },
    {
        age: "5–6 Years",
        slug: "kids",
        name: "Kids",
        images: [
            "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=650&q=85",
            "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=650&q=85",
        ],
    },
];

// ==========================================
// AGE SECTION - NEW BACKGROUND IMAGES
// These are separate from the category images.
// ==========================================

const ageBackgroundImages = [
    "https://cdn.shopify.com/s/files/1/0705/3885/4643/files/55_0483d8cf-45f9-4883-83da-aebe04d8b130.jpg?v=1766994861",

    "https://images.squarespace-cdn.com/content/v1/6602e74fbea8a67dc3812abb/6c9ecb41-209c-4d55-abce-f7ce7efe0107/maisonette_feb-23-119.jpg?format=2500w",

    "https://www.nellystella.com/cdn/shop/products/Teagancandygrapeback_800x.jpg?v=1755500487",

    "https://static.zara.net/assets/public/a3aa/1867/b47a46ecbc63/33a249c3a37f/img-opacity-00e90815-1e55-4cee-a9a6-69ac061cd8fc_0/img-opacity-00e90815-1e55-4cee-a9a6-69ac061cd8fc_0.jpg?ts=1749725450353",
];
const heroImages = [
    "https://eirenestudio.com/cdn/shop/files/SS26160_SS26161_SS26162_3_copy.jpg?v=1777065919&width=1600",

    "https://kyliandkarterskloset.com/cdn/shop/files/04F4FCE6-20FD-47C7-9B9C-8F7CDFCAD6D1.jpg?v=1724189651&width=600",

    "https://neubabystores.com/cdn/shop/files/Artboard_2_d1525c56-5f6f-4459-a84f-b84edc5577db.jpg?v=1776232268&width=800"
];
// ==========================================
// STATIC CATEGORY IMAGE COMPONENT
// ==========================================

function AutoImage({ images, alt }) {
    return (
        <img
            src={images[0]}
            alt={alt}
            className="age-category-image"
        />
    );
}

// ==========================================
// ANIMATED AGE BACKGROUND SLIDESHOW
// ==========================================

function AgeBackground({ images }) {
    const [activeBackground, setActiveBackground] = useState(0);
    const [heroImageIndex, setHeroImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setHeroImageIndex((previous) =>
                (previous + 1) % heroImages.length
            );
        }, 4000);

        return () => clearInterval(interval);
    }, []);
    useEffect(() => {
        if (!images || images.length < 2) return;

        const interval = setInterval(() => {
            setActiveBackground((previous) =>
                (previous + 1) % images.length
            );
        }, 5000);

        return () => clearInterval(interval);
    }, [images.length]);

    return (
        <div className="age-background">
            {images.map((image, index) => (
                <div
                    key={index}
                    className={`age-background-image ${activeBackground === index ? "active" : ""
                        }`}
                    style={{
                        backgroundImage: `url("${image}")`,
                    }}
                />
            ))}
        </div>
    );
}

function Splash() {
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadySeen = () => { try { return sessionStorage.getItem("cutibo_splash"); } catch { return "1"; } };
    const [show, setShow] = useState(() => !reduce && !alreadySeen());
    const [leaving, setLeaving] = useState(false);
    const finish = () => {
        try { sessionStorage.setItem("cutibo_splash", "1"); } catch { /* ignore */ }
        setShow(false);
    };
 
    useEffect(() => {
        if (!show) return;
        const a = setTimeout(() => setLeaving(true), 1700);
        const b = setTimeout(finish, 2300);
        return () => { clearTimeout(a); clearTimeout(b); };
    }, [show]);
 
    if (!show) return null;
 
    return (
        <div className={`splash ${leaving ? "splash-leave" : ""}`} onClick={finish} role="presentation">
            <img src="/images/cutibo.png" alt="" className="splash-logo" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            <div className="splash-name">CUTIBO</div>
            <div className="splash-tag">THE LITTLE LUXURY BOUTIQUE</div>
            <div className="splash-bar"><span /></div>
        </div>
    );
}


// ==========================================
// MAIN APP
// ==========================================

function App() {

    const location = useLocation();
    const isDressesPage = location.pathname === "/dresses";
    const isToysPage = location.pathname === "/toys";
    const isAccessoriesPage = location.pathname === "/accessories";
    const isEssentialsPage = location.pathname === "/essentials";
    const { count: cartCount, wishlistCount } = useCart();
    const { user, logout } = useAuth();
    
    const [menuOpen, setMenuOpen] = useState(false);
    const [heroImageIndex, setHeroImageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setHeroImageIndex((previous) =>
                (previous + 1) % heroImages.length
            );
        }, 4000);

        return () => clearInterval(interval);
    }, []);
    const closeMenu = () => setMenuOpen(false);

    // Fade-in on scroll for the main cards
    useEffect(() => {
        const items = document.querySelectorAll(
            ".lookbook-card, .age-card, .story-feature, .store-card, .gallery-editorial-item"
        );
        if (!("IntersectionObserver" in window)) {
            items.forEach((el) => el.classList.add("in-view"));
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    observer.unobserve(entry.target);
                }
            }),
            { threshold: 0.15 }
        );
        items.forEach((el) => { el.classList.add("reveal"); observer.observe(el); });
        return () => observer.disconnect();
    }, [location.pathname]);

    return (
        <div className="site-wrapper">

            {location.pathname === "/" && <Splash />}

            {/* ANNOUNCEMENT BAR */}

            <div className="announcement-bar">
                <div className="announcement-track">
                    <span>✦ NEW ARRIVALS ARE HERE</span>
                    <span>♡ LITTLE STYLES, BIG SMILES</span>
                    <span>✦ SHOP BOYS & GIRLS</span>
                    <span>♡ TOYS & BABY ESSENTIALS</span>
                    <span>✦ FREE SHIPPING ON SELECT ORDERS</span>
                    <span>♡ LITTLE STYLES, BIG SMILES</span>
                </div>
            </div>

            {/* NAVIGATION */}

            <header className="site-header">

   <a href="/#home" className="brand-logo" onClick={closeMenu} style={{ flexDirection: "row", alignItems: "center", gap: "10px" }}>
    <img
        src="/images/cutibo.png"
        alt=""
        style={{ width: "36px", height: "36px", borderRadius: "10px", objectFit: "cover" }}
        onError={(e) => { e.currentTarget.style.display = "none"; }}
    />
    <span className="cutibo-logo-text">
        CUTIBO
        <small>THE LITTLE LUXURY BOUTIQUE</small>
    </span>
</a>
                <button
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

                <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
                    <a href="/#home" onClick={closeMenu}>Home</a>
                    <a href="/dresses" onClick={closeMenu}>Dresses</a>
                    <a href="/toys" onClick={closeMenu}>Toys</a>
                    <a href="/accessories" onClick={closeMenu}>Accessories</a>
                    <a href="/essentials" onClick={closeMenu}>Essentials</a>
                    <a href="/#gallery" onClick={closeMenu}>Gallery</a>
                    {user ? (
                        <>
                            <Link to="/profile" className="mobile-auth-link" onClick={closeMenu}>My Account</Link>
                            <button type="button" className="mobile-auth-link" onClick={() => { logout(); closeMenu(); }}>Log out</button>
                        </>
                    ) : (
                        <Link to="/login" className="mobile-auth-link" onClick={closeMenu}>Sign In</Link>
                    )}
                </nav>
                <div className="nav-actions">

                    <ProductSearch />

                    <Link
                        to="/wishlist"
                        className="nav-icon-link count-icon"
                        aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} ${wishlistCount === 1 ? "item" : "items"}` : ""}`}
                    >
                        <Heart aria-hidden="true" />
                        {wishlistCount > 0 && (
                            <span className="count-badge">
                                {wishlistCount}
                            </span>
                        )}
                    </Link>

                    <Link
                        to="/cart"
                        className="nav-icon-link count-icon"
                        aria-label={`Shopping bag${cartCount ? `, ${cartCount} ${cartCount === 1 ? "item" : "items"}` : ""}`}
                    >
                        <ShoppingBag aria-hidden="true" />
                        {cartCount > 0 && (
                            <span className="count-badge">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {user ? (
                        <div className="store-account-links">
                            <Link to="/profile" className="signin-button" onClick={closeMenu}>
                                My Account
                            </Link>
                            <button type="button" onClick={() => { logout(); closeMenu(); }} className="store-logout-pill">
                                Log out
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="signin-button" onClick={closeMenu}>
                            Sign In <span>↗</span>
                        </Link>
                    )}

                </div>

            </header>
<main>
    {isDressesPage ? (
        <Dresses />
    ) : isToysPage ? (
        <Toys />
    ) : isAccessoriesPage ? (
        <Accessories />
    ) : isEssentialsPage ? (
        <Essentials />
    ) : (
        <>


{/* ==========================================
    CUTIBO - PREMIUM EDITORIAL HERO
========================================== */}

                        <section className="hero-section" id="home">

                            <div className="hero-pink-glow"></div>

                            <div className="hero-container">

                                {/* LEFT CONTENT */}
                                <div className="hero-content">

                                    <div className="hero-eyebrow">
                                        <span>✧</span>
                                        THE LITTLE WORLD OF CUTIBO
                                        <span>✧</span>
                                    </div>

                                    <h1>
                                        Premium Fashion
                                        <br />
                                        For Every
                                        <em> Kid.</em>
                                    </h1>

                                    <div className="hero-line"></div>

                                    <p className="hero-description">
                                        Where little personalities shine and every
                                        childhood moment becomes a beautiful memory.
                                        Discover thoughtfully curated fashion,
                                        charming essentials and delightful little finds.
                                    </p>

                                    <div className="hero-buttons">
                                        <a href="#collections" className="hero-primary-btn">
                                            Explore Collection <span>↗</span>
                                        </a>

                                        <a href="#our-story" className="hero-secondary-btn">
                                            Discover Cutibo
                                        </a>
                                    </div>

                                    <div className="hero-bottom-info">
                                        <span>♡ CURATED WITH LOVE</span>
                                        <span>✧ MADE FOR LITTLE ONES</span>
                                    </div>

                                </div>

                                {/* RIGHT IMAGE COMPOSITION */}
                                <div className="hero-visual">

                                    {/* MAIN LARGE IMAGE */}
                                    <div className="hero-main-image">
                                        <div className="hero-slideshow">
                                            {heroImages.map((image, index) => (
                                                <img
                                                    key={index}
                                                    src={image}
                                                    alt="Premium children's fashion collection"
                                                    className={
                                                        heroImageIndex === index
                                                            ? "hero-slide active"
                                                            : "hero-slide"
                                                    }
                                                />
                                            ))}
                                        </div>

                                        <div className="hero-main-image-overlay"></div>

                                        <div className="hero-image-caption">
                                            <span>THE ART OF CHILDHOOD</span>
                                            <strong>Little moments. Forever memories.</strong>
                                        </div>
                                    </div>

                                    {/* SMALL TOP IMAGE */}
                                    <div className="hero-floating-image hero-floating-one">
                                        <img
                                            src="https://kyliandkarterskloset.com/cdn/shop/files/04F4FCE6-20FD-47C7-9B9C-8F7CDFCAD6D1.jpg?v=1724189651&width=600"
                                            alt="Elegant children's dresses"
                                        />
                                    </div>

                                    {/* SMALL BOTTOM IMAGE */}
                                    <div className="hero-floating-image hero-floating-two">
                                        <img
                                            src="https://neubabystores.com/cdn/shop/files/Artboard_2_d1525c56-5f6f-4459-a84f-b84edc5577db.jpg?v=1776232268&width=800"
                                            alt="Children's boutique collection"
                                        />
                                    </div>

                                    {/* FLOATING LABEL */}
                                    <div className="hero-floating-note">
                                        <span>✿</span>
                                        <div>
                                            <strong>Made with love</strong>
                                            <small>For every little wonder</small>
                                        </div>
                                    </div>

                                    <div className="hero-decoration hero-decoration-one">✧</div>
                                    <div className="hero-decoration hero-decoration-two">♡</div>

                                </div>

                            </div>

                            {/* BOTTOM DECORATIVE STRIP */}
                            <div className="hero-bottom-strip">
                                <span>PREMIUM LITTLE FINDS</span>
                                <span>✧</span>
                                <span>BEAUTIFUL CHILDHOOD MOMENTS</span>
                                <span>✧</span>
                                <span>CURATED WITH LOVE</span>
                            </div>

                        </section>

                        {/* =================================
                    VIDEO INTRO
                ================================= */}

                        <section className="intro-video-section" id="about">

                            <video
                                className="intro-background-video"
                                autoPlay
                                muted
                                loop
                                playsInline
                                controls
                                preload="auto"
                            >
                                <source
                                    src="https://videos.pexels.com/video-files/8426769/8426769-hd_1920_1080_25fps.mp4"
                                    type="video/mp4"
                                />
                            </video>

                            <div className="intro-video-overlay"></div>

                            <div className="intro-video-content">

                                <div className="eyebrow">
                                    <span /> HELLO, LITTLE WORLD
                                </div>

                                <h2>
                                    Crafting Memories,
                                    <br />
                                    One Stitch at a <em>Time.</em>
                                </h2>

                                <div className="intro-divider"></div>

                                <p>
                                    Childhood is made of magical little moments. At Cutibo,
                                    we celebrate every giggle, every adventure and every
                                    growing personality with thoughtfully chosen pieces.
                                </p>

                                <p>
                                    From everyday favourites to special-occasion treasures,
                                    discover a boutique experience created with love.
                                </p>

                                <a
                                    href="#collections"
                                    className="primary-button"
                                >
                                    Enter the Boutique <span>↗</span>
                                </a>

                            </div>

                            <div className="video-bottom-label">
                                <span>MADE WITH LOVE</span>
                                <span>♡</span>
                                <span>MADE FOR LITTLE ONES</span>
                            </div>

                        </section>

                        {/* =================================
                    FESTIVE LOOKBOOK
                ================================= */}

                        <section className="lookbook-section" id="collections">

                            <div className="lookbook-heading">

                                <span className="lookbook-eyebrow">
                                    ✧ CURATED WITH LOVE ✧
                                </span>

                                <h2>
                                    A Little World of <em>Wonder</em>
                                </h2>

                                <p>
                                    Beautiful little things for their most magical moments.
                                </p>

                            </div>

                            <div className="lookbook-grid">

                                {lookbookItems.map((item, index) => (
                                    <a
                                        href={item.link}
                                        className={`lookbook-card lookbook-card-${index + 1}`}
                                        key={item.number}
                                    >

                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="lookbook-image"
                                        />

                                        <div className="lookbook-overlay" />

                                        <div className="lookbook-number">
                                            {item.number} / 03
                                        </div>

                                        <div className="lookbook-content">

                                            <h3>{item.title}</h3>

                                            <p>{item.subtitle}</p>

                                            <span className="lookbook-explore">
                                                Explore Collection ↗
                                            </span>

                                        </div>

                                    </a>
                                ))}

                            </div>

                            <div className="lookbook-bottom">
                                <span>MADE FOR LITTLE MOMENTS</span>
                                <span>♡</span>
                                <span>DESIGNED WITH LOVE</span>
                            </div>

                        </section>


                        <div className="lookbook-age-divider">
    <span></span>
    <div>✧</div>
    <span></span>
</div>

                        {/* =================================
                    AGE CATEGORIES
                    New animated background slideshow
                ================================= */}

                        <section className="age-section" id="age-groups">

                            {/* Separate animated background images */}
                            <AgeBackground images={ageBackgroundImages} />

                            {/* Dark overlay to keep text visible */}
                            <div className="age-background-overlay"></div>

                            <div className="age-section-content">

                                <div className="section-heading centered-heading">

                                    <div className="eyebrow">
                                        <span /> MADE FOR EVERY LITTLE STAGE
                                    </div>

                                    <h2>
                                        Find Their <em>Perfect Fit.</em>
                                    </h2>

                                    <p>
                                        Every age has its own kind of magic.
                                        Find something lovely for theirs.
                                    </p>

                                </div>

                                <div className="age-grid">

                                    {ageGroups.map((group) => (
                                        <Link
                                            to={`/our-collections?age=${group.slug}`}
                                            className="age-card"
                                            key={group.name}
                                        >

                                            <div className="age-image">

                                                {/* Original card image remains unchanged */}
                                                <AutoImage
                                                    images={group.images}
                                                    alt={`${group.name} collection`}
                                                />

                                                <span className="age-arrow">
                                                    ↗
                                                </span>

                                            </div>

                                            <h3>{group.name}</h3>

                                            <p>{group.age}</p>

                                        </Link>
                                    ))}

                                </div>

                            </div>

                        </section>
                    
                        {/* RUNNING PROMOTIONAL BANNER */}
                        <div className="top-running-banner">
                            <div className="running-banner-track">
                                {Array.from({ length: 4 }).map((_, index) => (
                                    <span key={index}>
                                        ✦ EASY CARE WASHABLE
                                        <b>•</b>
                                        PREMIUM COTTON FABRICS
                                        <b>•</b>
                                        HANDCRAFTED DETAILS
                                        <b>•</b>
                                        ADVENTURE READY STYLES
                                        <b>•</b>
                                        24/7 COMFORT GUARANTEED
                                        <b>•</b>
                                        ECO-FRIENDLY MATERIALS
                                        <b>•</b>
                                    </span>
                                ))}
                            </div>
                        </div>




                        {/* ==========================================
    BRAND STORY - CUTIBO REFERENCE
========================================== */}
                        <section className="story-section" id="our-story">
                            <div className="story-layout">

                                {/* LEFT IMAGE */}
                                <div className="story-visual">
                                    <div className="story-image-frame">
                                        <img
                                            src="https://www.cutibo.in/about.webp"
                                            alt="Cutibo premium quality"
                                            className="story-main-image"
                                        />
                                    </div>

                                    <div className="story-image-label">
                                        <span>♡</span>
                                        LITTLE MOMENTS,
                                        <br />
                                        FOREVER MEMORIES
                                    </div>

                                    <div className="story-floating-note">
                                        <span className="story-note-icon">✿</span>
                                        <div>
                                            <strong>Made with love</strong>
                                            <small>For every little wonder</small>
                                        </div>
                                    </div>

                                    <div className="story-image-decoration">
                                        CUTIBO
                                    </div>
                                </div>

                                {/* RIGHT CONTENT */}
                                <div className="story-content">

                                    <div className="story-eyebrow">
                                        <span></span>
                                        THE HEART OF CUTIBO
                                        <span></span>
                                    </div>

                                    <h2>
                                        Childhood is a
                                        <br />
                                        <em>Masterpiece.</em>
                                    </h2>

                                    <div className="story-small-divider">
                                        <span>✧</span>
                                    </div>

                                    <p className="story-intro">
                                        At Cutibo, we believe that every element of a child's
                                        world should be as extraordinary as the memories they
                                        make in it. Founded in Kerala with a passion for
                                        uncompromising quality, we set out to redefine the
                                        luxury boutique experience.
                                    </p>

                                    <p className="story-description">
                                        From meticulously crafted, cloud-soft dresses to
                                        engaging premium toys, daily essentials, and beautiful
                                        accessories—every piece in our collection is curated
                                        with love. We don't just design products; we curate a
                                        lifestyle, ensuring that elegance never comes at the
                                        cost of joy and play.
                                    </p>

                                    {/* BRAND PROMISES */}
                                    <div className="story-features">

                                        <div className="story-feature">
                                            <div className="story-feature-icon">✿</div>
                                            <div>
                                                <h4>Premium Materials</h4>
                                                <p>
                                                    Ethically sourced, cloud-soft fabrics
                                                    perfect for sensitive skin.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="story-feature">
                                            <div className="story-feature-icon">♡</div>
                                            <div>
                                                <h4>Boutique Experience</h4>
                                                <p>
                                                    Exceptional service from styling advice
                                                    to post-purchase care.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="story-feature">
                                            <div className="story-feature-icon">↺</div>
                                            <div>
                                                <h4>Hassle-Free Returns</h4>
                                                <p>
                                                    Confidence guaranteed with our seamless
                                                    30-day return policy.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="story-feature">
                                            <div className="story-feature-icon">♧</div>
                                            <div>
                                                <h4>Luxury Packaging</h4>
                                                <p>
                                                    Every order arrives beautifully boxed,
                                                    making gifting effortless.
                                                </p>
                                            </div>
                                        </div>

                                    </div>

                                    <div className="story-bottom">
                                        <a href="#gallery" className="story-discover-button">
                                            Discover Cutibo
                                            <span>↗</span>
                                        </a>

                                        <div className="story-signature">
                                            <span>With love,</span>
                                            <strong>Team Cutibo ♡</strong>
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div className="story-bottom-decoration">
                                <span>CELEBRATING CHILDHOOD</span>
                                <span>✧</span>
                                <span>CREATED WITH LOVE</span>
                                <span>✧</span>
                                <span>MADE FOR LITTLE ONES</span>
                            </div>
                        </section>


{/* OUR STORES SECTION */}
<section className="stores-section" id="stores">

    <div className="stores-heading">
        <span className="stores-eyebrow">
            ✦ COME SAY HELLO ✦
        </span>

        <h2>
            Our <em>Stores</em>
        </h2>

        <p className="stores-subtitle">
            Find Us Near You
        </p>

        <p className="stores-description">
            Three Cutibo Kids Bay locations across Kerala —
            always close to you.
        </p>
    </div>

    <div className="stores-grid">

        {/* KANJIRAPPALLY */}
        <div className="store-card store-pink">
            <div className="store-card-top">
                <span className="store-icon">📍</span>
                <span className="store-status">
                    <span className="status-dot"></span>
                    Closed
                </span>
            </div>

            <span className="store-brand">CUTIBO KIDS BAY</span>

            <h3>Kanjirappally</h3>

            <div className="store-divider"></div>

            <p className="store-address">
                Opp: AKJM School,<br />
                Near HDFC Bank
            </p>

            <a
                href="https://www.google.com/maps/search/?api=1&query=Cutibo+Kids+Bay+Kanjirappally+Kerala"
                target="_blank"
                rel="noreferrer"
                className="store-button"
            >
                Store Details <span>↗</span>
            </a>

            <span className="store-decoration">✿</span>
        </div>

        {/* KOZHENCHERRY */}
        <div className="store-card store-lavender">
            <div className="store-card-top">
                <span className="store-icon">📍</span>
                <span className="store-status">
                    <span className="status-dot"></span>
                    Closed
                </span>
            </div>

            <span className="store-brand">CUTIBO KIDS BAY</span>

            <h3>Kozhencherry</h3>

            <div className="store-divider"></div>

            <p className="store-address">
                Koithodathu Building,<br />
                Maramon
            </p>

            <a
                href="https://www.google.com/maps/search/?api=1&query=Koithodathu+Building+Maramon+Kozhencherry+Kerala"
                target="_blank"
                rel="noreferrer"
                className="store-button"
            >
                Store Details <span>↗</span>
            </a>

            <span className="store-decoration">♡</span>
        </div>

        {/* KOTTAYAM */}
        <div className="store-card store-peach">
            <div className="store-card-top">
                <span className="store-icon">📍</span>
                <span className="store-status">
                    <span className="status-dot"></span>
                    Closed
                </span>
            </div>

            <span className="store-brand">CUTIBO KIDS BAY</span>

            <h3>Kottayam</h3>

            <div className="store-divider"></div>

            <p className="store-address">
                May Fair Building,<br />
                Shastri Road
            </p>

            <a
                href="https://www.google.com/maps/search/?api=1&query=May+Fair+Building+Shastri+Road+Kottayam+Kerala"
                target="_blank"
                rel="noreferrer"
                className="store-button"
            >
                Store Details <span>↗</span>
            </a>

            <span className="store-decoration">✧</span>
        </div>

    </div>

    <div className="stores-bottom-note">
        <span>✦</span>
        LITTLE STYLES, LOVELY PLACES
        <span>✦</span>
    </div>
<div className="stores-marquee">
    <div className="stores-marquee-track">
        {[1, 2, 3, 4].map((item) => (
            <span key={item}>
                ✦ FIND YOUR NEAREST CUTIBO STORE
                <b>♡</b>
                KANJIRAPPALLY
                <b>✦</b>
                KOZHENCHERRY
                <b>♡</b>
                KOTTAYAM
                <b>✦</b>
                LITTLE STYLES, BIG SMILES
                <b>♡</b>
            </span>
        ))}
    </div>
</div>
</section>

                {/* =================================
                    GALLERY
                ================================= */}
<section className="gallery-section" id="gallery">

    <div className="section-heading centered-heading">
        <div className="eyebrow">
            <span /> A LITTLE WORLD OF WONDER <span />
        </div>

        <h2>
            The Cutibo <em>Family.</em>
        </h2>

        <p>
            Little smiles, beautiful styles and memories
            that last forever. Join our little world.
        </p>

        <strong className="gallery-instagram">
            @CutiboKids
        </strong>
    </div>

    <div className="gallery-editorial-grid">

        {[
            {
                photo: "photo-1503454537195-1dcabb73ffb9",
                title: "Little Moments",
                label: "CHILDHOOD MAGIC",
                className: "gallery-large"
            },
            {
                photo: "photo-1516627145497-ae6968895b74",
                title: "Sweet Memories",
                label: "LITTLE SMILES",
                className: "gallery-small gallery-top"
            },
            {
                photo: "photo-1519238263530-99bdd11df2ea",
                title: "Made With Love",
                label: "TIMELESS STYLE",
                className: "gallery-small gallery-bottom"
            },
            {
                photo: "photo-1519689680058-324335c77eba",
                title: "Beautiful Days",
                label: "HAPPY MOMENTS",
                className: "gallery-medium"
            },
            {
                photo: "photo-1522771930-78848d9293e8",
                title: "Tiny Treasures",
                label: "GROWING UP",
                className: "gallery-medium"
            }
        ].map((item, index) => (
            <div
                className={`gallery-editorial-item ${item.className}`}
                key={item.photo}
            >
                <img
                    src={`https://images.unsplash.com/${item.photo}?auto=format&fit=crop&w=1000&q=85`}
                    alt={item.title}
                    loading="lazy"
                />

                <div className="gallery-editorial-overlay">
                    <div>
                        <span>{item.label}</span>
                        <h3>{item.title}</h3>
                    </div>
                    <span className="gallery-heart">♡</span>
                </div>
            </div>
        ))}

    </div>

    <div className="gallery-bottom-note">
        <span>✦</span>
        LITTLE MOMENTS, FOREVER MEMORIES
        <span>✦</span>
    </div>

</section>

                    </>
                )}

            </main>

            {/* =================================
                FOOTER
            ================================= */}

            {/* =================================
                FOOTER
            ================================= */}

            <footer className="site-footer" id="contact">

                <div className="footer-main">

                    <div className="footer-brand">

                        <a href="#home" className="brand-logo" style={{ flexDirection: "row", alignItems: "center", gap: "10px" }}>
                            <img
                                src="/images/cutibo.png"
                                alt=""
                                style={{ width: "34px", height: "34px", borderRadius: "10px", objectFit: "cover" }}
                                onError={(e) => { e.currentTarget.style.display = "none"; }}
                            />
                            <span>
                                CUTIBO<span style={{ color: "var(--rose-dark)" }}>.</span>
                                <small>THE LITTLE LUXURY BOUTIQUE</small>
                            </span>
                        </a>

                        <p>
                            Celebrating childhood, one lovely little moment at a time.
                        </p>

                    </div>

                    <div className="footer-column">

                        <h4>Explore</h4>

                        <a href="#home">Home</a>
                        <a href="#collections">Collections</a>
                        <a href="#age-groups">Shop by Age</a>
                        <a href="#gallery">Gallery</a>

                    </div>

                    <div className="footer-column">

                        <h4>Our World</h4>

                        <a href="#about">Our Story</a>
                        <a href="#contact">Contact Us</a>
                        <Link to="/shop">Shop All</Link>
                        <Link to="/admin/login">Admin / Staff Portal</Link>

                    </div>

                    <div className="footer-column">

                        <h4>Stay in the Loop</h4>

                        <p>Little updates and lovely surprises.</p>

                        <form
                            className="newsletter-form"
                            onSubmit={(event) => event.preventDefault()}
                        >

                            <input
                                type="email"
                                placeholder="Your email address"
                                aria-label="Email address"
                            />

                            <button
                                type="submit"
                                aria-label="Subscribe"
                            >
                                →
                            </button>

                        </form>

                    </div>

                </div>

                <div className="footer-bottom">

                    <span>
                        © 2026 Cutibo. All rights reserved.
                    </span>

                    <span>
                        Made with ♡ for little ones.
                    </span>

                </div>

            </footer>

            {/* FLOATING CONTACT BUTTON */}

            <a
                className="chat-bubble"
                href="#contact"
                aria-label="Contact Cutibo"
            >
                ♡
            </a>

        </div>
    );
}

export default App;

