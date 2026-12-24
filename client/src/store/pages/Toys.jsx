
import { useState } from "react";
import "./Toys.css";
import { useNavigate } from "react-router-dom";
import { createStaticCartItem, useCart } from "../CartContext";
export const products = [
    {
        id: 1,
        name: "Little Bear Soft Toy",
        price: 899,
        category: "Soft Toys",
        age: "1-3 Years",
        gender: "Unisex",
        image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 2,
        name: "Wooden Learning Blocks",
        price: 1299,
        category: "Educational Toys",
        age: "3-5 Years",
        gender: "Unisex",
        image: "https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 3,
        name: "Little Kitchen Play Set",
        price: 1599,
        category: "Pretend Play",
        age: "3-5 Years",
        gender: "Girls",
        image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 4,
        name: "Wooden Stacking Toy",
        price: 749,
        category: "Wooden Toys",
        age: "1-3 Years",
        gender: "Unisex",
        image: "https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=800&q=85"
    }
];

const initialFilters = {
    type: "All",
    age: "All",
    gender: "All",
    sort: "default"
};

function Toys() {
    const navigate = useNavigate();
    const { add, toggleWishlist, isWishlisted } = useCart();
    const [filters, setFilters] = useState(initialFilters);

    const updateFilter = (name, value) => {
        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const clearFilters = () => {
        setFilters({ ...initialFilters });
    };

    let filteredProducts = products.filter(product =>
        (filters.type === "All" || product.category === filters.type) &&
        (filters.age === "All" || product.age === filters.age) &&
        (filters.gender === "All" || product.gender === filters.gender)
    );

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
        <div className="toys-page">

            <div className="toys-breadcrumb">
                <a href="/">Home</a> / Toys
            </div>

            <section className="toys-hero">
                <div className="toys-hero-content">
                    <span>✧ LITTLE MOMENTS OF JOY ✧</span>
                    <h1>
                        A World of <em>Little Wonders.</em>
                    </h1>
                    <p>
                        Thoughtfully selected toys that inspire imagination,
                        encourage discovery and make every little moment magical.
                    </p>
                    <a href="#toy-products">
                        Explore the Toys Collection ↗
                    </a>
                </div>
            </section>

            <section className="toys-collection" id="toy-products">

                <div className="toys-heading">
                    <span>PLAY • LEARN • DISCOVER</span>
                    <h2>Little Toys, Big Adventures</h2>
                    <p>
                        Beautiful discoveries for curious little minds.
                    </p>
                </div>

                {/* FILTER PANEL */}
                <div className="toy-filter-panel">

                    <div className="toy-filter-header">
                        <div>
                            <h3>Find the Perfect Toy</h3>
                            <p>Discover toys by type, age and gender.</p>
                        </div>

                        <button
                            className="toy-clear-filter"
                            onClick={clearFilters}
                        >
                            Clear All ✕
                        </button>
                    </div>

                    <div className="toy-filter-grid">

                        <label>
                            Toy Type
                            <select
                                value={filters.type}
                                onChange={e => updateFilter("type", e.target.value)}
                            >
                                <option value="All">All Toy Types</option>
                                <option value="Soft Toys">Soft Toys</option>
                                <option value="Educational Toys">Educational Toys</option>
                                <option value="Pretend Play">Pretend Play</option>
                                <option value="Wooden Toys">Wooden Toys</option>
                            </select>
                        </label>

                        <label>
                            Age Group
                            <select
                                value={filters.age}
                                onChange={e => updateFilter("age", e.target.value)}
                            >
                                <option value="All">All Ages</option>
                                <option value="0-1 Years">0-1 Years</option>
                                <option value="1-3 Years">1-3 Years</option>
                                <option value="3-5 Years">3-5 Years</option>
                                <option value="5-8 Years">5-8 Years</option>
                                <option value="8+ Years">8+ Years</option>
                            </select>
                        </label>

                        <label>
                            Gender
                            <select
                                value={filters.gender}
                                onChange={e => updateFilter("gender", e.target.value)}
                            >
                                <option value="All">All</option>
                                <option value="Boys">Boys</option>
                                <option value="Girls">Girls</option>
                                <option value="Unisex">Unisex</option>
                            </select>
                        </label>

                        <label>
                            Sort By
                            <select
                                value={filters.sort}
                                onChange={e => updateFilter("sort", e.target.value)}
                            >
                                <option value="default">Featured</option>
                                <option value="low">Price: Low to High</option>
                                <option value="high">Price: High to Low</option>
                            </select>
                        </label>

                    </div>
                </div>

                <div className="toy-results-info">
                    Showing <strong>{filteredProducts.length}</strong> of {products.length} toys
                </div>

                <div className="toy-product-grid">

                    {filteredProducts.length > 0 ? (
                        filteredProducts.map(product => (
                            <article className="toy-product-card" key={product.id}>

                                <div className="toy-product-image">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                    />

                                    <button
                                        type="button"
                                        className="toy-wishlist"
                                        onClick={() => toggleWishlist(createStaticCartItem(product, "toys"))}
                                        aria-pressed={isWishlisted(createStaticCartItem(product, "toys"))}
                                        aria-label="Toggle wishlist"
                                    >
                                        {isWishlisted(createStaticCartItem(product, "toys")) ? "♥" : "♡"}
                                    </button>
                                </div>

                                <span className="toy-category">
                                    {product.category}
                                </span>

                                <h3>{product.name}</h3>

                                <p className="toy-price">
                                    ₹{product.price.toLocaleString("en-IN")}
                                </p>

                                <button
                                    type="button"
                                    className="toy-add-button"
                                    onClick={() => navigate(`/static-product/toys/${product.id}`)}
                                >
                                    View Product ↗
                                </button>
                                <button
                                    type="button"
                                    className="toy-add-button"
                                    onClick={() => add(createStaticCartItem(product, "toys"))}
                                >
                                    Add to Cart
                                </button>

                            </article>
                        ))
                    ) : (
                        <div className="toy-no-results">
                            <h3>No toys found</h3>
                            <p>Try changing or clearing your filters.</p>
                            <button onClick={clearFilters}>
                                Clear Filters
                            </button>
                        </div>
                    )}

                </div>

            </section>
        </div>
    );
}

export default Toys;
