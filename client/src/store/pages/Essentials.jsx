
import { useState } from "react";
import "./Essentials.css";
import { useNavigate } from "react-router-dom";
import { createStaticCartItem, useCart } from "../CartContext";
export const products = [
    {
        id: 1,
        name: "Organic Cotton Baby Bodysuit",
        price: 899,
        category: "Baby Clothing",
        type: "Baby Clothing",
        age: "0-1 Years",
        gender: "Unisex",
        image: "https://www.babyforest.in/cdn/shop/files/1_4380c234-2b1a-4d90-8de3-55061a1b6d50.jpg?v=1712321494"
    },
    {
        id: 2,
        name: "Floral Muslin Baby Swaddle",
        price: 799,
        category: "Blankets",
        type: "Blankets",
        age: "0-1 Years",
        gender: "Unisex",
        image: "https://www.lollybanks.com/cdn/shop/products/TulipSwaddle2_1200x1200.jpg?v=1734005833"
    },
    {
        id: 3,
        name: "Blush Pink Baby Feeding Set",
        price: 1199,
        category: "Feeding Essentials",
        type: "Feeding Essentials",
        age: "1-3 Years",
        gender: "Unisex",
        image: "https://peek-a-boo-ae.com/cdn/shop/collections/19.jpg?v=1681501734"
    },
    {
        id: 4,
        name: "Soft Cotton Newborn Gift Set",
        price: 1499,
        category: "Baby Clothing",
        type: "Baby Clothing",
        age: "0-1 Years",
        gender: "Unisex",
        image: "https://cotandcandybaby.com/cdn/shop/files/Z1233826.jpg?v=1752494283&width=1946"
    }
];

const initialFilters = {
    type: "All",
    age: "All",
    gender: "All",
    sort: "featured"
};

function Essentials() {
    const navigate = useNavigate();
    const { add, toggleWishlist, isWishlisted } = useCart();
    const [filters, setFilters] = useState(initialFilters);

    const categories = [
        "Baby Clothing",
        "Blankets",
        "Feeding Essentials"
    ];

    // Update individual filters
    const updateFilter = (name, value) => {
        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Reset all filters
    const clearFilters = () => {
        setFilters({ ...initialFilters });
    };

    // Filter products
    let filteredProducts = products.filter(product =>
        (filters.type === "All" || product.type === filters.type) &&
        (filters.age === "All" || product.age === filters.age) &&
        (filters.gender === "All" || product.gender === filters.gender)
    );

    // Sort products
    if (filters.sort === "low") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => a.price - b.price
        );
    } else if (filters.sort === "high") {
        filteredProducts = [...filteredProducts].sort(
            (a, b) => b.price - a.price
        );
    }

    return (
        <div className="essentials-page">

            {/* BREADCRUMB */}
            <div className="essentials-breadcrumb">
                <a href="/#home">Home</a>
                <span>/</span>
                <span>Essentials</span>
            </div>

            {/* HERO SECTION */}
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

                    <a
                        href="#essentials-products"
                        className="essentials-shop-btn"
                    >
                        Explore Essentials <span>↗</span>
                    </a>

                </div>
            </section>

            {/* COLLECTION */}
            <section
                className="essentials-collection"
                id="essentials-products"
            >

                <div className="essentials-heading">
                    <span>✦ MADE FOR LITTLE HAPPINESS ✦</span>

                    <h2>Little Everyday Must-Haves</h2>

                    <p>
                        Soft, gentle and lovely essentials for your little ones.
                    </p>
                </div>

                {/* FILTER PANEL */}
                <div className="essentials-filter-panel">

                    <div className="essentials-filter-header">

                        <div>
                            <h3>Find the Perfect Essentials</h3>
                            <p>
                                Choose products by type, age and gender.
                            </p>
                        </div>

                        <button
                            className="essentials-clear-filter"
                            onClick={clearFilters}
                        >
                            Clear All ✕
                        </button>

                    </div>

                    <div className="essentials-filter-grid">

                        {/* PRODUCT TYPE */}
                        <label>
                            Product Type

                            <select
                                value={filters.type}
                                onChange={e =>
                                    updateFilter("type", e.target.value)
                                }
                            >
                                <option value="All">All Types</option>

                                {categories.map(category => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {/* AGE GROUP */}
                        <label>
                            Age Group

                            <select
                                value={filters.age}
                                onChange={e =>
                                    updateFilter("age", e.target.value)
                                }
                            >
                                <option value="All">All Ages</option>
                                <option value="0-1 Years">0-1 Years</option>
                                <option value="1-3 Years">1-3 Years</option>
                                <option value="3-5 Years">3-5 Years</option>
                                <option value="5-8 Years">5-8 Years</option>
                                <option value="8+ Years">8+ Years</option>
                            </select>
                        </label>

                        {/* GENDER */}
                        <label>
                            Gender

                            <select
                                value={filters.gender}
                                onChange={e =>
                                    updateFilter("gender", e.target.value)
                                }
                            >
                                <option value="All">All</option>
                                <option value="Boys">Boys</option>
                                <option value="Girls">Girls</option>
                                <option value="Unisex">Unisex</option>
                            </select>
                        </label>

                        {/* SORT */}
                        <label>
                            Sort By

                            <select
                                value={filters.sort}
                                onChange={e =>
                                    updateFilter("sort", e.target.value)
                                }
                            >
                                <option value="featured">Featured</option>
                                <option value="low">Price: Low to High</option>
                                <option value="high">Price: High to Low</option>
                            </select>
                        </label>

                    </div>
                </div>

                {/* RESULTS COUNT */}
                <div className="essentials-results-info">
                    Showing <strong>{filteredProducts.length}</strong> of{" "}
                    {products.length} essentials
                </div>

                {/* PRODUCT GRID */}
                <div className="essentials-product-grid">

                    {filteredProducts.map(product => (
                        <article
                            className="essentials-product-card"
                            key={product.id}
                        >

                            <div className="essentials-product-image">

                                <img
                                    src={product.image}
                                    alt={product.name}
                                    loading="lazy"
                                    onError={event => {
                                        event.currentTarget.style.display = "none";
                                    }}
                                />

                                <button
                                    type="button"
                                    className={`essentials-wishlist ${
                                        isWishlisted(createStaticCartItem(product, "essentials"))
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        toggleWishlist(createStaticCartItem(product, "essentials"))
                                    }
                                    aria-pressed={isWishlisted(createStaticCartItem(product, "essentials"))}
                                    aria-label="Toggle wishlist"
                                >
                                    {isWishlisted(createStaticCartItem(product, "essentials")) ? "♥" : "♡"}
                                </button>

                                <span className="essentials-product-tag">
                                    LITTLE FAVOURITE
                                </span>

                            </div>

                            <div className="essentials-product-info">

                                <span>{product.category}</span>

                                <h3>{product.name}</h3>

                                <div className="essentials-product-bottom">

                                    <strong>
                                        ₹{product.price.toLocaleString("en-IN")}
                                    </strong>

                                    <div className="essentials-product-actions">
                                        <button
                                            type="button"
                                            className="essentials-add-to-cart"
                                            onClick={() => add(createStaticCartItem(product, "essentials"))}
                                        >
                                            Add to Cart
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/static-product/essentials/${product.id}`)
                                            }
                                        >
                                            View Details ↗
                                        </button>
                                    </div>

                                </div>
                            </div>

                        </article>
                    ))}

                </div>

                {/* EMPTY RESULTS */}
                {filteredProducts.length === 0 && (
                    <div className="essentials-empty">
                        <p>
                            No products found. Try changing your filters.
                        </p>

                        <button onClick={clearFilters}>
                            Clear Filters
                        </button>
                    </div>
                )}

            </section>
        </div>
    );
}

export default Essentials;
