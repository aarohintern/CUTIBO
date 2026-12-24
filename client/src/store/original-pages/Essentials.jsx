
import { useState } from "react";
import "./Essentials.css";

const products = [
    {
        id: 1,
        name: "Organic Cotton Baby Bodysuit",
        price: 899,
        category: "Baby Clothing",
        image: "https://www.babyforest.in/cdn/shop/files/1_4380c234-2b1a-4d90-8de3-55061a1b6d50.jpg?v=1712321494"
    },
    {
        id: 2,
        name: "Floral Muslin Baby Swaddle",
        price: 799,
        category: "Blankets",
        image: "https://www.lollybanks.com/cdn/shop/products/TulipSwaddle2_1200x1200.jpg?v=1734005833"
    },
    {
        id: 3,
        name: "Blush Pink Baby Feeding Set",
        price: 1199,
        category: "Feeding Essentials",
        image: "https://peek-a-boo-ae.com/cdn/shop/collections/19.jpg?v=1681501734"
    },
    {
        id: 4,
        name: "Soft Cotton Newborn Gift Set",
        price: 1499,
        category: "Baby Clothing",
        image: "https://cotandcandybaby.com/cdn/shop/files/Z1233826.jpg?v=1752494283&width=1946"
    }
];

function Essentials() {
    const navigate = useNavigate();
    const [activeCategory, setActiveCategory] = useState("All");
    const [sortOrder, setSortOrder] = useState("featured");
    const [wishlist, setWishlist] = useState([]);

    const categories = [
        "All",
        "Baby Clothing",
        "Blankets",
        "Feeding Essentials"
    ];

    const toggleWishlist = (id) => {
        setWishlist((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    let filteredProducts = products.filter((product) =>
        activeCategory === "All" ||
        product.category === activeCategory
    );

    if (sortOrder === "low") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => a.price - b.price
        );
    } else if (sortOrder === "high") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => b.price - a.price
        );
    }

    return (
        <div className="essentials-page">

            <div className="essentials-breadcrumb">
                <a href="/#home">Home</a>
                <span>/</span>
                <span>Essentials</span>
            </div>

            <section className="essentials-hero">
                <div className="essentials-hero-content">
                    <span className="essentials-eyebrow">
                        ✦ LITTLE COMFORTS, BIG LOVE ✦
                    </span>

                    <h1>
                        Everyday Essentials
                        <br />
                        <span>For Little Ones</span>
                    </h1>

                    <p>
                        Thoughtfully chosen everyday essentials,
                        made for tiny moments and precious memories.
                    </p>

                    <a href="#essentials-products" className="essentials-shop-btn">
                        Explore Essentials <span>↗</span>
                    </a>
                </div>
            </section>

            <section className="essentials-collection" id="essentials-products">

                <div className="essentials-heading">
                    <span>✦ MADE FOR LITTLE HAPPINESS ✦</span>
                    <h2>Little Everyday Must-Haves</h2>
                    <p>
                        Soft, gentle and lovely essentials for your little ones.
                    </p>
                </div>

                <div className="essentials-toolbar">

                    <div className="essentials-filters">
                        {categories.map((category) => (
                            <button
                                key={category}
                                className={
                                    activeCategory === category ? "active" : ""
                                }
                                onClick={() => setActiveCategory(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    <select
                        value={sortOrder}
                        onChange={(event) => setSortOrder(event.target.value)}
                    >
                        <option value="featured">Featured</option>
                        <option value="low">Price: Low to High</option>
                        <option value="high">Price: High to Low</option>
                    </select>

                </div>

                <div className="essentials-product-grid">
                    {filteredProducts.map((product) => (
                        <article className="essentials-product-card" key={product.id}>

                            <div className="essentials-product-image">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    loading="lazy"
                                    onError={(event) => {
                                        event.currentTarget.style.display = "none";
                                    }}
                                />

                                <button
                                    className={`essentials-wishlist ${wishlist.includes(product.id) ? "selected" : ""
                                        }`}
                                    onClick={() => toggleWishlist(product.id)}
                                    aria-label="Toggle wishlist"
                                >
                                    {wishlist.includes(product.id) ? "♥" : "♡"}
                                </button>

                                <span className="essentials-product-tag">
                                    LITTLE FAVOURITE
                                </span>
                            </div>

                            <div className="essentials-product-info">
                                <span>{product.category}</span>
                                <h3>{product.name}</h3>

                                <div className="essentials-product-bottom">
                                    <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                                    <button
                                        type="button"
                                        className="dress-add-button"
                                        onClick={() => navigate(`/static-product/essentials/${product.id}`)}
                                    >
                                        View Products ↗
                                    </button>
                                </div>
                            </div>

                        </article>
                    ))}
                </div>

                {
                    filteredProducts.length === 0 && (
                        <p className="essentials-empty">
                            No products found in this category.
                        </p>
                    )
                }

            </section >
        </div >
    );
}

export default Essentials;
