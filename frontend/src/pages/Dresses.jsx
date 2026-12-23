
import { useState } from "react";
import "./Dresses.css";

const products = [
    {
        id: 1,
        name: "Blush Floral Party Dress",
        price: 2499,
        category: "Party Wear",
        image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 2,
        name: "Little Princess Tulle Dress",
        price: 2899,
        category: "Party Wear",
        image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 3,
        name: "Elegant Everyday Dress",
        price: 1799,
        category: "Casual Wear",
        image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 4,
        name: "Rose Garden Celebration Dress",
        price: 2699,
        category: "Party Wear",
        image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=85"
    }
];

function Dresses() {
    const [category, setCategory] = useState("All");
    const [sort, setSort] = useState("default");
    const [wishlist, setWishlist] = useState([]);

    let filteredProducts = products.filter(
        product => category === "All" || product.category === category
    );

    if (sort === "low") {
        filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
    }

    const toggleWishlist = (id) => {
        setWishlist(previous =>
            previous.includes(id)
                ? previous.filter(item => item !== id)
                : [...previous, id]
        );
    };

    return (
        <div className="dresses-page">

            <div className="dresses-breadcrumb">
                <a href="/">Home</a> / Dresses
            </div>

            <section className="dresses-hero">
                <div className="dresses-hero-content">
                    <span>✧ THE LITTLE FASHION EDIT ✧</span>
                    <h1>Dresses for <em>Little Dreams.</em></h1>
                    <p>
                        Beautifully curated styles for every little
                        celebration, adventure and magical moment.
                    </p>
                    <a href="#dress-products">Explore the Collection ↗</a>
                </div>
            </section>

            <section className="dresses-collection" id="dress-products">

                <div className="dresses-heading">
                    <span>CURATED WITH LOVE</span>
                    <h2>Our Dress Collection</h2>
                    <p>Lovely little looks for unforgettable moments.</p>
                </div>

                <div className="dresses-toolbar">
                    <div className="dress-filters">
                        {["All", "Party Wear", "Casual Wear"].map(item => (
                            <button
                                key={item}
                                className={category === item ? "selected" : ""}
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <select
                        value={sort}
                        onChange={event => setSort(event.target.value)}
                    >
                        <option value="default">Featured</option>
                        <option value="low">Price: Low to High</option>
                        <option value="high">Price: High to Low</option>
                    </select>
                </div>

                <div className="dress-product-grid">
                    {filteredProducts.map(product => (
                        <article className="dress-product-card" key={product.id}>
                            <div className="dress-product-image">
                                <img src={product.image} alt={product.name} />

                                <button
                                    className="dress-wishlist"
                                    onClick={() => toggleWishlist(product.id)}
                                    aria-label="Toggle wishlist"
                                >
                                    {wishlist.includes(product.id) ? "♥" : "♡"}
                                </button>
                            </div>

                            <span className="dress-category">
                                {product.category}
                            </span>

                            <h3>{product.name}</h3>

                            <p className="dress-price">
                                ₹{product.price.toLocaleString("en-IN")}
                            </p>

                            <button className="dress-add-button">
                                View Product ↗
                            </button>
                        </article>
                    ))}
                </div>

            </section>
        </div>
    );
}

export default Dresses;
