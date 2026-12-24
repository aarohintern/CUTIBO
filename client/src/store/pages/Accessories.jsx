
import { useState } from "react";
import "./Accessories.css";
import { useNavigate } from "react-router-dom";
import { createStaticCartItem, useCart } from "../CartContext";
export const products = [
    {
        id: 1,
        name: "Baby Pink Satin Bow Clip",
        price: 149,
        category: "Hair Accessories",
        type: "Hair Clips",
        age: "1-3 Years",
        gender: "Girls",
        image: "https://www.childrensalon.com/media/catalog/product/cache/0/image/1000x1000/9df78eab33525d08d6e5fb8d27136e95/p/e/peach-ribbons-candy-pink-bow-hair-clip-12cm-11035-76535934c915a52af9dfdce68651a82f.jpg"
    },
    {
        id: 2,
        name: "Floral Princess Headband",
        price: 599,
        category: "Hair Accessories",
        type: "Headbands",
        age: "3-5 Years",
        gender: "Girls",
        image: "https://assets.abelandlula.com/images/t_default/f_auto%2Cw_1920/v1759852444/26-05475-006-XL-1/cerchietto-organza-fiori-bambina-rosa-XL-1.jpg"
    },
    {
        id: 3,
        name: "Little Princess Mini Bag",
        price: 899,
        category: "Kids' Bags",
        type: "Bags",
        age: "5-8 Years",
        gender: "Girls",
        image: "https://i5.walmartimages.com/asr/2be08f77-cd2e-45f7-bce5-f93ebaa3e21c.90290c54e5621fa72a0c3a92a6b355c4.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768"
    },
    {
        id: 4,
        name: "Little Flower Jewellery Set",
        price: 499,
        category: "Kids' Jewellery",
        type: "Jewellery",
        age: "3-5 Years",
        gender: "Girls",
        image: "https://www.cdiscount.com/pdt2/3/9/4/3/700x700/auc8859744058394/rw/10-pcs-bijoux-enfant-fille-collier-bracelet-set-po.jpg"
    }
];

const initialFilters = {
    type: "All",
    age: "All",
    gender: "All",
    sort: "default"
};

function Accessories() {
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
        (filters.type === "All" || product.type === filters.type) &&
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
        <div className="accessories-page">

            <div className="accessories-breadcrumb">
                <a href="/">Home</a> / Accessories
            </div>

            <section className="accessories-hero">
                <div className="accessories-hero-content">
                    <span>✧ THE LITTLE DETAILS ✧</span>

                    <h1>
                        Little Details,<br />
                        <em>Lovely Memories.</em>
                    </h1>

                    <p>
                        Discover charming accessories that add a little
                        extra magic to every little one's everyday style.
                    </p>

                    <a href="#accessory-products">
                        Explore Accessories ↗
                    </a>
                </div>
            </section>

            <section
                className="accessories-collection"
                id="accessory-products"
            >
                <div className="accessories-heading">
                    <span>BEAUTIFULLY CURATED</span>
                    <h2>Little Things We Love</h2>
                    <p>
                        Thoughtful finishing touches for their special moments.
                    </p>
                </div>

                {/* ACCESSORY FILTER PANEL */}
                <div className="accessory-filter-panel">

                    <div className="accessory-filter-header">
                        <div>
                            <h3>Find the Perfect Accessory</h3>
                            <p>Explore accessories by type, age and gender.</p>
                        </div>

                        <button
                            className="accessory-clear-filter"
                            onClick={clearFilters}
                        >
                            Clear All ✕
                        </button>
                    </div>

                    <div className="accessory-filter-grid">

                        <label>
                            Accessory Type
                            <select
                                value={filters.type}
                                onChange={e => updateFilter("type", e.target.value)}
                            >
                                <option value="All">All Types</option>
                                <option value="Hair Clips">Hair Clips</option>
                                <option value="Headbands">Headbands</option>
                                <option value="Bags">Bags</option>
                                <option value="Jewellery">Jewellery</option>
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

                <div className="accessory-results-info">
                    Showing <strong>{filteredProducts.length}</strong> of {products.length} accessories
                </div>

                <div className="accessory-product-grid">

                    {filteredProducts.length > 0 ? (
                        filteredProducts.map(product => (
                            <article
                                className="accessory-product-card"
                                key={product.id}
                            >
                                <div className="accessory-product-image">

                                    <img
                                        src={product.image}
                                        alt={product.name}
                                    />

                                    <button
                                        type="button"
                                        className="accessory-wishlist"
                                        onClick={() => toggleWishlist(createStaticCartItem(product, "accessories"))}
                                        aria-pressed={isWishlisted(createStaticCartItem(product, "accessories"))}
                                        aria-label="Toggle wishlist"
                                    >
                                        {isWishlisted(createStaticCartItem(product, "accessories")) ? "♥" : "♡"}
                                    </button>

                                </div>

                                <span className="accessory-category">
                                    {product.category}
                                </span>

                                <h3>{product.name}</h3>

                                <p className="accessory-price">
                                    ₹{product.price.toLocaleString("en-IN")}
                                </p>
                                <button
                                    className="accessory-add-button"
                                    onClick={() => navigate(`/static-product/accessories/${product.id}`)}
                                >
                                    View Product ↗
                                </button>
                                <button
                                    type="button"
                                    className="accessory-add-button"
                                    onClick={() => add(createStaticCartItem(product, "accessories"))}
                                >
                                    Add to Cart
                                </button>
                            </article>
                        ))
                    ) : (
                        <div className="accessory-no-results">
                            <h3>No accessories found</h3>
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

export default Accessories;
