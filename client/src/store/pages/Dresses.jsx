import { useEffect, useState } from "react";
import "./Dresses.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createStaticCartItem, useCart } from "../CartContext";
export const products = [
    {
        id: 1,
        name: "Blush Floral Party Dress",
        price: 2499,
        category: "Party Wear",
        gender: "Girls",
        size: "2-3Y",
        age: "1-3 Years",
        occasion: "Party",
        colour: "Pink",
        image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 2,
        name: "Little Princess Tulle Dress",
        price: 2899,
        category: "Party Wear",
        gender: "Girls",
        size: "3-4Y",
        age: "3-5 Years",
        occasion: "Wedding",
        colour: "White",
        image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 3,
        name: "Elegant Everyday Dress",
        price: 1799,
        category: "Casual Wear",
        gender: "Unisex",
        size: "4-5Y",
        age: "3-5 Years",
        occasion: "Casual",
        colour: "Blue",
        image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=85"
    },
    {
        id: 4,
        name: "Rose Garden Celebration Dress",
        price: 2699,
        category: "Party Wear",
        gender: "Girls",
        size: "5-6Y",
        age: "5-8 Years",
        occasion: "Festive",
        colour: "Pink",
        image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=85"
    }
];

function Dresses() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { add, toggleWishlist, isWishlisted } = useCart();
    const initialGender = searchParams.get("gender") || "All";
    const [filters, setFilters] = useState({
        gender: initialGender,
        size: "All",
        age: "All",
        occasion: "All",
        colour: "All",
        category: "All",
        price: "All",
        sort: "default"
    });

    useEffect(() => {
        const g = searchParams.get("gender");
        setFilters((prev) => ({ ...prev, gender: g || "All" }));
    }, [searchParams]);

    const updateFilter = (name, value) => {
        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            gender: "All",
            size: "All",
            age: "All",
            occasion: "All",
            colour: "All",
            category: "All",
            price: "All",
            sort: "default"
        });
    };

    let filteredProducts = products.filter(product => {
        return (
            (filters.gender === "All" || product.gender === filters.gender) &&
            (filters.size === "All" || product.size === filters.size) &&
            (filters.age === "All" || product.age === filters.age) &&
            (filters.occasion === "All" || product.occasion === filters.occasion) &&
            (filters.colour === "All" || product.colour === filters.colour) &&
            (filters.category === "All" || product.category === filters.category) &&
            (filters.price === "All" ||
                (filters.price === "Under ₹2000" && product.price < 2000) ||
                (filters.price === "₹2000 - ₹2500" && product.price >= 2000 && product.price <= 2500) ||
                (filters.price === "Above ₹2500" && product.price > 2500))
        );
    });

    if (filters.sort === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (filters.sort === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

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

                {/* FILTER PANEL */}
                <div className="dress-filter-panel">

                    <div className="dress-filter-header">
                        <div>
                            <h3>Find Your Perfect Dress</h3>
                            <p>Filter the collection to find just the right style.</p>
                        </div>

                        <button
                            className="dress-clear-filter"
                            onClick={clearFilters}
                        >
                            Clear All ✕
                        </button>
                    </div>

                    <div className="dress-filter-grid">

                        <label>
                            Gender
                            <select value={filters.gender}
                                onChange={e => updateFilter("gender", e.target.value)}>
                                <option value="All">All</option>
                                <option value="Girls">Girls</option>
                                <option value="Boys">Boys</option>
                                <option value="Unisex">Unisex</option>
                            </select>
                        </label>

                        <label>
                            Size
                            <select value={filters.size}
                                onChange={e => updateFilter("size", e.target.value)}>
                                <option value="All">All Sizes</option>
                                <option value="2-3Y">2-3 Years</option>
                                <option value="3-4Y">3-4 Years</option>
                                <option value="4-5Y">4-5 Years</option>
                                <option value="5-6Y">5-6 Years</option>
                            </select>
                        </label>

                        <label>
                            Age Group
                            <select value={filters.age}
                                onChange={e => updateFilter("age", e.target.value)}>
                                <option value="All">All Ages</option>
                                <option value="0-1 Years">0-1 Years</option>
                                <option value="1-3 Years">1-3 Years</option>
                                <option value="3-5 Years">3-5 Years</option>
                                <option value="5-8 Years">5-8 Years</option>
                                <option value="8+ Years">8+ Years</option>
                            </select>
                        </label>

                        <label>
                            Occasion
                            <select value={filters.occasion}
                                onChange={e => updateFilter("occasion", e.target.value)}>
                                <option value="All">All Occasions</option>
                                <option value="Casual">Casual</option>
                                <option value="Party">Party Wear</option>
                                <option value="Festive">Festive</option>
                                <option value="Wedding">Wedding</option>
                            </select>
                        </label>

                        <label>
                            Colour
                            <select value={filters.colour}
                                onChange={e => updateFilter("colour", e.target.value)}>
                                <option value="All">All Colours</option>
                                <option value="Pink">Pink</option>
                                <option value="Blue">Blue</option>
                                <option value="White">White</option>
                                <option value="Yellow">Yellow</option>
                                <option value="Red">Red</option>
                            </select>
                        </label>

                        <label>
                            Dress Type
                            <select value={filters.category}
                                onChange={e => updateFilter("category", e.target.value)}>
                                <option value="All">All Types</option>
                                <option value="Party Wear">Party Wear</option>
                                <option value="Casual Wear">Casual Wear</option>
                            </select>
                        </label>

                        <label>
                            Price Range
                            <select value={filters.price}
                                onChange={e => updateFilter("price", e.target.value)}>
                                <option value="All">All Prices</option>
                                <option value="Under ₹2000">Under ₹2,000</option>
                                <option value="₹2000 - ₹2500">₹2,000 - ₹2,500</option>
                                <option value="Above ₹2500">Above ₹2,500</option>
                            </select>
                        </label>

                        <label>
                            Sort By
                            <select value={filters.sort}
                                onChange={e => updateFilter("sort", e.target.value)}>
                                <option value="default">Featured</option>
                                <option value="low">Price: Low to High</option>
                                <option value="high">Price: High to Low</option>
                            </select>
                        </label>

                    </div>
                </div>

                <div className="dress-results-info">
                    <p>
                        Showing <strong>{filteredProducts.length}</strong> of {products.length} dresses
                    </p>
                </div>

                <div className="dress-product-grid">
                    {filteredProducts.length > 0 ? (
                        filteredProducts.map(product => (
                            <article className="dress-product-card" key={product.id}>
                                <div className="dress-product-image">
                                    <img src={product.image} alt={product.name} />

                                    <button
                                        type="button"
                                        className="dress-wishlist"
                                        onClick={() => toggleWishlist(createStaticCartItem(product, "dresses"))}
                                        aria-pressed={isWishlisted(createStaticCartItem(product, "dresses"))}
                                        aria-label="Toggle wishlist"
                                    >
                                        {isWishlisted(createStaticCartItem(product, "dresses")) ? "♥" : "♡"}
                                    </button>
                                </div>

                                <span className="dress-category">
                                    {product.category}
                                </span>

                                <h3>{product.name}</h3>

                                <p className="dress-price">
                                    ₹{product.price.toLocaleString("en-IN")}
                                </p>

                                <button
                                    type="button"
                                    className="dress-add-button"
                                    onClick={() => navigate(`/static-product/dresses/${product.id}`)}
                                >
                                    View Product ↗
                                </button>
                                <button
                                    type="button"
                                    className="dress-add-button"
                                    onClick={() => add(createStaticCartItem(product, "dresses"))}
                                >
                                    Add to Cart
                                </button>
                            </article>
                        ))
                    ) : (
                        <div className="dress-no-results">
                            <h3>No dresses found</h3>
                            <p>Try changing or clearing your filters.</p>
                            <button onClick={clearFilters}>Clear Filters</button>
                        </div>
                    )}
                </div>

            </section>
        </div>
    );
}

export default Dresses;