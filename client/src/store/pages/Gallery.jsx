
import { useState } from "react";
import "./Gallery.css";
import { useNavigate } from "react-router-dom";
export const galleryImages = [
    {
        id: 1,
        image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=85",
        title: "Little Moments",
        category: "Childhood"
    },
    {
        id: 2,
        image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
        title: "Pretty Little Styles",
        category: "Fashion"
    },
    {
        id: 3,
        image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=900&q=85",
        title: "Pure Happiness",
        category: "Childhood"
    },
    {
        id: 4,
        image: "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?auto=format&fit=crop&w=900&q=85",
        title: "Beautiful Memories",
        category: "Moments"
    },
    {
        id: 5,
        image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=85",
        title: "Little Adventures",
        category: "Childhood"
    },
    {
        id: 6,
        image: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&w=900&q=85",
        title: "Made With Love",
        category: "Fashion"
    },
    {
        id: 7,
        image: "https://images.unsplash.com/photo-1491013516836-7db643ee125a?auto=format&fit=crop&w=900&q=85",
        title: "Sweet Smiles",
        category: "Moments"
    },
    {
        id: 8,
        image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=85",
        title: "Tiny Treasures",
        category: "Fashion"
    }
];

function Gallery() {
    const [selectedImage, setSelectedImage] = useState(null);

    const closeLightbox = () => setSelectedImage(null);

    return (
        <div className="gallery-page">

            <div className="gallery-breadcrumb">
                <a href="/#home">Home</a>
                <span>/</span>
                <span>Gallery</span>
            </div>

            <section className="gallery-hero">
                <div className="gallery-hero-content">
                    <span>✦ A WORLD OF LITTLE WONDERS ✦</span>
                    <h1>
                        The Cutibo
                        <br />
                        <em>Family</em>
                    </h1>
                    <p>
                        Little smiles, lovely outfits and beautiful memories.
                        A glimpse into the magical world of Cutibo.
                    </p>
                    <a href="#gallery-wall">Explore Gallery ↗</a>
                </div>
            </section>

            <section className="gallery-wall" id="gallery-wall">
                <div className="gallery-heading">
                    <span>✦ MOMENTS WORTH TREASURING ✦</span>
                    <h2>Little Moments, Big Memories</h2>
                    <p>
                        Every picture tells a story. Discover the joy of growing up
                        with Cutibo.
                    </p>
                </div>

                <div className="gallery-grid">
                    {galleryImages.map((item) => (
                        <button
                            className="gallery-card"
                            key={item.id}
                            onClick={() => setSelectedImage(item)}
                            aria-label={`View ${item.title}`}
                        >
                            <img
                                src={item.image}
                                alt={item.title}
                                loading="lazy"
                            />
                            <span className="gallery-card-overlay">
                                <span>{item.category}</span>
                                <strong>{item.title}</strong>
                                <span className="gallery-zoom">＋</span>
                            </span>
                        </button>
                    ))}
                </div>

                <div className="gallery-social">
                    <span>SHARE YOUR LITTLE MOMENTS</span>
                    <h3>Tag <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">@CutiboKids</a></h3>
                    <p>
                        Be part of our growing family and share your favourite
                        Cutibo moments with us.
                    </p>
                </div>
            </section>

            {selectedImage && (
                <div
                    className="gallery-lightbox"
                    onClick={closeLightbox}
                    role="presentation"
                >
                    <button
                        className="gallery-lightbox-close"
                        onClick={closeLightbox}
                        aria-label="Close image"
                    >
                        ×
                    </button>

                    <div
                        className="gallery-lightbox-content"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <img src={selectedImage.image} alt={selectedImage.title} />
                        <div>
                            <span>{selectedImage.category}</span>
                            <h3>{selectedImage.title}</h3>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Gallery;
